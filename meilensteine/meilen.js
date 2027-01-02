/* Meilensteine (Seite meilensteine/, 31.12.2026, Wunsch von Kip): Jede Lernerin und jeder Lerner sieht, welche Quiz und Tests schon abgeschlossen sind und welche noch offen sind.
   Abgeschlossen heißt: bis zur letzten Frage beantwortet. Angefangenes und Abgebrochenes zählt nicht; wie viele Antworten richtig waren, spielt keine Rolle (das beste Ergebnis steht dabei).
   Die Seite liest nur, was die Werkzeuge schon im Browser speichern. Nichts geht an einen Server.
   Was es alles gibt: meilensteine/liste.json (gebaut von tools/build_topics.py) und blog/alle.json. Was davon geschafft ist:
     gwDone1 {Kennung: [Tag, richtig, Fragen]}   schreibt quiz/quiz.js am Ende jeder Runde (Quiz-Seite, Themenseiten, Übungsseiten, Fragen zu den Lernzielen) und blog/punkte.js, wenn alle Übungen eines Beitrags fertig sind.
                                                 Tag = Tage seit 1.1.1970. Reist im Fortschritts-Code mit (gateway/progress.js, Werkzeug "ms").
     qgProg1.b   Quiz-Seite vor dem 31.12.2026: Kennungen t- g- r- f- h- wurden dort erst am Ende einer Runde gespeichert, zählen also auch (ohne Datum).
     tsRes1      Einstufungstest          pxProg1.ex  beendete Prüfungssimulationen          tbProg1.rounds  beendete Online-Tests          kuProg1.c[Kurs].q  Abschlussquiz eines Kurses
   Ein Quiz zu einem Thema gilt als abgeschlossen, wenn eine ganze Runde dazu gespielt wurde: Quiz-Seite (t-…), Themenseite (s-thema/…) oder Themenkarte bei den Lernzielen (z-<lernfeld>.<k|e|h>~…).
   Profil und Checkliste (31.12.2026, Wunsch von Kip): Die Seite ist zugleich das Spielerprofil der Person an diesem Browser (Spielername, Roboter, Stufe, Punkte, Plätze, Stärken, Abzeichen, Lernfelder)
   und die Checkliste für das ganze Gateway (Ansicht „Checkliste“: alles mit Haken, dazu die Gruppe „Gateway entdecken“ = Werkzeuge, die schon benutzt wurden; diese Gruppe zählt nicht zu den Meilensteinen).
   Profil-Daten: window.GWRang (me, rank, list, tools), gwRang2 (Punkte auf diesem Gerät), gwRangM (Stand vom Server), window.GWDone.n() (gelöste Fragen). Weiterhin geht von hier nichts an einen Server.
   Stufen: LV (Punkte). Abzeichen: badges(). Werkzeuge der Gruppe „Gateway entdecken“: TOOLS (Kürzel wie NAME in rangliste.js).
   Neues Quiz oder neuer Test: in tools/build_topics.py (Abschnitt meilensteine/) in die Liste aufnehmen und hier in model() eine Gruppe ergänzen. Alle Klassen beginnen mit "ms-". */
