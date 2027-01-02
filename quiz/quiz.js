/* Quiz: Multiple-Choice-Quiz zu jedem Thema sofort selbst erstellen (Seite quiz/). Ohne KI, ohne Konto: die Fragen kommen aus den Fragensammlungen des Gateways.
   Rubriken:  t Lernfeld (gateway/q-<LF>.json, 50 Fragen je Thema)   r Recherche (gateway/research-quiz.json)   g Grammatik (gateway/grammar-ws.json)
              f Häufige Fehler (gateway/spot-quiz.json)   h Computergeschichte (gateway/history-quiz.json)
              v Videospiele (gateway/gaming-quiz.json, 1.1.2027: 20 Fragen je Spiel, gebaut von tools/build_prompt_fragen.py; nur fertige Spiele stehen in der Datei)
              w Tutorials (gateway/tutorial-quiz.json, 1.1.2027: 20 Fragen je Tutorial-Thema, derselbe Builder mit "tutorials"; nur fertige Themen stehen in der Datei)
              x RFC-Index (gateway/rfc-quiz.json, 2.1.2027: 20 Fragen je Thema, gebaut von tools/build_rfc_fragen.py)
              o Originaltexte (gateway/original-quiz.json, 2.1.2027: Sicherheitsmeldungen, Befehle, Fehlermeldungen, Statuscodes, WCAG …, gebaut von tools/build_originale.py)
              y Kali Linux (gateway/kali-quiz.json, 2.1.2027: 20 Fragen je Thema, gebaut von tools/build_kali_fragen.py)
              i Linux (gateway/linux-quiz.json, 2.1.2027: 20 Fragen je Thema, gebaut von tools/build_linux.py)
   Ein Quiz ist nur ein Code in der Adresse; derselbe Code ergibt überall dasselbe Quiz (gleiche Fragen, gleiche Reihenfolge), z. B. für die ganze Gruppe:
     t-<lernfeld>-<c|e|h><nummer>-<anzahl>-<zufall>   ein Thema          t-<lernfeld>-all-<anzahl>-<zufall>   ganzes Lernfeld gemischt
     t-<lernfeld>-<c|e|h><nummer>a oder …c   dasselbe Thema auf A1 (a) oder C1–C2 (c), z. B. t-lf1-c3a: eigene Fragen aus gateway/niveau/<LF>.json (2.1.2027, tools/build_niveau.py), nur für Lernfelder in gateway/niveau/index.json
     r-t<nr>-… / r-c<nr>-…   Recherche-Thema / Bereich (c0 = alle Bereiche); genauso f-… und h-…        g-<unit>-<anzahl>-<zufall>   Grammatik-Unit
   Anzahl und Zufall dürfen in Links fehlen (quiz/#t-lf3-c1): dann 10 Fragen, neu gemischt.
   Punkte: PT je richtige Antwort, ab der BFROM. richtigen Antwort in Folge zusätzlich BONUS. Gespeichert in qgProg1 (p = alle Punkte; zählt für die Rangliste, Zeile qgProg1 in rangliste.js,
   und reist im Fortschritts-Code, gateway/progress.js). „Fehler wiederholen“ stellt die falsch beantworteten Fragen noch einmal (noch nicht gelöst, also mit Punkten). Der Knopf #qgNext wird durch weiter.js zum Buzzer.
   Dasselbe Spiel auf anderen Seiten (31.12.2026, statt „Lösung zeigen“):
   - Jede Fragenliste <ol class="qs"> mit <details> (Themenseiten thema/…, Übungsseiten uebungen/…) wird beim Laden zum Spiel: upgrade(). Ohne JavaScript bleibt die Liste mit „Lösung zeigen“.
     Blogbeiträge (.bq) haben ihr eigenes Punktespiel (blog/punkte.js) und bleiben unberührt.
   - Fragen zu den Lernzielen (lernziele/fragen/fragen.js) rufen GWQuizGen.play(…) mit festen Fragen auf, in Runden zu je 10.
   Einmal-Regel (31.12.2026, geloest.js): Jede Frage gibt nur bei der ersten richtigen Antwort Punkte und wird danach nicht mehr gestellt, weder hier noch in einem anderen Werkzeug.
   Sind alle Fragen einer Auswahl gelöst, zeigt solved() „Alles gelöst!“ mit anderen Themen und „Ohne Punkte wiederholen“. Deshalb bekommt nicht mehr jeder mit demselben Link genau dieselben Fragen.
   Feste Fragen (S.fix): Liste oder Runde von einer Seite; qgProg1.b[S.id] merkt sich nur noch das beste Ergebnis zur Anzeige.
   Meilensteine: Am Ende jeder Runde mit Punkten schreibt finish() die Kennung nach gwDone1 (Seite meilensteine/). Angefangene Runden stehen dort nicht. Ist schon alles gelöst, schreibt solved() sie auch.
   Achtung, zwei verschiedene Speicher: gwDone1 = Meilensteine (abgeschlossene Runden), gwSolved1 = gelöste Fragen (geloest.js, im Code window.GWDone).
   Zufallsquiz (31.12.2026): quiz/#zufall sucht mit lucky() ein zufälliges einzelnes Thema aus allen Rubriken, das noch offene Fragen hat (zuerst eines, das auf der Seite Meilensteine noch nicht abgehakt ist),
   und startet es sofort. Es ist ein ganz normales Themen-Quiz: Punkte, gelöste Fragen und der Haken in der Checkliste (gwDone1) entstehen wie sonst. Einstieg auf jeder Seite: Würfel-Reiter unten (zufallsquiz.js).
   S.emb = {close, again, next:[Text, Funktion], back:[Text, Adresse], done} steuert Knöpfe außerhalb der Quiz-Seite. q.h = Texte sind schon fertiges HTML.
   S.pk = eigener Speicherschlüssel für die Punkte (31.12.2026): Werkzeuge im Gateway (Grammatik, Redemittel, Zeitentafel, Mündliche Prüfung, Prompt-Generator) öffnen dasselbe Spiel
   über gateway/quizbox.js in einem Fenster und sammeln ihre Punkte unter ihrem eigenen Namen (Zeilen grProg1, rmProg1 … in rangliste.js).
   Sofa-Modus (31.12.2026): Knopf „🛋 Sofa-Modus“ in jedem Spiel (oben rechts), neben „Quiz starten“, auf dem Ergebnis und bei „Alles gelöst!“. Die Fragen laufen von selbst:
   SQ Sekunden Frage, SA Sekunden Auflösung. Die Fragen geben hier keine Punkte und nichts wird als gelöst gespeichert; gelöste Fragen kommen zur Wiederholung mit.
   Punkte gibt es nur für die Zeit (10 je 5 Minuten, höchstens 120 am Tag): sofaTick ruft dafür window.GWSofaBeat() auf (rangliste.js), wie alle anderen Sofa-Modi. Regel wie in allen Sofa-Modi: nichts im Kreis,
   nach der letzten Frage eines Themas folgt das nächste Thema (nextCode), danach das nächste Lernfeld. Feste Listen (S.sofaList) laufen einmal durch und rufen dann S.sofaNext() auf,
   falls die Seite ein nächstes Set kennt (Lernziel-Fragen: nächste Karte), sonst beginnen sie neu gemischt von vorn. S.sofaCode = Quiz-Code, mit dem der Sofa-Modus einer Seite läuft (Themenseiten). */
