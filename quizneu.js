/* Quiz-Generator auf jeder Seite (2.1.2027, Kips Wunsch: „make all quizzes have such a random generator and manual generation tool for their corresponding content“).
   Geöffnet vom Knopf „Quiz erstellen“ in der Zeile „Fragen zu dieser Seite“ (seitenpunkte.js) und neben den Quiz der Werkzeuge (gateway/quizbox.js, bar). Kein Server, keine KI:
   Die Fragen entstehen im Browser aus geprüftem Material. Zwei Wege: „Zufallsquiz erstellen“ (Thema, Fragenart und Fragen gewürfelt) und „Selbst zusammenstellen“ (Bereich, Thema, Fragenart, Anzahl).
   Nach jedem Quiz steht „Nächstes Quiz erstellen“ bereit, man kann also endlos weitermachen.
   Aufruf:  GWQuizNeu.open({sl:[Stücke wie in punkte/seiten.json]})      Inhalte einer Seite; "*" = das ganze Gateway
            GWQuizNeu.open({own:Funktion})                             eigene Fragen eines Werkzeugs; die Funktion liefert dieselben Angaben wie für GWBox.open
            GWQuizNeu.start(Code)                                       Quiz aus einem Link (?neu=Code)
   Code: <Thema>~<Fragenart>~<Anzahl>~<vier Zeichen>, z. B. t-LF3-c4~d~10~k3f9. Derselbe Code ergibt überall dieselben Fragen.
   Fragenarten: d Begriff zur Erklärung · e Erklärung zum Begriff · s Lückensatz · u Übersetzung (gateway/dialogthemen, lexsent)   ·   a Frage zur Antwort · x Frage zur Erklärung (Fragensammlungen)
                w falscher Satz gesucht · r richtiger Satz gesucht (Grammatik, Häufige Fehler)   ·   m vorhandene Fragen neu gemischt   ·   g gemischt (alles Neue, m nur zum Auffüllen)
   Punkte wie beim Quiz (qgProg1), jede Frage nur einmal: Kennung "gq|Art|…", bei m die Kennung der vorhandenen Frage.
   Speicher: gwQuizMine [{c:Code, t:Titel, d:Tag}] (zählt auf der Startseite mit bei „Quizze mit Punkten“), gwQuizSet1 (letzte Wahl). Klassen beginnen mit "gqn". */