(function(){
"use strict";
var D=document, W=window, A=D.getElementById("msApp"); if(!A) return;
var L=null, BLOG=[], CLIPS=[], LZ=null, lzWait=null, view="", open={}, only=false;
function ob(o){ return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }
function get(k){ try{ return ob(JSON.parse(localStorage.getItem(k)||"null")); }catch(e){ return {}; } }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
function cd(s){ return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>"); }
function nf(n){ return Math.round(+n||0).toLocaleString("de-DE"); }
function date(ms){ try{ return new Date(ms).toLocaleDateString("de-DE",{day:"numeric",month:"numeric",year:"numeric"}); }catch(e){ return ""; } }
function json(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }

/* ---------- Was ist geschafft? ---------- */
var DONE={}, OLD={}, TOPIC={};
function read(){
  DONE=get("gwDone1"); OLD=ob(get("qgProg1").b); TOPIC={};
  Object.keys(DONE).forEach(function(k){   /* Themenkarten der Lernziele zählen für das Thema */
    var m=/^z-([a-z0-9-]+)\.([keh])~(\d+)-\d+$/.exec(k); if(!m||m[1]==="ko") return;
    var id="t-"+m[1]+"-"+{k:"c",e:"e",h:"h"}[m[2]]+(+m[3]+1); TOPIC[id]=better(TOPIC[id],mark(k));
  });
}
/* Ergebnis: {ok, n, at (Zeit in ms), pts, txt}; null = noch offen */
function mark(id){ var a=DONE[id]; return Array.isArray(a)&&+a[2]>0?{ok:+a[1]||0,n:+a[2],at:(+a[0]||0)*864e5}:null; }
function better(a,b){ if(!a||!b) return a||b; var x=a.ok/a.n>=b.ok/b.n?a:b; return {ok:x.ok,n:x.n,at:Math.max(a.at,b.at)}; }
function quiz(id){ var r=mark(id); if(!r&&/^[trgfh]-/.test(id)&&+OLD[id]>0) r={pts:+OLD[id]}; return r; }
function topic(lf,code,slug){ return better(better(quiz("t-"+lf+"-"+code),mark("s-thema/"+lf+"/"+slug+"/")),TOPIC["t-"+lf+"-"+code]); }
function result(r){
  var t=r.txt||(r.n?r.ok+" von "+r.n+" richtig":r.pts?"bestes Ergebnis: "+nf(r.pts)+" Punkte":"");
  return t+(r.at?(t?" · ":"")+date(r.at):"");
}

/* ---------- Alle Gruppen: {id, t Titel, hint, subs:[{t, en, items:[{t, en, r, href}]}]} ---------- */
function split(list,key){ var g=[],m={}; list.forEach(function(x){ var k=key(x); if(!m[k]){ m[k]=[]; g.push(k); } m[k].push(x); }); return g.map(function(k){ return [k,m[k]]; }); }
function model(){
  read();
  var G=[], ts=get("tsRes1"), px=get("pxProg1"), tb=get("tbProg1"), ku=ob(get("kuProg1").c);
  var ex=(Array.isArray(px.ex)?px.ex:[]).filter(function(e){ return Array.isArray(e)&&+e[2]>0; }).sort(function(a,b){ return b[0]-a[0]; }), e0=ex[0];
  G.push({id:"test",t:"Tests",hint:"Einstufung und Prüfungstraining",subs:[{t:"",items:[
    {t:"Einstufungstest (100 Fragen)",href:"gateway/#einstufung",r:+ts.ts?{at:+ts.ts,txt:(ts.lvl?"Niveau "+ts.lvl:"Niveau unter A1")+" · "+(+ts.tot||0)+" richtig"}:null},
    {t:"Prüfungssimulation im Prüfungstrainer",href:"gateway/#pruefung",r:e0?{at:+e0[0],txt:(ex.length>1?ex.length+"-mal abgeschlossen · zuletzt ":"")+e0[3]+" von "+e0[2]+" richtig ("+Math.round(e0[3]/e0[2]*100)+" %)"}:null},
    {t:"Online-Test (Seite „Tests“)",href:"gateway/#tests",r:+tb.rounds>0?{txt:(+tb.rounds>1?tb.rounds+"-mal abgeschlossen · ":"")+(+tb.ok||0)+" von "+(+tb.q||0)+" richtig"}:null}
  ]}]});
  G.push({id:"t",t:"Quiz zu den Lernfeldern",hint:"Ein Quiz je Thema im Themenpool",subs:L.t.map(function(x){ var lf=x[0].toLowerCase();
    return {t:x[0]+": "+x[1],items:x[2].map(function(y){ return {t:y[1],en:1,href:"quiz/#t-"+lf+"-"+y[0],r:topic(lf,y[0],y[2])}; })}; })});
  [["a","A1"],["c","C1–C2"]].forEach(function(v){   /* eigene Fragen auf A1 und C1–C2 (gateway/niveau/) */
    var l=L.t.filter(function(x){ return (L.n||[]).indexOf(x[0])>=0; }); if(!l.length) return;
    G.push({id:"n"+v[0],t:"Quiz zu den Lernfeldern auf "+v[1],hint:"Fünf Fragen je Thema",subs:l.map(function(x){ var lf=x[0].toLowerCase();
      return {t:x[0]+": "+x[1],items:x[2].map(function(y){ var id="t-"+lf+"-"+y[0]+v[0]; return {t:y[1],en:1,href:"quiz/#"+id+"-5",r:quiz(id)}; })}; })});
  });
  G.push({id:"g",t:"Grammatik-Quiz",hint:"Ein Quiz je Grammatik-Thema",subs:L.gk.map(function(k){
    return {t:k[0],items:L.g.filter(function(x){ return x[0]>=k[1]&&x[0]<=k[2]; }).map(function(x){ return {t:x[0]+". "+x[1],en:1,href:"quiz/#g-"+x[0],r:quiz("g-"+x[0])}; })}; })});
  [["r","Recherche-Quiz","Ein Quiz je Recherche-Thema"],["f","Quiz zu häufigen Fehlern","Finde den richtigen Satz"],["h","Quiz zur Computergeschichte","Ein Quiz je Thema"],["v","Quiz zu Videospielen","Ein Quiz je Spiel"],["w","Quiz zu Tutorial-Themen","Ein Quiz je Thema"],["x","Quiz zum RFC-Index","Ein Quiz je Thema"],["o","Quiz zu Originaltexten","Ein Quiz je Thema"],["y","Quiz zu Kali Linux","Ein Quiz je Thema"],["i","Quiz zu Linux","Ein Quiz je Thema"]].forEach(function(k){
    G.push({id:k[0],t:k[1],hint:k[2],subs:split(L[k[0]]||[],function(x){ return x[2]; }).map(function(c){
      return {t:c[0],items:c[1].map(function(x){ return {t:x[1],en:k[0]!=="f",href:"quiz/#"+k[0]+"-t"+x[0],r:quiz(k[0]+"-t"+x[0])}; })}; })});
  });
  G.push({id:"k",t:"Kurse: Abschlussquiz",hint:"Das Quiz am Ende jedes Kurses",subs:[{t:"",items:L.k.map(function(x){ var q=ob(ku[x[0]]).q;
    return {t:(x[2]?x[2]+": ":"")+x[1],href:"kurse/#"+x[0],r:Array.isArray(q)&&+q[1]>0?{ok:+q[0]||0,n:+q[1]}:null}; })}]});
  if(CLIPS.length) G.push({id:"c",t:"Clipkurse",hint:"Alle Lektionen eines Kurses geschafft",subs:[{t:"",items:CLIPS.map(function(x){
    return {t:x.title,en:1,href:"clipkurse/"+x.slug+"/",r:mark("c-"+x.slug)}; })}]});
  if(BLOG.length) G.push({id:"b",t:"Blog: Übungen zu den Beiträgen",hint:"Alle Übungen eines Beitrags bis zum Ende",subs:[{t:"",items:BLOG.map(function(x){
    return {t:x.title,en:x.lang!=="de",href:"blog/"+x.slug+"/",r:mark("b-"+x.slug)}; })}]});
  G.push({id:"z",t:"Fragen zu den Lernzielen",hint:"Runden mit je 10 Fragen zu einer Lernziel-Karte",lz:1,subs:L.z.map(function(g){ var it=[];
    g[2].forEach(function(d){ for(var i=0;i<d[2].length;i++) for(var r=0,R=+d[2].charAt(i);r<R;r++) it.push({d:d[0],dt:d[1],i:i,k:R>1?"Fragen "+(r*10+1)+"–"+(r*10+10):"",href:"lernziele/fragen/#"+d[0]+"~"+i,r:mark("z-"+d[0]+"~"+i+"-"+r)}); });
    return {t:g[1],items:it}; })});
  if(L.u.length) G.push({id:"u",t:"Kurzquiz auf den Übungsseiten",hint:"Beispielfragen zu den Trainern",subs:[{t:"",items:L.u.map(function(x){ return {t:x[1],href:x[0].split("~")[0],r:mark("s-"+x[0])}; })}]});
  var tp=W.GWRang&&W.GWRang.tools?W.GWRang.tools():{};
  G.unshift({id:"w",x:1,t:"Gateway entdecken",hint:"Jedes Werkzeug einmal ausprobieren und dort Punkte sammeln",subs:[{t:"",items:TOOLS.map(function(x){
    return {t:x[1],href:x[2],r:tp[x[0]]>0?{txt:x[0]==="ts"?"gemacht":nf(tp[x[0]])+" Punkte gesammelt"}:null}; })}]});
  G.forEach(function(g){ g.n=0; g.ok=0; g.subs.forEach(function(s){ s.n=s.items.length; s.ok=s.items.filter(function(i){ return i.r; }).length; g.n+=s.n; g.ok+=s.ok; }); });
  return G;
}
/* Werkzeuge mit Punkten: Kürzel wie in rangliste.js (NAME), Name, Adresse. Alphabetisch. */
var TOOLS=[["ws","Arbeitsblätter","gateway/#arbeitsblatt"],["bl","Blog","blog/"],["ck","Clipkurse","clipkurse/"],["dl","Dialogtrainer","gateway/#dialoge"],["ts","Einstufungstest","gateway/#einstufung"],["em","E-Mail-Trainer","gateway/#email"],["et","Englischtexte","gateway/#pruefung"],["fp","Fallprüfung","gateway/#pruefung?tab=fall"],["hq","Geschichtsquiz","gateway/#computergeschichte"],["gr","Grammatik","gateway/#grammar"],
  ["fh","Häufige Fehler","gateway/#fehler"],["ho","Hörtrainer","gateway/#hoertrainer"],["ka","IT-Karten","tech-term-cards/"],["jk","Jackpot-Automat","automat/"],["ki","Kino","gateway/#edutainment"],["ko","Kollokationen","gateway/#notes"],["lr","Lesetrainer","gateway/#lesetrainer"],["ku","Kurse","kurse/"],["gx","Lückentext","gateway/#lexicon"],["mp","Mündliche Prüfung","gateway/#pruefung?tab=muendlich"],["pq","Partikelverben","gateway/#phrasal"],["pl","Praxislabor","gateway/#praxislabor"],["pg","Prompts","gateway/#prompt-generator"],["ak","Aktivitäten","gateway/#heute"],
  ["px","Prüfungstrainer","gateway/#pruefung"],["qg","Quizze","quiz/"],["qs","Quizshows","gateway/#quizzone"],["rq","Recherche-Quiz","gateway/#recherche"],["rm","Redemittel","gateway/#phrasen"],["sq","Satz-Check","gateway/#fehler"],["sc","Satzbau","gateway/#satzbau"],["st","Schreibtrainer","gateway/#schreibtrainer"],
  ["sh","Spielhalle","tech-arcade/"],["tm","Terminal","gateway/#terminal"],["tb","Tests","gateway/#tests"],["tt","Tipptrainer","gateway/#tipptrainer"],["lq","Verbindungswörter","gateway/#linking"],["vq","Vokabelquiz","gateway/#lexicon"],["wl","Wortlisten","gateway/#wortlisten"],["zt","Zeitentafel","gateway/#zeitentafel"],["tn","Zeitformen","gateway/#tensetrainer"]];
/* Stufen nach Punkten. Dieselbe Tabelle steht in index.html (SPEICHERLEISTE, Startseite): immer beide ändern. */
var LV=[[0,"Bit"],[100,"Byte"],[300,"Kilobyte"],[700,"Megabyte"],[1500,"Gigabyte"],[3000,"Terabyte"],[6000,"Petabyte"],[12000,"Exabyte"],[25000,"Zettabyte"],[50000,"Yottabyte"]];
function level(p){ var i=0; while(i<LV.length-1&&p>=LV[i+1][0]) i++; return {i:i+1,t:LV[i][1],next:LV[i+1]||null,from:LV[i][0]}; }
function grp(G,id){ for(var i=0;i<G.length;i++) if(G[i].id===id) return G[i]; return {n:0,ok:0,subs:[]}; }
/* Abzeichen: [Name, wofür, geschafft] */
function badges(G,S){
  var t=grp(G,"t"), lf=t.subs.filter(function(s){ return s.n&&s.ok===s.n; }).length, te=grp(G,"test").subs[0], ti=te?te.items:[];
  return [["Erster Meilenstein","1 Quiz oder Test abgeschlossen",S.ok>=1],["10 Meilensteine","10 Quiz oder Tests abgeschlossen",S.ok>=10],["50 Meilensteine","50 Quiz oder Tests abgeschlossen",S.ok>=50],["100 Meilensteine","100 Quiz oder Tests abgeschlossen",S.ok>=100],
    ["100 Fragen","100 Fragen gelöst",S.solved>=100],["500 Fragen","500 Fragen gelöst",S.solved>=500],["1.000 Fragen","1.000 Fragen gelöst",S.solved>=1000],
    ["Eingestuft","Einstufungstest gemacht",!!(ti[0]&&ti[0].r)],["Prüfungsreif","Eine Prüfungssimulation abgeschlossen",!!(ti[1]&&ti[1].r)],["Lernfeld komplett","Alle Quiz eines Lernfelds abgeschlossen",lf>0],
    ["Kurs geschafft","Abschlussquiz eines Kurses gemacht",grp(G,"k").ok>0],["Blog-Profi","Alle Übungen eines Blogbeitrags gemacht",grp(G,"b").ok>0],["Entdecker","10 Werkzeuge ausprobiert",grp(G,"w").ok>=10],["Auf dem Treppchen","Diese Woche unter den ersten drei",S.rw>0&&S.rw<=3]];
}

/* Name einer Lernziel-Karte: erst nach dem Laden von lernziele/lernziele.json bekannt, bis dahin "Karte 3" */
function lzName(it){
  var t=it.dt+" · Karte "+(it.i+1), en=0;
  if(LZ){ var c=LZ[it.d]&&LZ[it.d][it.i]; if(c){ c=typeof c==="string"?c:c[0]; en=!/^Ich /.test(c); t=/^Ich /.test(c)?c:/^know /.test(c)?"I "+c:"I can "+c; } }
  return {t:t+(it.k?" ("+it.k+")":""),en:en};
}
function needLZ(){
  if(LZ||lzWait) return; lzWait=json("lernziele/lernziele.json").then(function(d){ LZ={}; d.groups.forEach(function(g){ g.d.forEach(function(x){ LZ[x.id]=x.cards; }); }); paint(); },function(){ LZ={}; });
}

/* ---------- Anzeige ---------- */
function row(g,it,done,sub){
  var n=g.lz?lzName(it):it, lab=(done?"":'<span class="ms-go">'+(g.id==="w"||g.id==="test"||g.id==="k"||g.id==="b"||g.id==="u"?"Öffnen":"Starten")+'</span>');
  return '<li class="'+(done?"ok":"")+'"><a href="'+esc(it.href)+'"><i aria-hidden="true">'+(done?"✓":"")+'</i><span><b'+(n.en?' lang="en"':'')+'>'+cd(n.t)+'</b>'+
    (done?'<small>'+esc(result(it.r))+(sub?" · "+esc(sub):"")+'</small>':"")+'</span>'+lab+'</a></li>';
}
function meter(ok,n){ return '<span class="ms-m" aria-hidden="true"><i style="width:'+(n?Math.max(ok?2:0,ok/n*100):0).toFixed(1)+'%"></i></span>'; }
function who(G){
  var R=W.GWRang, me=R&&R.me&&R.me(), ok=0, n=0, last=0, l=get("gwRang2"), M=get("gwRangM"), ts=get("tsRes1"), w=grp(G,"w"), t=grp(G,"t");
  G.forEach(function(g){ if(g.x) return; ok+=g.ok; n+=g.n; g.subs.forEach(function(s){ s.items.forEach(function(i){ if(i.r&&i.r.at>last) last=i.r.at; }); }); });
  var pts=Math.max(me?(R.mine?R.mine().sum:+M.sum||0):0,+l.c||0), lv=level(pts), S={ok:ok,n:n,solved:W.GWDone?W.GWDone.n():0,rw:me?R.rank(R.list("week")):0,ra:me?R.rank(R.list("all")):0};
  var h='<div class="ms-who">'+(me?R.robot(me.n):'<span class="ms-anon" aria-hidden="true">?</span>')+'<div><small>'+(me?"Spielerprofil":"Dein Profil")+'</small><b>'+(me?esc(me.n):"Noch ohne Spielernamen")+'</b>'+
    '<p class="ms-chips"><span class="ms-lv">Stufe '+lv.i+' · '+lv.t+'</span>'+(S.rw?'<span>Platz '+S.rw+' diese Woche</span>':"")+(S.ra?'<span>Platz '+S.ra+' gesamt</span>':"")+(+ts.ts&&ts.lvl?'<span>Englisch-Niveau '+esc(ts.lvl)+'</span>':"")+'</p></div></div>'+
    '<div class="ms-st"><div><b>'+nf(pts)+'</b><span>Punkte</span></div><div><b>'+nf(S.solved)+'</b><span>Fragen gelöst</span></div><div><b>'+nf(ok)+'</b><span>Meilensteine</span></div><div><b>'+w.ok+' / '+w.n+'</b><span>Werkzeuge</span></div></div>'+
    '<div class="ms-next"><span>'+(lv.next?'Noch '+nf(lv.next[0]-pts)+' Punkte bis Stufe '+(lv.i+1)+' ('+lv.next[1]+')':'Höchste Stufe erreicht')+'</span><span class="ms-m ms-x" aria-hidden="true"><i style="width:'+(lv.next?Math.max(pts>lv.from?2:0,(pts-lv.from)/(lv.next[0]-lv.from)*100):100).toFixed(1)+'%"></i></span></div>';
  if(R&&!me) h+='<p class="ms-join">Such dir einen Spielernamen aus, dann bekommt dein Profil einen Roboter und einen Platz in der Rangliste. <button type="button" class="btn" id="msJoin">Spielernamen wählen</button></p>';
  else if(R) h+='<p class="ms-join"><button type="button" class="btn" id="msJoin">Rangliste öffnen</button>'+(last?'<span>Letzter Meilenstein: '+date(last)+'</span>':"")+'</p>';
  h='<section class="ms-top">'+h+'</section>';
  /* Stärken: die Werkzeuge mit den meisten Punkten auf diesem Gerät */
  var tp=R&&R.tools?R.tools():{}, st=TOOLS.filter(function(x){ return x[0]!=="ts"&&tp[x[0]]>0; }).sort(function(a,b){ return tp[b[0]]-tp[a[0]]; }).slice(0,5), B=badges(G,S), got=B.filter(function(b){ return b[2]; }).length;
  h+='<div class="ms-cols"><section class="ms-card"><h3>Deine Stärken</h3>'+(st.length?'<ul class="ms-str">'+st.map(function(x){ return '<li><a href="'+esc(x[2])+'">'+esc(x[1])+'</a><em>'+nf(tp[x[0]])+'</em>'+meter(tp[x[0]],tp[st[0][0]])+'</li>'; }).join("")+'</ul>':'<p class="ms-mut">Hier stehen bald die Werkzeuge, in denen du die meisten Punkte gesammelt hast.</p>')+'</section>'+
    '<section class="ms-card"><h3>Abzeichen <small>'+got+' von '+B.length+'</small></h3><ul class="ms-bd">'+B.map(function(b){ return '<li class="'+(b[2]?"ok":"")+'" title="'+esc(b[1])+'"><i aria-hidden="true">'+(b[2]?"★":"☆")+'</i><span><b>'+esc(b[0])+'</b><small>'+esc(b[1])+'</small></span></li>'; }).join("")+'</ul></section></div>';
  /* Lernfelder: ein Feld je Lernfeld, führt in die Checkliste */
  h+='<section class="ms-card"><h3>Deine Lernfelder <small>'+nf(t.ok)+' von '+nf(t.n)+' Themen</small></h3><div class="ms-lf">'+t.subs.map(function(s,i){ var c=s.t.split(": ")[0];
    return '<button type="button" data-lf="'+i+'" class="'+(s.ok===s.n?"ok":"")+'" title="'+esc(s.t)+'"><b>'+esc(c)+'</b><small>'+s.ok+' / '+s.n+'</small>'+meter(s.ok,s.n)+'</button>'; }).join("")+'</div></section>';
  return {h:h,ok:ok,n:n};
}
function doneHtml(G){
  var h="";
  G.forEach(function(g){
    if(!g.ok||g.x) return; if(g.lz) needLZ();
    h+='<section class="ms-g"><h3>'+esc(g.t)+' <small>'+nf(g.ok)+' von '+nf(g.n)+'</small></h3>'+meter(g.ok,g.n)+'<ul class="ms-l">';
    g.subs.forEach(function(s){ s.items.forEach(function(it){ if(it.r) h+=row(g,it,true,s.t); }); });
    h+='</ul></section>';
  });
  return h||'<p class="ms-none">Noch ist hier nichts eingetragen. Spiel ein Quiz oder mach einen Test bis zur letzten Frage, dann steht es hier. Unter „Noch offen“ findest du alles, was es gibt.</p>';
}
var CUT=60;   /* so viele offene Einträge zeigt eine Liste zuerst */
function listHtml(g,s,key){
  var it=only?s.items.filter(function(i){ return !i.r; }):s.items, all=open[key+"+"], h='<ul class="ms-l">'+it.slice(0,all?it.length:CUT).map(function(i){ return row(g,i,!!i.r); }).join("")+'</ul>';
  if(!all&&it.length>CUT) h+='<p><button type="button" class="btn" data-more="'+esc(key)+'">Alle '+nf(it.length)+' zeigen</button></p>';
  return h;
}
function tally(x){ return x.ok===x.n?"✓ alles erledigt":nf(x.ok)+" von "+nf(x.n); }
function todoHtml(G){
  var h="";
  G.forEach(function(g){
    var left=g.n-g.ok; if(!left&&only) return;
    h+='<details class="ms-d" data-key="'+g.id+'"'+(open[g.id]?" open":"")+'><summary><b>'+esc(g.t)+'</b><small>'+esc(g.hint)+'</small><em>'+tally(g)+'</em>'+meter(g.ok,g.n)+'</summary><div class="ms-in">';
    if(open[g.id]){
      if(g.lz) needLZ();
      if(g.subs.length===1) h+=listHtml(g,g.subs[0],g.id+"/0");
      else g.subs.forEach(function(s,i){ var k=g.id+"/"+i, l=s.n-s.ok; if(!l&&only) return;
        h+='<details class="ms-d ms-s" data-key="'+k+'"'+(open[k]?" open":"")+'><summary><b>'+esc(s.t)+'</b><em>'+tally(s)+'</em>'+meter(s.ok,s.n)+'</summary><div class="ms-in">'+(open[k]?listHtml(g,s,k):"")+'</div></details>'; });
    }
    h+='</div></details>';
  });
  return h||'<p class="ms-none">Alles abgeschlossen. Glückwunsch!</p>';
}
function paint(){
  if(!L) return;
  var G=model(), T=who(G), y=W.pageYOffset, ae=D.activeElement, fk=ae&&A.contains(ae)?ae.id==="msOnly"?"msOnly":(ae.closest("details")||ae).getAttribute("data-key")||ae.getAttribute("data-v"):"";
  if(!view) view="todo";
  A.innerHTML=T.h+'<div class="ms-tabs" role="group" aria-label="Ansicht"><button type="button" data-v="todo" aria-pressed="'+(view==="todo")+'">Checkliste <small>'+nf(T.ok)+' / '+nf(T.n)+'</small></button><button type="button" data-v="done" aria-pressed="'+(view==="done")+'">Abgeschlossen <small>'+nf(T.ok)+'</small></button></div>'+
    '<div class="ms-body">'+(view==="done"?doneHtml(G):'<p class="hint">Deine Checkliste für das ganze Gateway: Tippe eine Gruppe an. Ein Haken heißt erledigt, jeder Eintrag führt direkt dorthin.</p><p class="ms-only"><label><input type="checkbox" id="msOnly"'+(only?" checked":"")+'> Nur Offenes zeigen</label> <a class="btn" href="quiz/#zufall" title="Ein zufälliges Thema, nur mit Fragen, die du noch nicht gelöst hast"><span aria-hidden="true">🎲</span> Zufallsquiz aus dem, was noch offen ist</a></p>'+todoHtml(G))+'</div>';
  if(fk==="msOnly"){ var c=D.getElementById("msOnly"); if(c) c.focus({preventScroll:true}); } else if(fk){ var f=A.querySelector('[data-v="'+fk+'"]')||A.querySelector('details[data-key="'+fk+'"]>summary'); if(f) f.focus({preventScroll:true}); }
  W.scrollTo(0,y);
}
A.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(b&&b.id==="msJoin"){ if(W.GWRang) W.GWRang.open(); return; }
  if(b&&b.dataset.v){ view=b.dataset.v; paint(); return; }
  if(b&&b.dataset.lf){ view="todo"; only=false; open.t=true; open["t/"+b.dataset.lf]=true; paint(); var d=A.querySelector('details[data-key="t/'+b.dataset.lf+'"]'); if(d){ d.scrollIntoView({block:"start"}); d.querySelector("summary").focus({preventScroll:true}); } return; }
  if(b&&b.dataset.more){ open[b.dataset.more+"+"]=1; paint(); return; }
  var s=e.target.closest("summary"); if(s){ e.preventDefault(); var k=s.parentNode.getAttribute("data-key"); open[k]=!open[k]; paint(); }
});
A.addEventListener("change",function(e){ if(e.target.id==="msOnly"){ only=e.target.checked; paint(); } });
W.addEventListener("gwrang",paint); W.addEventListener("gwdone",paint);
W.addEventListener("storage",function(e){ if(!e.key||/^(gwDone1|qgProg1|tsRes1|pxProg1|tbProg1|kuProg1|gwRang1|gwRang2|gwRangM|gwSolved1)$/.test(e.key)) paint(); });
W.addEventListener("pageshow",function(e){ if(e.persisted) paint(); });
Promise.all([json("meilensteine/liste.json"),json("blog/alle.json").catch(function(){ return []; }),json("clipkurse/alle.json").catch(function(){ return []; })]).then(function(a){
  L=a[0]; BLOG=(Array.isArray(a[1])?a[1]:[]).filter(function(x){ return x&&x.slug&&x.status==="published"; }); CLIPS=(Array.isArray(a[2])?a[2]:[]).filter(function(x){ return x&&x.slug&&x.status==="published"; }); paint();
}).catch(function(){ A.innerHTML='<p>Die Liste konnte nicht geladen werden. Prüfe deine Verbindung und lade die Seite neu.</p>'; });
})();