(function(){
"use strict";
var D=document, W=window, PK="qgProg1", SK="qgSet1", PT=10, BONUS=5, BFROM=3, NS=[5,10,15,20];
var KIND={t:"Lernfeld",r:"Recherche",g:"Grammatik",f:"Häufige Fehler",h:"Computergeschichte",v:"Videospiele",w:"Tutorials",x:"RFC-Index",o:"Originaltexte",y:"Kali Linux",i:"Linux"};
var FILE={r:"gateway/research-quiz.json",h:"gateway/history-quiz.json",f:"gateway/spot-quiz.json",v:"gateway/gaming-quiz.json",w:"gateway/tutorial-quiz.json",x:"gateway/rfc-quiz.json",o:"gateway/original-quiz.json",y:"gateway/kali-quiz.json",i:"gateway/linux-quiz.json"};
var BACK={t:["Themenpool","gateway/#pool"],r:["Recherche","gateway/#recherche"],g:["Grammatik","gateway/#grammar"],f:["Häufige Fehler","gateway/#fehler"],h:["Computergeschichte","gateway/#computergeschichte"],v:["Videospiele","gateway/#gaming"],w:["Tutorials","gateway/#tutorials"],x:["RFC-Index","gateway/#rfc"],o:["Originaltexte","gateway/#originale"],y:["Kali Linux","gateway/#kali"],i:["Linux","gateway/#linux"]};
var SUB={core:"Kernthemen",extra:"Zusatzthemen",history:"Computergeschichte"}, SUB1={core:"Kernthema",extra:"Zusatzthema",history:"Computergeschichte"};
var RED=W.matchMedia&&W.matchMedia("(prefers-reduced-motion: reduce)").matches;
function $(i){ return D.getElementById(i); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function cd(s){ return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>"); }   /* `Befehl` als Code zeigen */
function tx(q,x){ return q.h?String(x):cd(x); }
var ABC="ABCDEF";
function rng(seed){ var h=2166136261,i; seed=String(seed); for(i=0;i<seed.length;i++){ h^=seed.charCodeAt(i); h=Math.imul(h,16777619); } return function(){ h+=0x6D2B79F5; var t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function mix(a,r){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)),x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function seed4(){ var s="",c="abcdefghijklmnopqrstuvwxyz0123456789",i; for(i=0;i<4;i++) s+=c.charAt(Math.floor(Math.random()*36)); return s; }
function ob(x){ return x&&typeof x==="object"&&!Array.isArray(x)?x:{}; }
function load(k){ try{ return ob(JSON.parse(localStorage.getItem(k)||"null")); }catch(e){ return {}; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
/* gelöste Fragen: qid = Kennung aus Frage und richtiger Antwort */
function DN(){ return W.GWDone; }
function qid(q,right){ var d=DN(); return d?d.id(q,right):""; }
function isOpen(q){ var d=DN(); return !d||!q.id||!d.has(q.id); }
function solvedN(list){ var d=DN(); return d?list.filter(function(q){ return d.has(d.id(q.q,q.o[q.a])); }).length:0; }
var cache={};
function get(u){ return cache[u]||(cache[u]=fetch(u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); })); }
var NIV={a:"A1",c:"C1–C2"};
function base(){ return Promise.all([get("gateway/dialogthemen/index.json"),get("blog/gen/index.json"),get("gateway/niveau/index.json").catch(function(){ return {lfs:[]}; })]).then(function(a){ return {NV:a[2].lfs,L:a[0].l,G:a[1].g,GK:a[1].gk}; }); }
function cats(M){ var c=[]; M.t.forEach(function(x){ if(c.indexOf(x.c)<0) c.push(x.c); }); return c; }
var set=load(SK); if(set.snd==null) set.snd=1;
function keep(){ save(SK,set); }

/* ---------- Code lesen und schreiben ---------- */
function num(n){ n=+n||10; return Math.max(3,Math.min(20,n)); }
function parse(code){
  var m=/^t-([a-z0-9-]{2,12}?)-(all|[ceh]\d{1,3}[ac]?)(?:-(\d{1,2}))?(?:-([a-z0-9]{4}))?$/.exec(code);
  if(m) return {k:"t",lf:m[1],all:m[2]==="all",s:{c:"core",e:"extra",h:"history"}[m[2].charAt(0)],n:parseInt(m[2].slice(1),10)||0,v:m[2]==="all"?"":(/[ac]$/.exec(m[2])||[""])[0],c:num(m[3]),z:m[4]||""};
  m=/^([rhfvwxoyi])-([tc])(\d{1,3})(?:-(\d{1,2}))?(?:-([a-z0-9]{4}))?$/.exec(code); if(m) return {k:m[1],m:m[2],n:+m[3],c:num(m[4]),z:m[5]||""};
  m=/^g-(\d{1,3})(?:-(\d{1,2}))?(?:-([a-z0-9]{4}))?$/.exec(code); if(m) return {k:"g",n:+m[1],c:num(m[2]),z:m[3]||""};
  return null;
}
function topicId(p){ return p.k==="t"?"t-"+p.lf+"-"+(p.all?"all":p.s.charAt(0)+p.n+(p.v||"")):p.k==="g"?"g-"+p.n:p.k+"-"+p.m+p.n; }
function codeOf(p,z){ return topicId(p)+"-"+p.c+"-"+(z||p.z||seed4()); }

/* ---------- Fragen holen: jede Frage = {q, o:[richtig, falsch, falsch, falsch], e, de, tag} ---------- */
var NOSHUF=/\b(of the above|of these answers|of the options)\b|^(both|neither) [A-D]\b/i;
function gapFull(x){ var a=String(x[1]).split(" / "), i=0; return String(x[0]).replace(/_{3,}/g,function(){ return a[Math.min(i++,a.length-1)]; }); }
function source(B,p){
  var x, t;
  if(p.k==="t"){
    x=B.L.filter(function(l){ return l[0].toLowerCase()===p.lf; })[0]; if(!x) return Promise.reject(new Error("code"));
    return get("gateway/"+(p.v?"niveau/":"q-")+x[0]+".json").then(function(Q){
      var ts=Q.topics.filter(function(y){ return p.all||(y.s===p.s&&y.n===p.n&&(y.v||"")===p.v); }); if(!ts.length) throw new Error("code");
      var qs=[]; ts.forEach(function(y){ y.q.forEach(function(q){ if(q.o&&q.o.length===4&&!q.o.some(function(o){ return NOSHUF.test(o); })) qs.push({q:q.q,o:[q.o[q.a]].concat(q.o.filter(function(_,i){ return i!==q.a; })),e:q.e||"",de:p.v==="a",tag:p.all?y.t:""}); }); });
      return {title:p.all?x[1]:ts[0].t,kick:x[0]+" · "+(p.all?"alle Themen gemischt":SUB1[ts[0].s]||"Thema")+(p.v?" · Niveau "+NIV[p.v]:""),en:!p.all,level:NIV[p.v]||"A2–B1",qs:qs,more:[["Thema im Themenpool öffnen","gateway/#"+x[0].toLowerCase()],[x[0]+" im Überblick","thema/"+x[0].toLowerCase()+"/"]]};
    });
  }
  if(p.k==="g") return get("gateway/grammar-ws.json").then(function(G){
    x=B.G.filter(function(g){ return g[0]===p.n; })[0]; var it=G.u[p.n]; if(!x||!it) throw new Error("code");
    return {title:x[1],kick:"Grammatik · Unit "+p.n,en:true,level:x[2],more:[["Grammatik: alle Units","gateway/#grammar"]].concat(x[3]?[["Übungsblatt zu Unit "+p.n,"https://docs.google.com/document/d/"+x[3]+"/edit"]]:[]),
      qs:it.map(function(y){ var spot=typeof y[0]==="number", gap=!spot&&y[0].indexOf("___")>=0; return {q:spot?"Which sentence is correct?":y[0],o:y.slice(1,5),e:gap?gapFull(y):"",sent:gap}; })};
  });
  return get(FILE[p.k]).then(function(M){
    var C=cats(M), ok, title, kick;
    if(p.m==="t"){ t=M.t[p.n]; if(!t) throw new Error("code"); ok=function(i){ return i===p.n; }; title=t.t; kick=KIND[p.k]+" · "+t.c; }
    else if(p.n===0){ ok=function(){ return true; }; title=KIND[p.k]; kick=KIND[p.k]+" · alle Bereiche gemischt"; }
    else{ var c=C[p.n-1]; if(!c) throw new Error("code"); ok=function(i){ return M.t[i].c===c; }; title=c; kick=KIND[p.k]+" · ganzer Bereich gemischt"; }
    var qs=[]; M.q.forEach(function(q){ if(!ok(q[0])) return; var f=p.k==="f"; qs.push({q:f?"Which sentence is correct?":q[1],o:f?q.slice(1,5):q.slice(2,6),e:q[f?5:6]||"",de:true,tag:p.m==="t"?"":M.t[q[0]].t}); });
    return {title:title,kick:kick,en:p.k!=="f"&&p.m==="t",level:p.k==="r"?"B1–B2":"A2–B1",qs:qs,more:[[BACK[p.k][0]+" öffnen",BACK[p.k][1]]]};
  });
}
function build(code){
  var p=parse(code); if(!p) return Promise.reject(new Error("code"));
  return base().then(function(B){ return source(B,p); }).then(function(S){
    var r=rng("qg"+topicId(p)+p.z), seen={}, pool=mix(S.qs,r).filter(function(q){ var k=q.q+"|"+q.o[0]; if(seen[k]||new Set(q.o).size!==4) return false; seen[k]=1; q.id=qid(q.q,q.o[0]); return true; });
    if(!pool.length) throw new Error("code");
    var left=pool.filter(isOpen), qs=(left.length?left:pool).slice(0,p.c);   /* nur Fragen, die noch nicht gelöst sind; ist alles gelöst, bleibt die Auswahl für „Ohne Punkte wiederholen“ */
    S.all=pool.length; S.left=left.length; S.solved=!left.length; S.pool=pool;   /* S.pool: alle Fragen des Themas (richtige Antwort zuerst), für den Sofa-Modus */
    S.qs=qs.map(function(q){ var o=mix(q.o,r); return {q:q.q,o:o,a:o.indexOf(q.o[0]),e:q.e,de:q.de,tag:q.tag,sent:q.sent,id:q.id}; });
    S.code=code; S.p=p; S.id=topicId(p); return S;
  });
}

/* ---------- Zufallsquiz: ein zufälliges Thema mit offenen Fragen ---------- */
var LK="qgLucky";   /* sessionStorage: Code des laufenden Zufallsquiz, damit Ergebnis und Neuladen wissen, dass es eines ist */
function isLucky(code){ try{ return !!code&&sessionStorage.getItem(LK)===code; }catch(e){ return false; } }
function doneMap(){ try{ return ob(JSON.parse(localStorage.getItem("gwDone1")||"null")); }catch(e){ return {}; } }
function lucky(B){
  var n=NS.indexOf(+set.n)>=0?+set.n:10, done=doneMap(), tries=0, last=null;
  /* Rubrik nach Größe: Lernfeld-Themen am häufigsten, dann Grammatik, Computergeschichte, Recherche, Häufige Fehler */
  function kind(){ var r=Math.random(); return r<.51?"t":r<.53?"i":r<.55?"o":r<.76?"g":r<.84?"h":r<.90?"r":r<.93?"v":r<.95?"w":r<.96?"x":r<.98?"y":"f"; }
  function pick(){
    var k=kind();
    if(k==="t"){ var l=B.L[Math.floor(Math.random()*B.L.length)], t=l[3][Math.floor(Math.random()*l[3].length)]; return Promise.resolve("t-"+l[0].toLowerCase()+"-"+t[0].charAt(0)+t[1]); }
    if(k==="g") return Promise.resolve("g-"+B.G[Math.floor(Math.random()*B.G.length)][0]);
    return get(FILE[k]).then(function(M){ return k+"-t"+Math.floor(Math.random()*M.t.length); });
  }
  function round(){
    tries++;
    return pick().then(function(id){
      if(tries<=10&&done[id]) return round();              /* zuerst Themen, die in der Checkliste noch offen sind */
      var code=id+"-"+n+"-"+seed4();
      return build(code).then(function(S){ last=last||code; if(S.left>0) return code; if(tries<24) return round(); return null; },function(e){ if(tries<24) return round(); throw e; });
    });
  }
  return round();
}

/* ---------- Auswahl ---------- */
function opt(v,t,sel){ return '<option value="'+esc(v)+'"'+(sel?" selected":"")+'>'+esc(t)+'</option>'; }
function groups(list,key,name,val,txt){ var g=[],m={}; list.forEach(function(x){ var k=key(x); if(!m[k]){ m[k]=[]; g.push(k); } m[k].push(x); }); return g.map(function(k){ return '<optgroup label="'+esc(name(k))+'">'+m[k].map(function(x){ return opt(val(x),txt(x)); }).join("")+'</optgroup>'; }).join(""); }
function form(box,B,go,sofaGo){
  var kinds=""; Object.keys(KIND).forEach(function(k){ kinds+=opt(k,KIND[k]); });
  box.innerHTML='<div class="qgf"><label>Rubrik<select id="qgK">'+kinds+'</select></label>'+
    '<label data-k="t">Lernfeld<select id="qgL">'+groups(B.L,function(x){ return x[2]; },String,function(x){ return x[0]; },function(x){ return x[0]+": "+x[1]; })+'</select></label>'+
    '<label data-k="t">Thema<select id="qgT"></select></label>'+
    '<label data-k="t" id="qgVL">Niveau<select id="qgV">'+opt("","A2–B1")+opt("a","A1")+opt("c","C1–C2")+'</select></label>'+
    '<label data-k="rfhvwxoy">Bereich<select id="qgC"></select></label>'+
    '<label data-k="rfhvwxoy">Thema<select id="qgM"></select></label>'+
    '<label data-k="g">Grammatik-Thema<select id="qgG">'+groups(B.G,function(x){ for(var i=0;i<B.GK.length;i++) if(x[0]>=B.GK[i][2]&&x[0]<=B.GK[i][3]) return i; return 0; },function(i){ return B.GK[i][0]+" ("+B.GK[i][1]+")"; },function(x){ return x[0]; },function(x){ return x[0]+". "+x[1]; })+'</select></label>'+
    '<label class="qgf-n">Fragen<select id="qgN">'+NS.map(function(n){ return opt(n,n+" Fragen",n===(+set.n||10)); }).join("")+'</select></label>'+
    '<div class="qgf-b"><button type="button" class="btn key" id="qgGo">Quiz starten</button>'+sofaBtn("qgSofaGo")+'<button type="button" class="btn" id="qgRnd" title="Zufälliges Thema aus dieser Rubrik"><span aria-hidden="true">🎲</span> Zufall</button><a class="btn qg-lucky" href="quiz/#zufall" title="Zufälliges Thema aus allen Rubriken, nur mit Fragen, die du noch nicht gelöst hast"><span aria-hidden="true">🎲🎲</span> Zufallsquiz aus allem</a></div></div>';
  var M=null;
  function topics(){ var l=B.L.filter(function(x){ return x[0]===$("qgL").value; })[0]; $("qgT").innerHTML=opt("all","Alle Themen (gemischt)")+groups(l[3],function(x){ return x[0]; },function(k){ return SUB[k]||k; },function(x){ return x[0].charAt(0)+x[1]; },function(x){ return x[2]; }); level(); }
  /* Niveau: A1 und C1–C2 gibt es nur für einzelne Themen in Lernfeldern aus gateway/niveau/index.json */
  function level(){ var ok=$("qgK").value==="t"&&B.NV.indexOf($("qgL").value)>=0&&$("qgT").value!=="all"; $("qgVL").hidden=!ok; if(!ok) $("qgV").value=""; }
  function sub(){ if(!M) return; var c=+$("qgC").value, C=cats(M); $("qgM").innerHTML=opt("c"+c,c?"Alle Themen in diesem Bereich (gemischt)":"Alle Themen (gemischt)")+M.t.map(function(t,i){ return c&&t.c!==C[c-1]?"":opt("t"+i,t.t); }).join(""); }
  function meta(k,then){ M=null; $("qgC").innerHTML=$("qgM").innerHTML=opt("","Wird geladen …"); return get(FILE[k]).then(function(m){ if($("qgK").value!==k) return; M=m; $("qgC").innerHTML=opt(0,"Alle Bereiche (gemischt)")+cats(m).map(function(c,i){ return opt(i+1,c); }).join(""); sub(); if(then) then(); }).catch(function(){ $("qgC").innerHTML=$("qgM").innerHTML=opt("","Nicht geladen. Bitte Seite neu laden."); }); }
  function kind(then){ var k=$("qgK").value; [].forEach.call(box.querySelectorAll("[data-k]"),function(l){ l.hidden=l.getAttribute("data-k").indexOf(k)<0; }); level(); if(FILE[k]) meta(k,then); else if(then) then(); }
  function code(){ var k=$("qgK").value, v=k==="t"?"t-"+$("qgL").value.toLowerCase()+"-"+$("qgT").value+$("qgV").value:k==="g"?"g-"+$("qgG").value:$("qgM").value?k+"-"+$("qgM").value:""; return v?v+"-"+$("qgN").value+"-"+seed4():""; }
  function any(sel,from){ var o=sel.options, a=from||0; if(o.length>a) sel.selectedIndex=a+Math.floor(Math.random()*(o.length-a)); }
  $("qgK").onchange=function(){ kind(); }; $("qgL").onchange=topics; $("qgT").onchange=level; $("qgC").onchange=sub; $("qgN").onchange=function(){ set.n=+$("qgN").value; keep(); };
  if(KIND[set.k]) $("qgK").value=set.k; if(set.lf&&B.L.some(function(x){ return x[0]===set.lf; })) $("qgL").value=set.lf;
  topics(); kind();
  $("qgGo").onclick=function(){ var c=code(); if(c) go(c); };
  $("qgSofaGo").onclick=function(){ var c=code(); if(c&&sofaGo) sofaGo(c); };
  $("qgRnd").onclick=function(){ var k=$("qgK").value; if(k==="t"){ any($("qgL")); topics(); any($("qgT"),1); level(); } else if(k==="g") any($("qgG")); else{ if(!M) return; $("qgC").value=0; sub(); any($("qgM"),1); } var c=code(); if(c) go(c); };
  return {set:function(p){
    if(!p) return; $("qgK").value=p.k; if(NS.indexOf(p.c)>=0) $("qgN").value=p.c;
    kind(function(){ if(FILE[p.k]&&M){ var C=cats(M), t=M.t[p.n]; $("qgC").value=p.m==="c"?p.n:t?C.indexOf(t.c)+1:0; sub(); $("qgM").value=p.m+p.n; } });
    if(p.k==="t"){ var l=B.L.filter(function(x){ return x[0].toLowerCase()===p.lf; })[0]; if(l){ $("qgL").value=l[0]; topics(); $("qgT").value=p.all?"all":p.s.charAt(0)+p.n; level(); if(!$("qgVL").hidden) $("qgV").value=p.v||""; set.lf=l[0]; } } else if(p.k==="g") $("qgG").value=p.n;
    set.k=p.k; keep();
  }};
}

/* ---------- Effekte: Ton, Konfetti, Punkte ---------- */
var AC=null;
function tone(f,d,type,v,at){ if(!set.snd) return; try{ AC=AC||new (W.AudioContext||W.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); var o=AC.createOscillator(), a=AC.createGain(), t=AC.currentTime+(at||0); o.type=type||"triangle"; o.frequency.setValueAtTime(f,t); a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(v||.09,t+.012); a.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(a).connect(AC.destination); o.start(t); o.stop(t+d+.02); return o; }catch(e){} }
var SND={
  ok:function(st){ tone(660,.14); tone(880,.2,"triangle",.09,.09); if(st>=BFROM) tone(1175,.28,"triangle",.08,.18); },
  bad:function(){ var o=tone(196,.34,"sawtooth",.07); try{ if(o) o.frequency.exponentialRampToValueAtTime(98,AC.currentTime+.3); }catch(e){} },
  end:function(good){ (good?[523,659,784,1047]:[440,523]).forEach(function(f,i){ tone(f,.26,"triangle",.09,i*.13); }); }
};
var COL=["#00B2CA","#3DDC97","#FFD65C","#FF7A59","#B388FF","#F6FAFC"];
function layer(host){ var l=host.querySelector(".qg-fx"); if(!l){ l=D.createElement("div"); l.className="qg-fx"; l.setAttribute("aria-hidden","true"); host.appendChild(l); } return l; }
function burst(host,x,y,n,far){
  if(RED) return; var l=layer(host), i, p;
  for(i=0;i<n;i++){ p=D.createElement("i"); var a=Math.random()*6.283, d=(far||120)*(.35+Math.random()*.75);
    p.style.cssText="left:"+x+"px;top:"+y+"px;background:"+COL[i%COL.length]+";--x:"+Math.round(Math.cos(a)*d)+"px;--y:"+Math.round(Math.sin(a)*d-40)+"px;--r:"+Math.round(Math.random()*720-360)+"deg;animation-duration:"+(650+Math.random()*450)+"ms"+(i%3===0?";border-radius:50%":i%3===1?";width:6px;height:12px":"");
    l.appendChild(p); }
  setTimeout(function(){ while(l.firstChild) l.removeChild(l.firstChild); },1300);
}
function rain(host){ if(RED) return; var l=layer(host), w=host.getBoundingClientRect().width, i, p; l.classList.add("qg-rain");
  for(i=0;i<70;i++){ p=D.createElement("i"); p.style.cssText="left:"+Math.round(Math.random()*w)+"px;top:-14px;background:"+COL[i%COL.length]+";--x:"+Math.round(Math.random()*160-80)+"px;--y:"+Math.round(380+Math.random()*320)+"px;--r:"+Math.round(Math.random()*900-450)+"deg;animation-duration:"+(1400+Math.random()*1400)+"ms;animation-delay:"+Math.round(Math.random()*500)+"ms"+(i%2?";border-radius:50%":""); l.appendChild(p); }
  setTimeout(function(){ while(l.firstChild) l.removeChild(l.firstChild); l.classList.remove("qg-rain"); },3600);
}
function fly(host,x,y,text,cls){ var l=layer(host), s=D.createElement("b"); s.className="qg-fly"+(cls?" "+cls:""); s.textContent=text; s.style.left=x+"px"; s.style.top=y+"px"; l.parentNode.appendChild(s); setTimeout(function(){ if(s.parentNode) s.parentNode.removeChild(s); },RED?900:1100); }
function count(el,from,to){ if(RED||from===to){ el.textContent=to; return; } var t0=performance.now(); (function step(t){ var k=Math.min(1,(t-t0)/420); el.textContent=Math.round(from+(to-from)*k); if(k<1) requestAnimationFrame(step); })(t0); }
function again(el,cls){ el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------- Spiel ---------- */
var G=null;
function qhtml(q){ var s=String(q), i=s.indexOf("\n"); if(i<0) return cd(s); var rest=s.slice(i+1); return cd(s.slice(0,i))+(/[(=:{;]/.test(rest)?'<code class="qg-code">'+esc(rest)+'</code>':'<br>'+esc(rest).replace(/\n/g,"<br>")); }
function qh(q){ return q.h?String(q.q):qhtml(q.q); }
function maxPts(n){ return n*PT+Math.max(0,n-BFROM+1)*BONUS; }
function play(out,S,opts){
  opts=opts||{};
  if(!opts.free&&!opts.qs&&DN()){ var op=S.solved?[]:S.qs.filter(isOpen); if(!op.length){ solved(out,S); return; } S=Object.assign({},S,{qs:op}); }
  G={S:S,qs:opts.qs||S.qs,i:0,pts:0,ok:0,streak:0,top:0,bonus:0,ans:[],free:!!opts.free,rep:!!opts.rep,sub:!!opts.qs,done:false,out:out,cnt:0};
  G.fix=!!S.fix&&!G.free;
  var n=G.qs.length, E=S.emb;
  out.innerHTML='<section class="qg" id="qg" aria-label="Quiz"><div class="qg-top"><div class="qg-ttl"><small>'+esc(S.kick)+(G.free?" · Wiederholung ohne Punkte":G.sub?" · Fehler wiederholen":"")+'</small><b'+(S.en?' lang="en"':'')+' id="qgTitle" tabindex="-1">'+esc(S.title)+'</b></div>'+
    '<div class="qg-tools"><button type="button" id="qgSnd" aria-pressed="'+(set.snd?"true":"false")+'" title="Ton an oder aus" aria-label="Ton"><span aria-hidden="true">'+(set.snd?"🔊":"🔇")+'</span></button>'+
    '<button type="button" id="qgSofa" class="qg-tx qg-ic" title="Sofa-Modus: '+SOFATIP+'" aria-label="Sofa-Modus"><span aria-hidden="true">🛋</span><span class="qg-tl">Sofa-Modus</span></button>'+
    (!E&&$("qgSetup")?'<button type="button" id="qgTopic" class="qg-tx qg-ic" title="Anderes Thema wählen: Rubrik, Lernfeld und Thema wechseln" aria-label="Thema wechseln"><span aria-hidden="true">🔀</span><span class="qg-tl">Thema wechseln</span></button>':'')+
    (D.fullscreenEnabled?'<button type="button" id="qgFull" title="Vollbild" aria-label="Vollbild"><span aria-hidden="true">⛶</span></button>':'')+
    (S.code?'<button type="button" id="qgLink" title="Link zu diesem Quiz kopieren" aria-label="Link zu diesem Quiz kopieren"><span aria-hidden="true">🔗</span></button>':'')+
    (!E||E.close?'<button type="button" id="qgX" title="Quiz schließen" aria-label="Quiz schließen"><span aria-hidden="true">✕</span></button>':'')+'</div></div>'+
    '<p class="qg-msg" id="qgMsg" role="status"></p>'+
    '<div class="qg-hud"><span class="qg-pts"><b id="qgPts">0</b> Punkte</span><span class="qg-str" id="qgStr" hidden></span><span class="qg-cnt" id="qgCnt"></span></div>'+
    '<ol class="qg-dots" id="qgDots" aria-hidden="true">'+G.qs.map(function(){ return "<li></li>"; }).join("")+'</ol>'+
    '<div class="qg-card" id="qgCard"></div></section>';
  $("qgSnd").onclick=function(){ set.snd=set.snd?0:1; keep(); this.setAttribute("aria-pressed",set.snd?"true":"false"); this.firstChild.textContent=set.snd?"🔊":"🔇"; if(set.snd) tone(660,.12); };
  if($("qgFull")) $("qgFull").onclick=function(){ var e=$("qg"); if(D.fullscreenElement) D.exitFullscreen(); else if(e.requestFullscreen) e.requestFullscreen().catch(function(){}); };
  if($("qgLink")) $("qgLink").onclick=function(){ share($("qgMsg")); };
  sofaWire(out,S);
  /* Thema wechseln (1.1.2027): die Auswahl über dem Quiz wieder aufklappen, auch aus dem Vollbild; das laufende Quiz bleibt stehen, bis ein neues gestartet wird */
  if($("qgTopic")) $("qgTopic").onclick=function(){ if(D.fullscreenElement) D.exitFullscreen(); var f=$("qgSetup"); if(!f) return; f.removeAttribute("data-min"); try{ f.scrollIntoView({block:"start"}); }catch(e){ f.scrollIntoView(); } var k=$("qgK"); if(k){ try{ k.focus({preventScroll:true}); }catch(e){} } };
  if($("qgX")) $("qgX").onclick=function(){ if(D.fullscreenElement) D.exitFullscreen(); G=null; out.innerHTML=""; if(E){ E.close(); return; } if(location.hash.length>1) location.hash=""; var f=$("qgSetup"); if(f){ f.removeAttribute("data-min"); f.scrollIntoView(); } };
  if(!G.free&&DN()&&S.all>S.left) $("qgMsg").textContent="Von "+S.all+" Fragen hast du hier "+(S.all-S.left)+" schon gelöst. Die kommen nicht wieder: Jede Frage gibt nur einmal Punkte.";
  ask();
}
/* Alle Fragen dieser Auswahl sind schon richtig beantwortet */
function solved(out,S){
  var E=S.emb, T=DN().T, n=S.all||S.qs.length; G=null;
  if(S.id) milestone(S.id,n,n);   /* alles gelöst = abgeschlossen (Meilensteine) */
  out.innerHTML='<section class="qg qg-end" id="qg" aria-label="Alles gelöst"><div class="qg-top"><div class="qg-ttl"><small>'+esc(S.kick)+'</small><b'+(S.en?' lang="en"':'')+'>'+esc(S.title)+'</b></div><div class="qg-tools">'+(!E||E.close?'<button type="button" id="qgX" title="Quiz schließen" aria-label="Quiz schließen"><span aria-hidden="true">✕</span></button>':'')+'</div></div>'+
    '<div class="qg-res"><p class="qg-stars" aria-hidden="true"><span class="on">★</span><span class="on">★</span><span class="on">★</span></p><h2 class="qg-h" id="qgTitle" tabindex="-1">'+T.all+'</h2><p class="qg-big"><b>'+n+'</b> von '+n+' Fragen gelöst</p><p class="hint">'+T.allText+'</p></div>'+
    '<div class="mat qg-btns">'+(E?(E.next?'<button type="button" class="btn key" id="qgNx">'+esc(E.next[0])+'</button>':'')+(E.back?'<a class="btn'+(E.next?'':' key')+'" href="'+esc(E.back[1])+'">'+esc(E.back[0])+'</a>':'')
      :'<a class="btn key" href="quiz/#zufall"><span aria-hidden="true">🎲</span> Zufallsquiz mit offenen Fragen</a><button type="button" class="btn" id="qgOther">Anderes Thema</button>')+'<button type="button" class="btn" id="qgRep">'+T.free+'</button>'+sofaBtn("qgSofa")+'</div>'+
    (S.more&&S.more.length?'<div class="mat qg-more">'+S.more.map(function(l){ var ext=/^https:/.test(l[1]); return '<a class="btn" href="'+esc(l[1])+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(l[0])+'</a>'; }).join("")+'</div>':'')+'</section>';
  $("qgRep").onclick=function(){ play(out,S,{free:true,rep:true}); try{ $("qgTitle").focus({preventScroll:true}); }catch(e){} };
  sofaWire(out,S);
  if($("qgNx")) $("qgNx").onclick=function(){ E.next[1](); };
  if($("qgX")) $("qgX").onclick=function(){ out.innerHTML=""; if(E){ E.close(); return; } other(); };
  if($("qgOther")) $("qgOther").onclick=other;
  if(E&&E.done) E.done();
}
function other(){ G=null; var o=$("qgOut"); if(o) o.innerHTML=""; if(location.hash.length>1) location.hash=""; var f=$("qgSetup"); if(f){ f.removeAttribute("data-min"); f.scrollIntoView(); } }
function share(msg){ var url=location.href.split("#")[0]+"#"+G.S.code, ok=function(){ msg.textContent="Link kopiert. Wer ihn öffnet, bekommt ein Quiz zum selben Thema (ohne die Fragen, die schon gelöst sind): "+url; }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok,function(){ msg.textContent=url; }); else msg.textContent=url; }
function ask(){
  var q=G.qs[G.i], n=G.qs.length, card=$("qgCard");
  $("qgCnt").textContent="Frage "+(G.i+1)+" von "+n;
  [].forEach.call($("qgDots").children,function(d,i){ d.className=i<G.ans.length?(G.ans[i].ok?"ok":"no"):i===G.i?"on":""; });
  card.className="qg-card";
  card.innerHTML=(q.tag?'<p class="qg-tag" lang="en">'+esc(q.tag)+'</p>':'')+'<p class="qg-q'+(q.sent?" qg-sent":"")+'" lang="en" id="qgQ" tabindex="-1">'+qh(q)+'</p>'+
    '<div class="qg-ops" role="group" aria-labelledby="qgQ">'+q.o.map(function(o,i){ return '<button type="button" class="qg-o" data-i="'+i+'" lang="en"><b aria-hidden="true">'+ABC.charAt(i)+'</b><span>'+tx(q,o)+'</span></button>'; }).join("")+'</div>'+
    '<div class="qg-fb" id="qgFb" role="status" aria-live="polite"></div><div class="qg-act"><button type="button" class="btn key" id="qgNext" hidden>'+(G.i+1<n?"Nächste Frage":"Ergebnis ansehen")+'</button></div>';
  card.querySelector(".qg-ops").onclick=function(e){ var b=e.target.closest(".qg-o"); if(b&&!b.disabled) answer(+b.getAttribute("data-i"),b); };
  var nx=$("qgNext"); nx._wtSnd=function(){ return !!set.snd; };
  nx.onclick=function(){ if(G.i+1<G.qs.length){ G.i++; ask(); var t=$("qgQ"); try{ t.focus({preventScroll:true}); }catch(e){} } else finish(); };
}
function answer(i,btn){
  var q=G.qs[G.i], ok=i===q.a, host=$("qg"), card=$("qgCard"), hr=host.getBoundingClientRect(), br=btn.getBoundingClientRect(), x=br.left-hr.left+Math.min(br.width/2,150), y=br.top-hr.top+br.height/2, gain=0, fb=$("qgFb");
  [].forEach.call(card.querySelectorAll(".qg-o"),function(b,k){ b.disabled=true; if(k===q.a) b.classList.add("ok"); else if(k===i) b.classList.add("no"); else b.classList.add("off"); });
  G.ans.push({pick:i,ok:ok}); if(W.GWWort) W.GWWort.note(G,q.q,q.o[q.a]);   /* Wörter für das Startbild (geloest.js) */
  if(ok){
    G.ok++; G.streak++; G.top=Math.max(G.top,G.streak);
    var first=!G.free&&(!DN()||!q.id||DN().add(q.id));   /* Punkte nur bei der ersten richtigen Antwort auf diese Frage */
    if(first){ gain=PT+(G.streak>=BFROM?BONUS:0); if(G.streak>=BFROM) G.bonus+=BONUS;
      var pk=G.S.pk||PK, st=load(pk); st.p=(+st.p||0)+gain; st.ok=(+st.ok||0)+1; G.cnt+=gain;   /* S.pk: eigener Punktestand eines Werkzeugs (gateway/quizbox.js), sonst der des Quiz */
      if(G.fix){ st.b=ob(st.b); if(G.pts+gain>(+st.b[G.S.id]||0)) st.b[G.S.id]=G.pts+gain; }
      save(pk,st); }
    count($("qgPts"),G.pts,G.pts+gain); G.pts+=gain; again($("qgPts").parentNode,"qg-bump");
    btn.classList.add("qg-pop"); burst(host,x,y,G.streak>=BFROM?34:20,G.streak>=BFROM?170:120); if(gain) fly(host,x,y-18,"+"+gain); SND.ok(G.streak);
    fb.className="qg-fb ok"; fb.innerHTML='<b>'+["Richtig!","Genau!","Stimmt!","Sehr gut!","Treffer!"][G.ok%5]+'</b>'+(gain?' <span class="qg-g">+'+PT+' Punkte'+(gain>PT?' und +'+BONUS+' Serienbonus':'')+'</span>':G.free?'':' <span class="qg-g">'+DN().T.old+'</span>')+expl(q);
  }else{
    G.streak=0; again(card,"qg-shake"); again(card,"qg-flash"); SND.bad(); try{ if(navigator.vibrate&&!RED) navigator.vibrate(120); }catch(e){}
    fb.className="qg-fb no"; fb.innerHTML='<b>Leider falsch.</b> Richtig ist: <span lang="en" class="qg-right">'+tx(q,q.o[q.a])+'</span>'+expl(q);
  }
  var s=$("qgStr"); if(G.streak>=2){ s.hidden=false; s.textContent="🔥 "+G.streak+" in Folge"+(G.streak>=BFROM&&gain?" · Bonus +"+BONUS:""); if(ok) again(s,"qg-bump"); } else s.hidden=true;
  $("qgDots").children[G.i].className=ok?"ok":"no";
  if(G.S.report&&W.GWMelden) reportBtn(i);
  var nx=$("qgNext"); nx.hidden=false; try{ nx.focus({preventScroll:true}); }catch(e){}
  if(nx.getBoundingClientRect().bottom>W.innerHeight&&nx.scrollIntoView) nx.scrollIntoView({block:"end",behavior:RED?"auto":"smooth"});
}
/* „Frage melden“ (S.report, in allen Quiz-Fenstern aus gateway/quizbox.js): schreibt Bereich, Thema, Frage, Antworten, Lösung, eigene Wahl und Erklärung in die Meldung (melden.js). Geschickt wird nur, was man in der E-Mail selbst abschickt. */
function reportBtn(pick){
  var act=$("qgNext").parentNode, b=D.createElement("button"), q=G.qs[G.i], ti=G.S.title, ar=String(G.S.kick||"Quiz").replace(/ · Fragen zu dieser Seite$/,""); b.type="button"; b.className="qg-rep"; b.textContent="Frage melden";
  b.onclick=function(){ var o=[].map.call(D.querySelectorAll("#qgCard .qg-o"),function(x,k){ return ABC.charAt(k)+") "+x.querySelector("span").textContent.trim()+(k===q.a?"  (Lösung)":"")+(k===pick?"  (meine Antwort)":""); });
    var ex=D.querySelector("#qgFb .qg-ex"); W.GWMelden.open({t:ti,a:ar,q:$("qgQ").innerText.trim()+"\n"+o.join("\n")+(ex?"\nErklärung: "+ex.innerText.trim():"")}); };
  act.insertBefore(b,$("qgNext"));
}
function expl(q){ return q.e?'<p class="qg-ex"'+(q.de?' lang="de"':' lang="en"')+'>'+tx(q,q.e)+'</p>':''; }
function stars(k){ return k>=.9?3:k>=.7?2:k>=.5?1:0; }
/* Meilensteine (meilensteine/meilen.js): Runde bis zur letzten Frage gespielt. gwDone1 {Kennung: [Tag seit 1.1.1970, richtig (bestes Ergebnis), Fragen]} */
function milestone(id,ok,n){ try{ var o=ob(JSON.parse(localStorage.getItem("gwDone1")||"null")), a=Array.isArray(o[id])?o[id]:[]; o[id]=[Math.floor(Date.now()/864e5),a[2]===n?Math.max(ok,+a[1]||0):ok,n]; localStorage.setItem("gwDone1",JSON.stringify(o)); }catch(e){} }
function finish(){
  var S=G.S, E=S.emb, n=G.qs.length, k=G.ok/n, st=stars(k), out=G.out, wrong=[], best=false, max=maxPts(n); G.done=true;
  G.qs.forEach(function(q,i){ if(!G.ans[i].ok) wrong.push(q); });
  if(!G.free&&!G.sub){
    if(S.id) milestone(S.id,G.ok,n);
    var pk=S.pk||PK, P=load(pk); P.r=(+P.r||0)+1; P.b=ob(P.b); var old=+P.b[S.id]||0; if(G.pts>old){ if(G.pts>(+P.b[S.id]||0)) P.b[S.id]=G.pts; best=old>0; } save(pk,P);
    if(!E){ set.l=(Array.isArray(set.l)?set.l:[]).filter(function(x){ return x&&x.c!==S.code; }); set.l.unshift({c:S.code,t:S.title,k:S.kick,s:G.ok+"/"+n}); set.l=set.l.slice(0,8); keep(); }
  }
  var head=k===1?"Perfekt!":k>=.8?"Stark!":k>=.5?"Gut gemacht!":"Dranbleiben!", text=k===1?"Alle Fragen richtig beantwortet.":k>=.8?"Fast alles richtig.":k>=.5?"Mehr als die Hälfte stimmt. Sieh dir unten die Lösungen an.":"Sieh dir unten die Lösungen an und versuch es gleich noch einmal.";
  var s='<section class="qg qg-end" id="qg" aria-label="Ergebnis"><div class="qg-top"><div class="qg-ttl"><small>'+esc(S.kick)+'</small><b'+(S.en?' lang="en"':'')+'>'+esc(S.title)+'</b></div><div class="qg-tools">'+(!E||E.close?'<button type="button" id="qgX" title="Quiz schließen" aria-label="Quiz schließen"><span aria-hidden="true">✕</span></button>':'')+'</div></div>'+
    '<div class="qg-res"><p class="qg-stars" aria-label="'+st+' von 3 Sternen">'+[0,1,2].map(function(i){ return '<span class="'+(i<st?"on":"")+'" style="animation-delay:'+(i*180+200)+'ms">★</span>'; }).join("")+'</p>'+
    '<h2 class="qg-h" id="qgTitle" tabindex="-1">'+head+'</h2><p class="qg-big"><b>'+G.ok+'</b> von '+n+' richtig</p>'+
    (G.free?'<p class="hint">Wiederholung ohne Punkte.</p>':'<p class="qg-sum"><b id="qgPts">0</b> Punkte'+(G.bonus?' <small>(davon '+G.bonus+' Serienbonus)</small>':'')+(G.sub?'':' <small>von '+max+' möglichen</small>')+'</p>'+(best?'<p class="qg-best">'+(E?'Neue Bestleistung!':'Neue Bestleistung bei diesem Thema!')+'</p>':'')+(DN()?'<p class="hint">'+(wrong.length?'Die richtig beantworteten Fragen sind jetzt gelöst und kommen nicht wieder. Mit „Fehler wiederholen“ kannst du die '+(wrong.length===1?'eine offene Frage':wrong.length+' offenen Fragen')+' gleich noch lösen.':'Alle Fragen dieser Runde sind jetzt gelöst und kommen nicht wieder.')+'</p>':''))+
    (S.lucky&&!G.free&&!G.sub?'<p class="hint">Dieses Thema ist jetzt in deiner Checkliste abgehakt (Meilensteine). Die Punkte zählen für die Rangliste.</p>':'')+
    '<p class="hint">'+text+(G.top>=BFROM?' Längste Serie: '+G.top+' in Folge.':'')+'</p></div>'+
    (S.lucky&&!E&&!G.free?'<div class="qg-auto" id="qgAuto"><p><span aria-hidden="true">🎲</span> Das nächste Zufallsquiz startet von selbst in <b id="qgAutoN">'+AUTO+'</b> Sekunden.</p><div class="qg-autob" aria-hidden="true"><i id="qgAutoB"></i></div><p class="qg-autok"><button type="button" class="btn key" id="qgAutoGo">Jetzt weiter</button><button type="button" class="btn" id="qgAutoNo">Hier bleiben</button></p></div>':'')+
    '<div class="mat qg-btns">'+(wrong.length?'<button type="button" class="btn key" id="qgFix">Fehler wiederholen ('+wrong.length+')</button>':'')+
      (E?(E.next?'<button type="button" class="btn key" id="qgNx">'+esc(E.next[0])+'</button>':'')+(E.back?'<a class="btn" href="'+esc(E.back[1])+'">'+esc(E.back[0])+'</a>':'')
        :(S.lucky?'<a class="btn'+(wrong.length?'':' key')+'" href="quiz/#zufall"><span aria-hidden="true">🎲</span> Noch ein Zufallsquiz</a><a class="btn" href="meilensteine/">Meine Checkliste</a>':'')+'<button type="button" class="btn'+(wrong.length||S.lucky?'':' key')+'" id="qgNew"><span aria-hidden="true">🎲</span> Neue Fragen zum Thema</button><button type="button" class="btn" id="qgLink">Link kopieren</button><button type="button" class="btn" id="qgOther">Anderes Thema</button>')+sofaBtn("qgSofa")+'</div>'+
    '<p class="qg-msg" id="qgMsg" role="status"></p>'+
    '<details class="qg-rev"'+(wrong.length?" open":"")+'><summary>Alle Fragen und Lösungen</summary><ol>'+G.qs.map(function(q,i){ var a=G.ans[i]; return '<li class="'+(a.ok?"ok":"no")+'"><p class="q" lang="en">'+qh(q)+'</p>'+(a.ok?'':'<p class="mine">Deine Antwort: <span lang="en">'+tx(q,q.o[a.pick])+'</span></p>')+'<p class="right">Richtig: <span lang="en">'+tx(q,q.o[q.a])+'</span></p>'+(q.e?'<p class="ex"'+(q.de?' lang="de"':' lang="en"')+'>'+tx(q,q.e)+'</p>':'')+'</li>'; }).join("")+'</ol></details>'+
    (S.more&&S.more.length?'<div class="mat qg-more">'+S.more.map(function(l){ var ext=/^https:/.test(l[1]); return '<a class="btn" href="'+esc(l[1])+'"'+(ext?' target="_blank" rel="noopener"':'')+'>'+esc(l[0])+'</a>'; }).join("")+'</div>':'')+'</section>';
  if(D.fullscreenElement) D.exitFullscreen();
  out.innerHTML=s; mine();
  var host=$("qg"); if($("qgPts")) count($("qgPts"),0,G.pts); SND.end(k>=.5); if(k>=.8) rain(host);
  try{ $("qgTitle").focus({preventScroll:true}); }catch(e){} if(host.getBoundingClientRect().top<0) host.scrollIntoView();
  var p=S.p;
  sofaWire(out,S);
  if($("qgFix")) $("qgFix").onclick=function(){ play(out,S,{qs:wrong,free:G.free,rep:G.rep}); $("qg").scrollIntoView(); };   /* noch nicht gelöst, also mit Punkten (außer in einer Wiederholung ohne Punkte) */
  if(E){
    if($("qgRe")) $("qgRe").onclick=function(){ play(out,E.again?E.again():S); $("qg").scrollIntoView({block:"nearest"}); };
    if($("qgNx")) $("qgNx").onclick=function(){ E.next[1](); };
    if($("qgX")) $("qgX").onclick=function(){ G=null; out.innerHTML=""; E.close(); };
    if(E.done) E.done();
    return;
  }
  $("qgNew").onclick=function(){ location.hash=codeOf(p,seed4()); };
  $("qgLink").onclick=function(){ share($("qgMsg")); };
  $("qgOther").onclick=$("qgX").onclick=function(){ G=null; out.innerHTML=""; location.hash=""; var f=$("qgSetup"); if(f){ f.removeAttribute("data-min"); f.scrollIntoView(); } };
  if($("qgAuto")) roll(S);
}
/* Zufallsquiz läuft weiter (31.12.2026): Nach dem Ergebnis startet nach AUTO Sekunden von selbst das nächste Zufallsquiz.
   Es bleibt stehen, sobald jemand im Ergebnis etwas anklickt (Lösungen, Fehler wiederholen, Schließen …), „Hier bleiben“ wählt, Esc drückt oder die Seite wechselt. */
var AUTO=12, RT=0;
function rollStop(){ if(RT){ clearInterval(RT); RT=0; } var b=$("qgAuto"); if(b&&b.parentNode) b.parentNode.removeChild(b); }
function roll(S){
  if(RT) clearInterval(RT);
  var end=Date.now()+AUTO*1000, game=G, host=$("qg");
  function go(){ rollStop(); if(location.hash.slice(1)==="zufall") dispatchEvent(new Event("hashchange")); else location.hash="zufall"; }
  $("qgAutoGo").onclick=function(e){ e.stopPropagation(); go(); };
  host.addEventListener("click",function(e){ if(RT&&e.target.closest&&e.target.closest("button,a,summary")&&!e.target.closest("#qgAutoGo")) rollStop(); },true);
  RT=setInterval(function(){
    if(G!==game||!$("qgAuto")||location.hash.slice(1)!==S.code){ rollStop(); return; }
    if(D.visibilityState==="hidden"){ end+=250; return; }   /* in einem anderen Tab läuft die Zeit nicht ab */
    var left=end-Date.now(); $("qgAutoN").textContent=Math.max(0,Math.ceil(left/1000)); $("qgAutoB").style.width=Math.max(0,left/(AUTO*10))+"%";
    if(left<=0) go();
  },250);
}
D.addEventListener("keydown",function(e){ if(RT&&e.key==="Escape") rollStop(); });
/* Tasten: 1–4 oder A–D wählen eine Antwort, bei mehr Antworten auch 5, 6, E, F (Enter für „Nächste Frage“ macht der Knopf selbst) */
D.addEventListener("keydown",function(e){
  if(SF&&SF.el){ sofaKey(e); return; }
  if(!G||G.done||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test((e.target&&e.target.tagName)||"")) return;
  var i="123456".indexOf(e.key); if(i<0) i="abcdef".indexOf(String(e.key).toLowerCase()); if(i<0||e.key.length!==1) return;
  var b=D.querySelector('#qgCard .qg-o[data-i="'+i+'"]'); if(b&&!b.disabled){ e.preventDefault(); answer(i,b); }
});

/* ---------- Sofa-Modus: die Fragen laufen von selbst (SQ Sekunden Frage, SA Sekunden Auflösung); Punkte nur für die Zeit (GWSofaBeat) ---------- */
var SQ=(W.GWSofa&&W.GWSofa.Q)||12, SA=(W.GWSofa&&W.GWSofa.A)||12, SF=null, FORMSET=null;   /* Zeiten wie in gateway/sofa.js; dort nicht geladen: 12 und 12 */
var SOFATIP="Die Fragen laufen von selbst: "+SQ+" Sekunden Frage, "+SA+" Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte";   /* derselbe Text wie GWSofa.tip in gateway/sofa.js */
function sofaBtn(id){ return '<button type="button" class="btn qg-sofab"'+(id?' id="'+id+'"':'')+' title="'+SOFATIP+'"><span aria-hidden="true">🛋</span> Sofa-Modus</button>'; }
function sofaWire(out,S){ var b=$("qgSofa"); if(b) b.onclick=function(){ sofa(out,S,function(){ var E=S.emb; play(out,E&&E.again?E.again():S); }); }; }
/* nächstes Set nach einem Thema: nächstes Thema im Lernfeld, danach das nächste Lernfeld; nach dem letzten wieder das erste. „Alles gemischt“ hat kein nächstes Set. */
function nextCode(B,p){
  if(p.k==="t"){
    var li=0, l, i; B.L.forEach(function(x,k){ if(x[0].toLowerCase()===p.lf) li=k; }); l=B.L[li];
    if(p.all) return Promise.resolve("t-"+B.L[(li+1)%B.L.length][0].toLowerCase()+"-all");
    for(i=0;i<l[3].length;i++) if(l[3][i][0]===p.s&&l[3][i][1]===p.n) break;
    if(p.v){ i=(i+1)%l[3].length; return Promise.resolve("t-"+l[0].toLowerCase()+"-"+l[3][i][0].charAt(0)+l[3][i][1]+p.v); }   /* auf A1 und C1–C2 im selben Lernfeld bleiben */
    if(i+1<l[3].length) return Promise.resolve("t-"+l[0].toLowerCase()+"-"+l[3][i+1][0].charAt(0)+l[3][i+1][1]);
    for(i=1;i<=B.L.length;i++){ l=B.L[(li+i)%B.L.length]; if(l[3].length) return Promise.resolve("t-"+l[0].toLowerCase()+"-"+l[3][0][0].charAt(0)+l[3][0][1]); }
    return Promise.resolve(topicId(p));
  }
  if(p.k==="g"){ var gi=0; B.G.forEach(function(x,k){ if(x[0]===p.n) gi=k; }); return Promise.resolve("g-"+B.G[(gi+1)%B.G.length][0]); }
  return get(FILE[p.k]).then(function(M){
    if(p.m==="t") return p.k+"-t"+((p.n+1)%M.t.length);
    if(p.n===0) return p.k+"-c0";
    return p.k+"-c"+(p.n%cats(M).length+1);
  });
}
function sofaOf(S){
  var r=rng("sf"+S.id+seed4()+Date.now());
  return {title:S.title,kick:S.kick,en:S.en,p:S.p,
    qs:mix(S.pool,r).map(function(q){ var o=mix(q.o,r); return {q:q.q,o:o,a:o.indexOf(q.o[0]),e:q.e,de:q.de,tag:q.tag,sent:q.sent}; }),
    next:function(){ return base().then(function(B){ return nextCode(B,S.p); }).then(function(c){ return sofaFrom(c,0); }); }};
}
function sofaFrom(code,tries){
  return build(code).then(sofaOf,function(e){   /* Thema ohne brauchbare Fragen: weiter zum übernächsten */
    var p=parse(code); if(!p||tries>=6) throw e;
    return base().then(function(B){ return nextCode(B,p); }).then(function(c){ return sofaFrom(c,tries+1); });
  });
}
function sofaSet(S){
  if(S.pool&&S.p) return Promise.resolve(sofaOf(S));
  if(S.sofaCode) return sofaFrom(S.sofaCode,0);
  var list=S.sofaList?S.sofaList():S.qs;
  return Promise.resolve({title:S.title,kick:S.sofaKick||S.kick,en:S.en,qs:mix(list,Math.random),next:S.sofaNext||null});
}
function sofaStop(){ var f=SF; SF=null; if(f&&f.iv) clearInterval(f.iv); if(f&&f.el&&f.el.isConnected&&(D.fullscreenElement===f.el)&&D.exitFullscreen){ try{ D.exitFullscreen(); }catch(e){} } }
function sofaOff(){ var f=SF; if(!f) return; sofaStop(); if(f.el&&f.el.parentNode) f.el.parentNode.removeChild(f.el); if(f.back){ try{ f.back(); }catch(e){} } }
function sofaPause(){
  var f=SF; if(!f||!f.el||f.busy) return;
  if(f.paused){ f.paused=false; f.t=Date.now()-(sofaTot(f)-f.left); } else { f.paused=true; f.left=Math.max(0,sofaTot(f)-(Date.now()-f.t)); }
  var b=$("qgSP"); if(b){ b.textContent=f.paused?"Weiter":"Pause"; b.setAttribute("aria-pressed",f.paused?"true":"false"); }
  f.el.classList.toggle("qg-paused",f.paused);
}
function sofaTot(f){ return (f.phase==="q"?SQ:SA)*1000; }
function sofaKey(e){
  if(e.ctrlKey||e.metaKey||e.altKey) return; var tag=(e.target&&e.target.tagName)||"";
  if(e.key==="Escape"){ if(!D.fullscreenElement&&!SF.el.closest("dialog")) sofaOff(); }   /* im Vollbild beendet Esc zuerst nur das Vollbild; ein Fenster (quizbox) schließt sich selbst */
  else if(e.key===" "&&!/^(BUTTON|INPUT|SELECT|TEXTAREA|A|SUMMARY)$/.test(tag)){ e.preventDefault(); sofaPause(); }
}
function sofaPaint(){
  var f=SF, set=f.set, q=set.qs[f.i], rev=f.phase==="a", card=$("qgCard"); if(!card) return;
  $("qgSK").textContent=set.kick; var t=$("qgTitle"); t.textContent=set.title; if(set.en) t.lang="en"; else t.removeAttribute("lang");
  $("qgCnt").textContent="Frage "+(f.i+1)+" von "+set.qs.length;
  $("qgMsg").innerHTML=rev?"Die <b>richtige Antwort</b> ist markiert.":"Denk kurz nach: In <b>"+SQ+" Sekunden</b> kommt die Auflösung.";
  card.innerHTML=(q.tag?'<p class="qg-tag" lang="en">'+esc(q.tag)+'</p>':'')+'<p class="qg-q'+(q.sent?" qg-sent":"")+'" lang="en" id="qgQ">'+qh(q)+'</p>'+
    '<div class="qg-ops" role="group" aria-labelledby="qgQ">'+q.o.map(function(o,i){ return '<button type="button" class="qg-o'+(rev?(i===q.a?" ok":" off"):"")+'" disabled lang="en"><b aria-hidden="true">'+ABC.charAt(i)+'</b><span>'+tx(q,o)+'</span></button>'; }).join("")+'</div>'+
    (rev?'<div class="qg-fb ok" role="status"><b>Richtig ist:</b> <span lang="en" class="qg-right">'+tx(q,q.o[q.a])+'</span>'+expl(q)+'</div>':'');
  sofaClock();
}
function sofaClock(){ var f=SF, tot=sofaTot(f), left=f.paused?f.left:Math.max(0,tot-(Date.now()-f.t)), b=$("qgSB"), s=$("qgSS"); if(b) b.style.width=(left/tot*100)+"%"; if(s) s.textContent=Math.ceil(left/1000); return left; }
function sofaTick(){
  var f=SF; if(!f||!f.el) return; if(!f.el.isConnected){ sofaStop(); return; } if(f.paused||f.busy) return;
  if(W.GWSofaBeat) W.GWSofaBeat();   /* Punkte für die Zeit: rangliste.js */
  if(sofaClock()>0) return;
  if(f.phase==="q"){ f.phase="a"; f.t=Date.now(); sofaPaint(); }
  else if(f.i+1<f.set.qs.length){ f.i++; f.phase="q"; f.t=Date.now(); sofaPaint(); }
  else sofaNext();
}
function sofaRun(set){
  var f=SF; f.set=set; f.i=0; f.phase="q"; f.t=Date.now(); f.busy=false;
  if(f.paused) f.left=SQ*1000;
  if(set.p&&FORMSET){ try{ var nn=$("qgN"); FORMSET(Object.assign({},set.p,{c:nn?+nn.value:set.p.c})); }catch(e){} }   /* die Auswahl oben folgt dem laufenden Thema */
  sofaPaint();
}
function sofaNext(){
  var f=SF, cur=f.set; f.busy=true;
  function again(){ if(SF!==f) return; sofaRun({title:cur.title,kick:cur.kick,en:cur.en,p:cur.p,qs:mix(cur.qs,Math.random),next:cur.next}); }
  if(!cur.next){ again(); return; }
  var r; try{ r=cur.next(); }catch(e){ again(); return; }
  Promise.resolve(r).then(function(ns){ if(SF!==f) return; if(ns&&ns.qs&&ns.qs.length) sofaRun(ns); else if(ns===false) sofaStop(); else again(); },again);   /* false: die Seite wechselt selbst zum nächsten Set */
}
function sofa(out,S,back){
  sofaStop(); G=null;
  if(D.fullscreenElement&&D.exitFullscreen){ try{ D.exitFullscreen(); }catch(e){} }
  var f=SF={out:out,back:back,paused:false,busy:true,el:null,iv:0};
  out.innerHTML='<p class="hint" role="status">Der Sofa-Modus wird vorbereitet …</p>';
  sofaSet(S).then(function(set){
    if(SF!==f) return; if(!set||!set.qs||!set.qs.length) throw new Error("leer");
    out.innerHTML='<section class="qg qg-sofa" id="qg" aria-label="Sofa-Modus"><div class="qg-top"><div class="qg-ttl"><small id="qgSK"></small><b id="qgTitle" tabindex="-1"></b></div>'+
      '<div class="qg-tools"><button type="button" id="qgSP" class="qg-tx" aria-pressed="false">Pause</button>'+
      (D.fullscreenEnabled?'<button type="button" id="qgFull" title="Vollbild" aria-label="Vollbild"><span aria-hidden="true">⛶</span></button>':'')+
      '<button type="button" id="qgX" class="qg-tx qg-go">Sofa-Modus beenden</button></div></div>'+
      '<div class="qg-hud"><span class="qg-pts qg-sbadge"><span aria-hidden="true">🛋</span> Sofa-Modus</span><span class="qg-sbar" aria-hidden="true"><i id="qgSB"></i></span><span class="qg-ssec"><b id="qgSS">'+SQ+'</b> s</span><span class="qg-cnt" id="qgCnt"></span></div>'+
      '<p class="qg-msg qg-smsg" id="qgMsg"></p><div class="qg-card" id="qgCard"></div>'+
      '<p class="hint qg-skeys">Du musst nichts anklicken. Für je 5 Minuten Zuschauen gibt es 10 Punkte (höchstens 120 am Tag), die Fragen selbst zählen hier nicht. Anhalten: <b>Pause</b> oder Leertaste. Beenden: <b>Sofa-Modus beenden</b> oder Esc. Nach der letzten Frage geht es mit dem nächsten Thema weiter, wenn es eines gibt.</p></section>';
    f.el=$("qg");
    $("qgSP").onclick=sofaPause; $("qgX").onclick=sofaOff;
    if($("qgFull")) $("qgFull").onclick=function(){ if(D.fullscreenElement) D.exitFullscreen(); else if(f.el.requestFullscreen) f.el.requestFullscreen().catch(function(){}); };
    sofaRun(set); f.iv=setInterval(sofaTick,250);
    if(W.GWPause&&!sofa.duck){ sofa.duck=1; W.GWPause.on(function(){ if(SF&&SF.el&&!SF.paused) sofaPause(); }); }   /* Klick auf einen Duck.ai-Link hält an (gateway/sofa.js, falls geladen) */
  }).catch(function(){ if(SF!==f) return; SF=null; out.innerHTML='<p class="hint" role="status">Der Sofa-Modus konnte nicht starten: Die Fragen wurden nicht geladen. Prüfe die Verbindung und versuch es noch einmal.</p>'; if(back) setTimeout(function(){ if(!SF&&!G&&out.isConnected) back(); },2600); });
}

/* ---------- zuletzt gespielt ---------- */
function mine(){
  var box=$("qgMine"), a=Array.isArray(set.l)?set.l:[], P=load(PK); if(!box) return;
  box.innerHTML=(+P.p?'<h2 class="sec">Dein Punktestand</h2><p class="qg-total"><b>'+(+P.p)+'</b> Punkte in '+(+P.r||0)+' '+((+P.r||0)===1?"Quiz":"Quizzen")+', '+(+P.ok||0)+' richtige Antworten</p>':'')+(DN()&&DN().n()?'<p class="hint">Im ganzen Gateway hast du schon <b>'+DN().n()+'</b> '+(DN().n()===1?'Frage':'Fragen')+' gelöst. '+DN().T.rule+'</p>':'')+
    (a.length?'<h2 class="sec">Zuletzt gespielt</h2><p class="hint">Nur auf diesem Gerät gespeichert. Ein Klick startet dasselbe Quiz noch einmal.</p><ul class="qg-mine">'+a.map(function(x){ return '<li><a href="quiz/#'+esc(x.c)+'">'+esc(x.t)+'</a><small>'+esc(x.k||"")+' · '+esc(x.s||"")+' richtig</small></li>'; }).join("")+'</ul>':'');
}

/* ---------- Start ---------- */
function start(){
  var box=$("qgForm"), out=$("qgOut"), setup=$("qgSetup"); if(!box||!out) return;
  base().then(function(B){
    var f=form(box,B,function(code){ sofaStop(); if(location.hash.slice(1)===code) show(); else location.hash=code; },function(code){
      /* Sofa-Modus aus der Auswahl: ohne Adresse, damit ein Neuladen kein Punktequiz startet */
      if(location.hash.length>1){ try{ history.replaceState(null,"",location.href.split("#")[0]); }catch(e){} }
      setup.setAttribute("data-min","1");
      sofa(out,{sofaCode:code},function(){ out.innerHTML=""; setup.removeAttribute("data-min"); mine(); });
      if(W.scrollTo) W.scrollTo(0,Math.max(0,out.getBoundingClientRect().top+W.pageYOffset-84));
    });
    FORMSET=f.set;
    var more=$("qgMore"); if(more) more.onclick=function(){ setup.removeAttribute("data-min"); };
    function show(){
      var code=location.hash.slice(1); mine(); if(!code){ if(SF) return; if(G){ G=null; out.innerHTML=""; } setup.removeAttribute("data-min"); return; }
      sofaStop();
      if(code==="zufall"){
        if(G){ G=null; } out.innerHTML='<p class="hint qg-roll"><span aria-hidden="true">🎲</span> Ein Zufallsquiz wird gewürfelt …</p>'; setup.setAttribute("data-min","1");
        lucky(B).then(function(c){
          if(location.hash.slice(1)!=="zufall") return;
          if(!c){ setup.removeAttribute("data-min"); out.innerHTML='<p class="hint">Der Würfel hat gerade kein Thema mit offenen Fragen gefunden. Vielleicht hast du schon fast alles gelöst? Würfle noch einmal oder wähle oben ein Thema.</p><p><a class="btn key" href="quiz/#zufall" id="qgRoll">🎲 Noch einmal würfeln</a> <a class="btn" href="meilensteine/">Meine Checkliste</a></p>'; $("qgRoll").onclick=function(e){ e.preventDefault(); show(); }; return; }
          try{ sessionStorage.setItem(LK,c); }catch(e){}
          try{ history.replaceState(null,"",location.href.split("#")[0]+"#"+c); }catch(e){ location.hash=c; return; }
          show();
        }).catch(function(){ setup.removeAttribute("data-min"); out.innerHTML='<p class="hint">Die Fragen konnten nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal.</p>'; });
        return;
      }
      var p=parse(code); if(p&&!p.z){ try{ history.replaceState(null,"",location.href.split("#")[0]+"#"+codeOf(p,seed4())); }catch(e){} code=location.hash.slice(1); }
      out.innerHTML='<p class="hint">Das Quiz wird zusammengestellt …</p>';
      build(code).then(function(S){ if(isLucky(code)){ S.lucky=true; S.kick="🎲 Zufallsquiz · "+S.kick; } f.set(S.p); setup.setAttribute("data-min","1"); play(out,S); D.title=S.title+" | Quiz | IT English"; var q=$("qg"); if(q&&W.scrollTo) W.scrollTo(0,Math.max(0,q.getBoundingClientRect().top+W.pageYOffset-84)); })
        .catch(function(e){ G=null; setup.removeAttribute("data-min"); out.innerHTML='<p class="hint">'+(e&&e.message==="code"?'Dieses Quiz gibt es nicht (mehr). Wähle oben ein Thema und starte ein neues.':'Die Fragen konnten nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal.')+'</p>'; });
    }
    addEventListener("hashchange",show); show();
  }).catch(function(){ box.innerHTML='<p class="hint">Die Themenlisten konnten nicht geladen werden. Lade die Seite neu.</p>'; });
}
/* ---------- feste Fragen (Lernziele, Themenseiten, Übungsseiten) ---------- */
/* list = [{q, o:[…], a: Nummer der richtigen, e, h}] -> Antworten neu gemischt (nicht, wenn eine Antwort auf Positionen verweist oder Antworten doppelt sind) */
function make(list){
  var r=rng("m"+seed4()+Date.now());
  return list.map(function(q){ var stay=new Set(q.o).size!==q.o.length||q.o.some(function(o){ return NOSHUF.test(String(o).replace(/<[^>]+>/g,"")); }), right=q.o[q.a], o=stay?q.o.slice():mix(q.o,r);
    return {q:q.q,o:o,a:stay?q.a:o.indexOf(right),e:q.e||"",de:q.de,tag:q.tag,h:q.h,sent:q.sent,id:qid(q.q,right)}; });
}
function best(id){ return +ob(load(PK).b)[id]||0; }
function fromList(ol){
  var qs=[], bad=false;
  [].forEach.call(ol.children,function(li){
    var p=li.querySelector("p.q"), ops=li.querySelectorAll("ul.op>li"), d=li.querySelector("details"), b=d&&d.querySelector("p>b"), a=b?ABC.indexOf(b.textContent.trim()):-1, sp=d&&d.querySelector("p>span");
    if(!p||ops.length<2||ops.length>6||a<0||a>=ops.length){ bad=true; return; }
    qs.push({q:p.innerHTML,o:[].map.call(ops,function(x){ var c=x.cloneNode(true), f=c.firstElementChild; if(f&&f.tagName==="B") c.removeChild(f); return c.innerHTML.trim(); }),a:a,e:sp?sp.innerHTML:"",h:1});
  });
  return bad||!qs.length?null:qs;
}
function upgrade(){
  if($("qgForm")||$("fr")) return;   /* Quiz-Seite und Lernziel-Fragen starten ihr Spiel selbst */
  var cur=null, h1=D.querySelector("h1"), more=D.querySelector('a.btn[href^="quiz/#"]'), path=location.href.split("#")[0].replace(D.baseURI,"").replace(/index\.html$/,"");
  [].forEach.call(D.querySelectorAll("ol.qs"),function(ol,n){
    if(ol.closest(".bq")||ol.closest(".qg")) return;
    var list=fromList(ol); if(!list) return;
    var host=D.createElement("div"), sec=ol.closest("section"), h=sec&&sec.querySelector("h2"), id="s-"+path+(n?"~"+n:"");
    host.className="qg-host"; ol.parentNode.insertBefore(host,ol); ol.hidden=true;
    var sc=more&&parse((more.getAttribute("href")||"").split("#")[1]||"")?more.getAttribute("href").split("#")[1]:"";   /* Themenseite: der Sofa-Modus läuft mit allen Fragen des Themas und danach mit dem nächsten Thema */
    function S(){ return {title:h1?h1.textContent:D.title,kick:(h?h.textContent:"Quiz")+" · "+list.length+" Fragen",en:!!h1&&h1.lang==="en",qs:make(list),id:id,fix:true,sofaCode:sc,
      more:more?[["Mehr Fragen: "+more.textContent,more.getAttribute("href")]]:[],emb:{close:idle,again:S}}; }
    function idle(){
      var b=best(id); if(cur===idle) cur=null;
      var dn=solvedN(list), lf=list.length-dn;
      host.innerHTML='<div class="qg-launch"><button type="button" class="btn key">'+(lf?'Quiz starten':'Ohne Punkte wiederholen')+'</button><span>'+list.length+' Fragen'+(DN()?' · '+DN().of(dn,list.length):'')+(lf?' · noch bis zu '+maxPts(lf)+' Punkte':'')+'</span>'+sofaBtn("")+'</div>';
      host.firstChild.firstChild.onclick=function(){ go(); try{ $("qgTitle").focus({preventScroll:true}); }catch(e){} };
      host.querySelector(".qg-sofab").onclick=function(){ if(cur&&cur!==idle) cur(); cur=idle; sofa(host,S(),idle); };
    }
    function go(){ if(cur&&cur!==idle) cur(); cur=idle; var st=S(); st.all=list.length; st.left=list.length-solvedN(list); play(host,st,st.left?null:{free:true,rep:true}); }
    if(cur||solvedN(list)===list.length) idle(); else go();   /* die erste Liste der Seite ist sofort spielbereit, weitere starten per Knopf */
  });
}
W.GWQuizGen={build:build,parse:parse,play:play,make:make,best:best,maxPts:maxPts,solvedN:solvedN,base:base,form:form,lucky:lucky,PT:PT,BONUS:BONUS,BFROM:BFROM,
  sofa:function(out,S,back){ sofa(out,S,back||function(){ var E=S.emb; play(out,E&&E.again?E.again():S); }); },   /* back: was nach „Sofa-Modus beenden“ geschieht (Blog: Liste wieder zeigen), sonst das Spiel */sofaOn:function(){ return !!SF; },SQ:SQ,SA:SA};
function boot(){ start(); upgrade(); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",boot); else boot();
})();