(function(){
"use strict";
if(window.GWQuizNeu) return;
var D=document, W=window, BASE=(D.currentScript&&D.currentScript.src||"").replace(/quizneu\.js.*$/,""), KEY="gwQuizMine", SET="gwQuizSet1", MAX=500, NS=[5,10,15,20];
var NAME={t:"Lernfelder",g:"Grammatik",r:"Recherche",h:"Computergeschichte",f:"Häufige Fehler",v:"Videospiele",w:"Tutorials",x:"RFC-Index",o:"Originaltexte",y:"Kali Linux",i:"Linux",l:"Wortlisten"};
var FILE={r:"research",h:"history",f:"spot",v:"gaming",w:"tutorial",x:"rfc",o:"original",y:"kali",i:"linux"};
var ART={g:"Gemischt (neue Fragen)",d:"Erklärung → Begriff",e:"Begriff → Erklärung",s:"Lückensätze",u:"Deutsch → Englisch",a:"Antwort → passende Frage",x:"Erklärung → passende Frage",w:"Falschen Satz finden",r:"Richtigen Satz finden",m:"Vorhandene Fragen neu gemischt"};
var ARTEN={t:["d","e","s","u","a"],g:["w","r"],f:["w"],l:[]}, BANK=["a","x"];
function arten(b){ return ARTEN[b]||BANK; }
var cache={}, dlg=null, cur=null;
function get(u){ return cache[u]||(cache[u]=fetch(BASE+u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }).catch(function(e){ delete cache[u]; throw e; })); }
function soft(u){ return get(u).catch(function(){ return null; }); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function nf(n){ return Number(n).toLocaleString("de-DE"); }
function rng(s){ var h=2166136261, i; s=String(s); for(i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return function(){ h+=0x6D2B79F5; var t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function mix(a,r){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor((r||Math.random)()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function seed(){ var s="", c="abcdefghijklmnopqrstuvwxyz0123456789", i; for(i=0;i<4;i++) s+=c.charAt(Math.floor(Math.random()*36)); return s; }
function day(){ var t=new Date(); return t.getFullYear()+"-"+("0"+(t.getMonth()+1)).slice(-2)+"-"+("0"+t.getDate()).slice(-2); }
function mine(){ try{ var a=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(a)?a.filter(function(x){ return x&&x.c; }):[]; }catch(e){ return []; } }
function keep(c,t){ var a=mine(); if(a.some(function(x){ return x.c===c; })) return; a.unshift({c:c,t:t,d:day()}); try{ localStorage.setItem(KEY,JSON.stringify(a.slice(0,MAX))); W.dispatchEvent(new Event("gwquizneu")); }catch(e){} }
function open4(q){ var d=W.GWDone; return !d||!d.has(q.k?d.id(q.k,""):d.id(q.q,q.o[0])); }

/* ---------- Themen: Stücke -> [{s:"t:LF3:c4", b:"t", g:Gruppe, t:Titel}] ---------- */
function topics(sl,only){
  var all=sl.indexOf("*")>-1, jobs=[], had={};
  if(all) sl=Object.keys(NAME).filter(function(b){ return !only||b===only; }).map(function(b){ return b+":*"; });
  sl.forEach(function(s){ var b=s.charAt(0); if(only&&b!==only) return;
    if(b==="t") jobs.push(get("gateway/qindex.json").then(function(Q){ var i=s.lastIndexOf(":"), lf=s.slice(2,i), k=s.slice(i+1); if(s==="t:*"){ lf="*"; k="*"; }
      var o=[]; Q.lfs.forEach(function(l){ if(lf!=="*"&&l.id!==lf) return; l.topics.forEach(function(t){ var c=t.s.charAt(0)+t.n; if(k==="*"||k.replace(/[ac]$/,"")===c) o.push({s:"t:"+l.id+":"+c,b:"t",g:l.id+" · "+l.name,t:t.t}); }); }); return o; }));
    else if(b==="g") jobs.push(get("blog/gen/index.json").then(function(G){ return G.g.filter(function(x){ return s==="g:*"||s==="g:"+x[0]; }).map(function(x){ return {s:"g:"+x[0],b:"g",g:"Niveau "+x[2],t:"Unit "+x[0]+": "+x[1]}; }); }));
    else if(b==="l") jobs.push(Promise.all([get("gateway/wortlisten-quiz.json"),get("gateway/qindex.json")]).then(function(a){ var n={}; a[1].lfs.forEach(function(l){ n[l.id]=l.name; }); return Object.keys(a[0].s).filter(function(k){ return s==="l:*"||s==="l:"+k; }).map(function(k){ return {s:"l:"+k,b:"l",g:/^LF\d/.test(k)?"Lernfelder":"Module",t:k+(n[k]?": "+n[k]:"")}; }); }));
    else if(FILE[b]) jobs.push(get("gateway/"+FILE[b]+"-quiz.json").then(function(M){ return M.t.map(function(t,i){ return {s:b+":"+i,b:b,g:t.c,t:t.t}; }).filter(function(x){ return s===b+":*"||s===x.s; }); }));
  });
  return Promise.all(jobs).then(function(a){ var o=[]; a.forEach(function(l){ l.forEach(function(x){ if(!had[x.s]){ had[x.s]=1; o.push(x); } }); }); return o; });
}
function areas(sl){ var o=[]; if(sl.indexOf("*")>-1) return Object.keys(NAME); sl.forEach(function(s){ var b=s.charAt(0); if(NAME[b]&&o.indexOf(b)<0) o.push(b); }); return o; }

/* ---------- Fragen bauen. Jede Funktion liefert eine Liste [{q, o:[richtig, falsch, falsch, falsch], k, e, de, h}] ---------- */
var NOSHUF=/\b(of the above|of these answers|of the options)\b|^(both|neither) [A-D]\b/i;
var WEG=/^(what|which|when|where|does|does|this|that|with|from|have|been|about|their|they|into|most|best|should|would|could|there|these|those|used|uses|using|many|much|main|first|kind|type|mean|means|describe[sd]?|called|following)$/;
function bag(s){ var o={}; String(s).toLowerCase().split(/[^a-z0-9äöüß]+/).forEach(function(w){ if((w.length>3||/\d/.test(w))&&!WEG.test(w)) o[w.replace(/(es|s|ed|ing)$/,"")]=1; }); return o; }
function same(a,b){ var n=0, k; for(k in a) if(b[k]) n++; return n; }
function quer(a,b){ return same(a,b)>(Object.keys(a).length<3?0:1); }   /* Antwort a kommt in der Frage b vor (kurze Antworten: schon ein Wort reicht) */
/* Frage zur Antwort (a) oder zur deutschen Erklärung (x): andere Fragen desselben Themas, die weder in der Frage noch in der Antwort viel gemeinsam haben, damit nur eine passt */
function umkehr(L,art,pre,r){
  var P=L.filter(function(x){ return /\?$/.test(x.q)&&x.q.length<=120&&!/\n|_{3}|`/.test(x.q)&&!/^(which sentence|which of|what is correct)/i.test(x.q); }), out=[];
  P.forEach(function(x){ x.A=x.A||bag(x.o[0]); x.B=x.B||bag(x.q); x.C=x.C||bag(x.e||""); });
  P.forEach(function(x){
    if(art==="a"?x.o[0].length<12||x.o[0].length>110:!x.de||String(x.e).length<25||String(x.e).length>200) return;
    var d=[]; mix(P,r).some(function(y){ if(y===x||y.q===x.q||y.o[0]===x.o[0]||same(x.A,y.A)||same(x.B,y.B)>1||quer(x.A,y.B)||quer(y.A,x.B)||same(x.C,y.C)>2||d.some(function(z){ return z.q===y.q; })) return false; d.push(y); return d.length===3; });
    if(d.length<3) return;
    out.push({h:1,k:"gq|"+art+"|"+pre+"|"+x.q,q:art==="a"?"Which question has this answer?<br>“"+esc(x.o[0])+"”":'Which question does this explanation answer?<br><span lang="de">„'+esc(x.e)+"“</span>",o:[x.q].concat(d.map(function(y){ return y.q; })).map(esc),e:"“"+esc(x.q)+"” → "+esc(x.o[0]),de:false});
  });
  return out;
}
/* Drei richtige Sätze und ein falscher aus derselben Unit */
function falsch(L,pre,r){
  var P=L.filter(function(x){ return x.spot; }); if(P.length<4) return [];
  return P.map(function(x,i){ var bad=x.o[1+Math.floor(r()*3)], d=mix(P.filter(function(y){ return y!==x&&y.o[0]!==bad&&y.o.indexOf(bad)<0; }),r).slice(0,3); if(d.length<3) return null;
    return {h:1,k:"gq|w|"+pre+"|"+x.o[0],q:"One of these sentences is <b>wrong</b>. Which one?",o:[bad].concat(d.map(function(y){ return y.o[0]; })).map(esc),e:"Correct: "+esc(x.o[0])+(x.e?'<br><span lang="de">'+esc(x.e)+"</span>":"")}; }).filter(Boolean);
}
/* „Which word fits? We found …“: nur der Satz selbst */
function satzNur(q){ var m=/^(Which|Choose|What|Complete|Fill|Find)\b[^_?:.]*[?:.]\s+(?=.*_{3})/.exec(q); return m?q.slice(m[0].length):q; }
function fill(q,o){ var a=String(o).split(" / "), i=0, s=String(q).replace(/_{3,}/g,function(){ return a[Math.min(i++,a.length-1)]; }); return s.charAt(0).toUpperCase()+s.slice(1); }
function richtig(L,pre){
  return L.filter(function(x){ var n=(x.q.match(/_{3,}/g)||[]).length; return !x.spot&&n&&!x.o.some(function(o){ var m=o.split(" / ").length; return m!==n||/^[–—-]|[–—-]$|\(|\bno (article|word|preposition)\b|nothing|^x$|ø/i.test(o); }); })
    .map(function(x){ return {k:"gq|r|"+pre+"|"+x.q,q:"Which sentence is correct?",o:x.o.map(function(o){ return fill(satzNur(x.q),o); }),e:""}; }).filter(function(x){ return new Set(x.o).size===4; });
}
/* Begriffe eines Lernfeld-Themas */
function begriffe(W0,T,S,art,r){
  var out=[], LC=function(s){ return String(s).toLowerCase(); };
  T.w.forEach(function(i){ var w=W0[i], en=w[0], own={}; T.w.forEach(function(j){ own[j]=1; });
    var ok=function(j){ return W0[j]&&!own[j]&&LC(W0[j][0])!==LC(en)&&LC(W0[j][1])!==LC(w[1])&&LC(W0[j][0]).indexOf(LC(en))<0&&LC(en).indexOf(LC(W0[j][0]))<0; };
    var near=mix((w[4]||[]).filter(ok),r), far=[], n=0; while(near.length+far.length<3&&n++<300){ var j=Math.floor(r()*W0.length); if(ok(j)&&near.indexOf(j)<0&&far.indexOf(j)<0&&!same(bag(W0[j][2]),bag(w[2]))) far.push(j); }
    var d=near.concat(far).slice(0,3).map(function(j){ return W0[j]; }); if(d.length<3) return;
    var x=null, ex="<b>"+esc(en)+"</b> = "+'<span lang="de">'+esc(w[1])+"</span><br>"+esc(w[2]);
    if(art==="d") x={q:"Which term fits this explanation?<br>“"+esc(w[2])+"”",o:[en].concat(d.map(function(y){ return y[0]; }))};
    else if(art==="e") x={q:"What is the correct explanation of “"+esc(en)+"”?",o:[w[2]].concat(d.map(function(y){ return y[2]; }))};
    else if(art==="u") x={q:'What is the English term for <span lang="de">„'+esc(w[1])+"“</span>?",o:[en].concat(d.map(function(y){ return y[0]; }))};
    else if(art==="s"){ var s=S&&S.s&&S.s[LC(en)]; if(!s||s.indexOf("{}")<0) return; x={q:esc(s).replace(/\{\}/g,"______")+'<br><small lang="de">('+esc(w[1])+")</small>",o:[en].concat(d.map(function(y){ return y[0]; }))}; ex=esc(s).replace(/\{\}/g,"<b>"+esc(en)+"</b>")+"<br>"+ex; }
    if(!x) return; x.o=x.o.map(esc); x.h=1; x.k="gq|"+art+"|"+LC(en)+"|"+LC(w[1]); x.e=ex; if(new Set(x.o).size===4) out.push(x); });
  return out;
}
/* vorhandene Fragen eines Stücks: {title, kick, L, pk} */
function alte(s){
  var b=s.charAt(0), k=s.slice(2), i=k.lastIndexOf(":");
  if(b==="t"){ var lf=k.slice(0,i), c=k.slice(i+1); return get("gateway/q-"+lf+".json").then(function(Q){ var t=Q.topics.filter(function(y){ return y.s.charAt(0)+y.n===c; })[0]; if(!t) throw new Error(s);
    return {title:t.t,kick:lf,L:t.q.filter(function(q){ return q.o&&q.o.length===4&&!q.o.some(function(o){ return NOSHUF.test(o); }); }).map(function(q){ return {q:q.q,o:[q.o[q.a]].concat(q.o.filter(function(_,j){ return j!==q.a; })),e:q.e||""}; })}; }); }
  if(b==="g") return Promise.all([get("gateway/grammar-ws.json"),get("blog/gen/index.json")]).then(function(a){ var it=a[0].u[k], x=a[1].g.filter(function(g){ return String(g[0])===k; })[0]; if(!it) throw new Error(s);
    return {title:x?x[1]:"Grammatik",kick:"Grammatik · Unit "+k,L:it.map(function(y){ var spot=typeof y[0]==="number", gap=!spot&&y[0].indexOf("___")>=0; return {spot:spot,q:spot?"Which sentence is correct?":y[0],o:y.slice(1,5),e:gap?fill(y[0],y[1]):"",sent:gap}; })}; });
  if(b==="l") return get("gateway/wortlisten-quiz.json").then(function(M){ if(!M.s[k]) throw new Error(s); return {title:"Wortlisten: "+k,kick:"Wortlisten · B2–C1",pk:"wlProg1",L:M.s[k].map(function(j){ var q=M.q[j]; return {h:1,k:"wk|"+q[1].toLowerCase(),q:esc(q[0]),o:q.slice(1,5).map(esc),e:"<b>"+esc(q[1])+'</b> = <span lang="de">'+esc(q[5])+"</span>"}; })}; });
  return get("gateway/"+FILE[b]+"-quiz.json").then(function(M){ var t=M.t[+k], f=b==="f"; if(!t) throw new Error(s);
    return {title:t.t,kick:NAME[b]+" · "+t.c,L:M.q.filter(function(q){ return q[0]===+k; }).map(function(q){ return {spot:f,q:f?"Which sentence is correct?":q[1],o:f?q.slice(1,5):q.slice(2,6),e:q[f?5:6]||"",de:true}; })}; });
}
/* Code -> Quiz. Alles hängt nur am Code, nie am Lernstand: Ein Link zeigt allen dieselben Fragen. */
function parse(c){ var m=/^([tgrhfvwxoyli])-([A-Za-z0-9-]{1,14})~([gdesuaxwrm])~(\d{1,2})~([a-z0-9]{4})$/.exec(c), k; if(!m) return null; k=m[2]; if(m[1]==="t") k=k.replace(/-([ceh]\d{1,3})$/,":$1"); return {s:m[1]+":"+k,b:m[1],art:m[3],n:Math.max(3,Math.min(20,+m[4])),z:m[5]}; }
function codeOf(s,art,n,z){ return s.charAt(0)+"-"+s.slice(2).replace(":","-")+"~"+art+"~"+n+"~"+(z||seed()); }
function uniq(L){ var h={}; return L.filter(function(q){ var k=q.k||q.q+"|"+q.o[0]; if(h[k]||new Set(q.o).size!==4) return false; h[k]=1; return true; }); }
function build(code){
  var p=parse(code); if(!p) return Promise.reject(new Error("code"));
  var r=rng("gq"+code), k=p.s.slice(2), i=k.lastIndexOf(":"), lf=k.slice(0,i), c=k.slice(i+1), w=p.art==="g"?arten(p.b):[p.art], T=null;
  var need=p.b==="t"?Promise.all([soft("gateway/dialogthemen/"+lf+".json"),/s/.test(w.join(""))?satz(lf):null]):Promise.resolve([null,null]);
  return Promise.all([alte(p.s),need]).then(function(a){
    var A=a[0], Z=a[1][0], S=a[1][1], sets=[], pre=p.s, L=[];
    if(Z) Object.keys(Z.t).some(function(x){ var m=/^(\w+)-(\d+)$/.exec(x); if(m&&m[1].charAt(0)+m[2]===c){ T=Z.t[x]; return true; } return false; });
    w.forEach(function(art){ var l=[];
      if(art==="m") l=A.L; else if(/[desu]/.test(art)) l=T?begriffe(Z.w,T,S,art,r):[]; else if(/[ax]/.test(art)) l=umkehr(A.L,art,pre,r); else if(art==="w") l=falsch(A.L,pre,r); else if(art==="r") l=richtig(A.L,pre);
      if(l.length) sets.push(mix(uniq(l),r)); });
    /* reihum aus jeder Fragenart, dann mischen; reicht es nicht, mit vorhandenen Fragen auffüllen */
    var g=0, x; while(L.length<p.n&&sets.some(function(s){ return s.length; })&&g++<400) for(x=0;x<sets.length&&L.length<p.n;x++) if(sets[x].length) L.push(sets[x].pop());
    var neu=L.length; if(L.length<p.n) mix(uniq(A.L),r).some(function(q){ if(L.length>=p.n) return true; if(L.indexOf(q)<0) L.push(q); return false; });
    L=uniq(mix(L,r)); if(L.length<3) throw new Error("leer");
    return {code:code,p:p,neu:p.art==="m"?0:neu,title:A.title,kick:A.kick,pk:A.pk,L:L};
  });
}
function satz(lf){ var f=/^LF\d/.test(lf)?lf:/^ZQ/.test(lf)?"ZQ":"BM"; return soft("gateway/lexsent-"+f+".json").then(function(a){ return a||{s:{}}; }); }

/* ---------- Quiz öffnen ---------- */
function box(){ if(W.GWBox) return Promise.resolve(); return cache.box||(cache.box=new Promise(function(ok,no){ var s=D.createElement("script"); s.src=BASE+"gateway/quizbox.js"; s.onload=function(){ ok(); }; s.onerror=function(){ delete cache.box; s.remove(); no(new Error("box")); }; D.body.appendChild(s); })); }
function busy(){ var g=D.getElementById("qg"); return !!g&&!g.closest("dialog.qb"); }   /* Auf der Seite läuft schon ein Quiz: Das neue öffnet sich auf der Seite Quiz */
function link(c){ return new URL(BASE,location.href).href+"quiz/?neu="+encodeURIComponent(c); }
function show(Q,next){
  if(busy()){ location.href=link(Q.code); return; }
  return box().then(function(){ if(dlg&&dlg.open) dlg.close();
    W.GWBox.open({title:Q.title,kick:Q.kick+" · neu erstellt",en:true,list:Q.L.map(function(q){ var o={q:q.q,o:q.o,a:0,e:q.e||"",sent:q.sent}; if(q.h) o.h=1; if(q.k) o.k=q.k; if(q.de) o.de=true; return o; }),id:"neu-"+Q.code.split("~")[0],pk:Q.pk||"qgProg1",n:Q.L.length,done:function(){ if(W.GWSeite) W.GWSeite.refresh(); },next:next?["Nächstes Quiz erstellen",next]:null}); });
}
/* so lange würfeln, bis möglichst viele Fragen noch offen sind (höchstens 12-mal) */
function fresh(s,art,n){ var best=null, i=0; return (function one(){ return build(codeOf(s,art,n)).then(function(Q){ var o=Q.L.filter(open4).length; if(!best||o>best.o) best={o:o,Q:Q}; return o>=Q.L.length||++i>=12?best.Q:one(); }); })(); }
function make(s,art,n,next){ return fresh(s,art,n).then(function(Q){ keep(Q.code,Q.title); return show(Q,next); }); }
function zufall(sl,n){
  var b=areas(sl), tries=0;
  return (function one(){ var a=b.length>1&&sl.indexOf("*")>-1&&Math.random()<.5?"t":b[Math.floor(Math.random()*b.length)];
    return topics(sl,a).then(function(T){ if(!T.length) throw new Error("leer"); var t=T[Math.floor(Math.random()*T.length)]; return make(t.s,"g",n||10,function(){ weiter(function(){ return zufall(sl,n); }); }); }).catch(function(e){ if(++tries<5) return one(); throw e; }); })();
}
function weiter(f){ f().catch(function(){ note("Das Quiz konnte nicht erstellt werden. Prüfe die Verbindung und versuch es noch einmal."); }); }
/* eigene Fragen eines Werkzeugs: zufällige Auswahl, offene zuerst */
function eigen(get0,n){ return Promise.all([Promise.resolve(get0()),box()]).then(function(a){ var O=a[0]; if(!O||!O.list||!O.list.length) throw new Error("leer"); var d=W.GWDone, L=mix(O.list), auf=L.filter(function(q){ return !d||!d.has(q.k?d.id(q.k,""):d.id(q.q,q.o[q.a])); }); L=auf.concat(L.filter(function(q){ return auf.indexOf(q)<0; })).slice(0,n); if(auf.length>=3&&auf.length<n) L=auf;
  keep("own-"+(O.id||"quiz")+"~"+Date.now().toString(36),O.title); if(dlg&&dlg.open) dlg.close();
  W.GWBox.open(Object.assign({},O,{list:L,n:n,kick:(O.kick||"Quiz")+" · neu erstellt",next:["Nächstes Quiz erstellen",function(){ weiter(function(){ return eigen(get0,n); }); }]})); }); }

/* ---------- Fenster ---------- */
var CSS=".gqn{--a:var(--accent,#00B2CA);position:fixed;inset:0;margin:auto;width:min(640px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;box-sizing:border-box;padding:22px 24px;border:1.5px solid var(--a);border-radius:18px;background:#0E1722;color:#E8F0F5;font:400 16px/1.5 Outfit,system-ui,sans-serif;color-scheme:dark}.gqn *{box-sizing:border-box}.gqn::backdrop{background:rgba(3,8,12,.74)}.gqn [hidden]{display:none!important}"
+".gqn h2{margin:0 44px 6px 0;font-size:23px;line-height:1.25}.gqn h3{margin:20px 0 8px;font-size:17px}.gqn p{margin:0 0 12px;color:#A9BBC8;font-size:15px}.gqn p b{color:#E8F0F5}.gqn label{display:block;margin:0 0 10px;font-weight:600;font-size:15px}.gqn select{display:block;width:100%;min-width:0;margin-top:4px;padding:9px 12px;min-height:44px;border:1px solid #2B4152;border-radius:10px;background:#0A0F14;color:#E8F0F5;font:400 16px/1.4 Outfit,system-ui,sans-serif}"
+".gqn .two{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:0 12px}.gqn button{min-height:46px;padding:9px 20px;border:1.5px solid #2B4152;border-radius:999px;background:#17232F;color:#E8F0F5;font:600 16px/1.2 Outfit,system-ui,sans-serif;cursor:pointer}.gqn .k{background:var(--a);border-color:var(--a);color:var(--accent-ink,#031E24)}.gqn .gqnX{position:absolute;top:14px;right:14px;width:44px;min-height:44px;padding:0;font-size:18px}.gqn button[disabled]{opacity:.6;cursor:progress}"
+".gqn .big{width:100%;min-height:58px;font-size:18px}.gqn hr{border:0;border-top:1px solid #22323F;margin:20px 0 0}.gqn ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.gqn li{display:flex;align-items:center;gap:8px}.gqn li button{min-height:40px;padding:6px 14px;font-size:14.5px;font-weight:500}.gqn li .s{flex:1;min-width:0;text-align:left;border-radius:10px;overflow-wrap:anywhere}.gqn li small{color:#A9BBC8;display:block}.gqn .m{min-height:22px;margin:10px 0 0;color:#FFD65C}.gqn :focus-visible{outline:2px solid #fff;outline-offset:2px}@media(max-width:480px){.gqn{padding:18px 16px}.gqn .two{grid-template-columns:minmax(0,1fr)}}@media print{.gqn{display:none!important}}";
function q$(s){ return dlg.querySelector(s); }
function note(t){ if(dlg&&dlg.open) q$(".m").textContent=t; else if(W.GWSeite&&W.GWSeite.note) W.GWSeite.note(t); }
function set0(){ try{ var o=JSON.parse(localStorage.getItem(SET)||"{}"); return o&&typeof o==="object"?o:{}; }catch(e){ return {}; } }
function setz(k,v){ var o=set0(); o[k]=v; try{ localStorage.setItem(SET,JSON.stringify(o)); }catch(e){} }
function wait(b,f){ [].forEach.call(dlg.querySelectorAll("button:not(.gqnX)"),function(x){ x.disabled=true; }); note("Das Quiz wird erstellt …"); f().then(function(){ note(""); },function(){ note("Das Quiz konnte nicht erstellt werden. Prüfe die Verbindung oder wähle ein anderes Thema."); }).then(function(){ [].forEach.call(dlg.querySelectorAll("button"),function(x){ x.disabled=false; }); }); }
function list(){
  var a=mine(), l=a.filter(function(x){ return parse(x.c); }).slice(0,8), h=q$(".gqnL");
  h.innerHTML=a.length?"<hr><h3>Deine erstellten Quizze: "+nf(a.length)+"</h3>"+(l.length?"<ul>"+l.map(function(x){ var p=parse(x.c); return '<li><button type="button" class="s" data-c="'+esc(x.c)+'"><span lang="en">'+esc(x.t)+"</span><small>"+esc(ART[p.art])+" · "+p.n+" Fragen · "+esc(x.d.split("-").reverse().join("."))+'</small></button><button type="button" data-l="'+esc(x.c)+'" title="Link kopieren: Wer ihn öffnet, bekommt dieselben Fragen">Link</button></li>'; }).join("")+"</ul>":""):"";
}
function opt(v,t,on){ return '<option value="'+esc(v)+'"'+(on?" selected":"")+">"+esc(t)+"</option>"; }
function fillT(){
  var b=q$("#gqnB").value, S=q$("#gqnT"), A=q$("#gqnA"), at=cur; S.innerHTML=opt("","Themen werden geladen …"); S.disabled=true;
  var ar=arten(b); A.innerHTML=(ar.length?["g"].concat(ar,["m"]):["m"]).map(function(x){ return opt(x,ART[x],x===(set0().art||"g")); }).join("");
  return topics(cur.sl,b).then(function(T){ if(cur!==at||q$("#gqnB").value!==b) return; var g=[], m={}; T.forEach(function(t){ if(!m[t.g]){ m[t.g]=[]; g.push(t.g); } m[t.g].push(t); });
    S.innerHTML=(T.length>1?opt("?","Zufälliges Thema ("+nf(T.length)+" zur Auswahl)"):"")+g.map(function(x){ var o=m[x].map(function(t){ return opt(t.s,t.t); }).join(""); return g.length>1||T.length>1?'<optgroup label="'+esc(x)+'">'+o+"</optgroup>":o; }).join(""); S.disabled=false; S._T=T; },function(){ S.innerHTML=opt("","Die Themen konnten nicht geladen werden."); });
}
function open(O){
  if(!D.getElementById("gqnCss")){ var st=D.createElement("style"); st.id="gqnCss"; st.dataset.nt="1"; st.textContent=CSS; D.head.appendChild(st); }
  if(dlg) dlg.remove(); cur={sl:O.sl||[],own:O.own}; var ar=O.own?[]:areas(cur.sl), from=D.activeElement, n0=+set0().n||10;
  dlg=D.createElement("dialog"); dlg.className="gqn"; dlg.lang="de"; dlg.setAttribute("aria-labelledby","gqnH");
  var N='<label>Fragen<select id="gqnN">'+NS.map(function(n){ return opt(n,n,n===n0); }).join("")+"</select></label>";
  dlg.innerHTML='<button type="button" class="gqnX" aria-label="Schließen">✕</button><h2 id="gqnH">Quiz erstellen</h2><p>'+(O.own?"Ein neues Quiz aus den Inhalten dieses Werkzeugs, jedes Mal anders zusammengestellt.":cur.sl.indexOf("*")>-1?"Neue Fragen zu allen Bereichen des Gateways.":"Neue Fragen zu den Inhalten dieser Seite: <b>"+ar.map(function(b){ return NAME[b]; }).join(", ")+"</b>.")+' 10 Punkte je richtiger Antwort, jede Frage zählt einmal.</p>'
    +'<button type="button" class="k big" id="gqnZ"><span aria-hidden="true">🎲</span> Zufallsquiz erstellen</button><hr><h3>Selbst zusammenstellen</h3>'
    +(O.own?N:'<label'+(ar.length<2?" hidden":"")+'>Bereich<select id="gqnB">'+ar.map(function(b){ return opt(b,NAME[b]); }).join("")+'</select></label><label>Thema<select id="gqnT"></select></label><div class="two"><label>Fragenart<select id="gqnA"></select></label>'+N+"</div>")
    +'<button type="button" id="gqnG">Quiz erstellen</button><p class="m" role="status"></p><div class="gqnL"></div>';
  D.body.appendChild(dlg); list(); if(!O.own){ q$("#gqnB").onchange=fillT; fillT(); q$("#gqnA").onchange=function(){ setz("art",this.value); }; }
  var n=function(){ return +q$("#gqnN").value||10; }; q$("#gqnN").onchange=function(){ setz("n",n()); };
  q$(".gqnX").onclick=function(){ dlg.close(); }; dlg.addEventListener("click",function(e){ if(e.target===dlg) dlg.close(); });
  dlg.addEventListener("close",function(){ if(from&&from.focus&&!D.querySelector("dialog.qb[open]")) try{ from.focus({preventScroll:true}); }catch(e){} });
  q$("#gqnZ").onclick=function(){ var c=cur; wait(this,function(){ return c.own?eigen(c.own,10):zufall(c.sl,10); }); };
  q$("#gqnG").onclick=function(){ var c=cur, m=n(); if(c.own) return wait(this,function(){ return eigen(c.own,m); });
    var S=q$("#gqnT"), v=S.value, a=q$("#gqnA").value, T=S._T||[]; if(!v) return;
    var go=function(){ return make(v==="?"?T[Math.floor(Math.random()*T.length)].s:v,a,m,function(){ weiter(go); }); }; wait(this,go); };
  q$(".gqnL").onclick=function(e){ var b=e.target.closest("button"); if(!b) return; var c=b.getAttribute("data-c"), l=b.getAttribute("data-l"); if(c) return wait(b,function(){ return start(c); });
    var u=link(l), ok=function(){ note("Link kopiert. Wer ihn öffnet, bekommt dieselben Fragen."); }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok,function(){ note(u); }); else note(u); };
  dlg.showModal(); q$("#gqnZ").focus({preventScroll:true});
}
function start(c){ return build(c).then(function(Q){ return show(Q,function(){ weiter(function(){ return make(Q.p.s,Q.p.art,Q.p.n,function again(){ weiter(function(){ return make(Q.p.s,Q.p.art,Q.p.n,again); }); }); }); }); }); }
W.GWQuizNeu={open:open,start:start,build:build,topics:topics,arten:arten,codeOf:codeOf,mine:mine,keep:keep,stock:alte}   /* keep und stock: Zufallstest auf der Seite Tests (gateway/p-tests.js) */;
})();
