/* Blog: Beitrag selbst erstellen. Jede Person wählt Rubrik und Thema in Auswahllisten; der Beitrag entsteht sofort im Browser aus dem Lernmaterial des Gateways
   (keine KI, kein Konto): Begriffe und Fragen aus gateway/dialogthemen/, Grammatik-Sätze aus gateway/grammar-ws.json, Werkzeuge aus blog/gen/index.json. Ohne Bild (blog/bild.js zeichnet nur das Bild im Beitragsrad der Übersicht).
   JEDER BEITRAG NUR EINMAL (Wunsch von Kip, 31.12.2026): Zu jedem Thema gibt es genau EINEN selbst erstellten Beitrag. Die vier Zeichen am Ende des Codes sind keine Zufallszahl mehr,
   sondern werden aus dem Thema berechnet (zOf); alte Links mit anderen Zeichen führen auf denselben einen Beitrag. Es gibt kein „Anders zusammenstellen“.
   Hat ein Thema schon einen Beitrag in der Bibliothek (Liste "x" in blog/gen/index.json, aus dem Feld "ref" der Beiträge), wird keiner erstellt: die Seite zeigt auf den vorhandenen.
   Ein Beitrag ist nur ein kurzer Code in der Adresse (blog/neu/#t-lf3-c4-k3x9): Rubrik, Thema und vier feste Zeichen. Derselbe Code ergibt überall denselben Beitrag.
     t-<lernfeld>-<c|e|h><nummer>-<zzzz>   Thema aus dem Themenpool (c Kernthema, e Zusatzthema, h Computergeschichte)
     r-<kurzname>-<zzzz>   Recherche-Thema        g-<unit>-<zzzz>   Grammatik-Unit        w-<name>-<zzzz>   Seite oder Werkzeug des Gateways
   Öffentliche Liste: SERVER ist die Adresse des Google-Skripts aus tools/blog/Code.gs. Leer = aus: Beiträge bleiben dann auf dem eigenen Gerät und sind per Link teilbar.
   Mit SERVER kommt JEDER erstellte Beitrag von allein in den Blog für alle (Wunsch von Kip, 02.01.2027): send() schickt nur den Code dorthin, auch früher erstellte, noch nicht gesendete; .github/workflows/blog-liste.yml holt die Liste alle 15 Minuten nach blog/gen/liste.json. Leserinnen und Leser haben nie Kontakt zu Google. */
(function(){
"use strict";
var SERVER="";
var D=document, W=window, KEY="gwBlogMine";
var KIND={t:["lernfeld","Lernfeld"],r:["recherche","Recherche"],g:["grammatik","Grammatik"],w:["gateway","Gateway"]};
var MON="Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" ");
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function cap(s){ s=String(s); return s.charAt(0).toUpperCase()+s.slice(1); }
function dot(s){ s=String(s).trim(); return /[.!?]$/.test(s)?s:s+"."; }
function rng(seed){ var h=2166136261,i; seed=String(seed); for(i=0;i<seed.length;i++){ h^=seed.charCodeAt(i); h=Math.imul(h,16777619); } return function(){ h+=0x6D2B79F5; var t=h; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
function mix(a,r){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)),x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
/* Die vier Zeichen am Ende eines Codes: fest je Thema (id = Code ohne diese Zeichen, z. B. t-lf3-c4), damit es zu jedem Thema nur einen Beitrag gibt */
function zOf(id){ var r=rng("z"+id),s="",c="abcdefghijklmnopqrstuvwxyz0123456789",i; for(i=0;i<4;i++) s+=c.charAt(Math.floor(r()*36)); return s; }
function canon(id){ return id+"-"+zOf(id); }
function datum(iso){ var p=iso.split("-"); return (+p[2])+". "+MON[p[1]-1]+" "+p[0]; }
function today(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
var cache={};
function get(u){ return cache[u]||(cache[u]=fetch(u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); })); }
function base(){ return Promise.all([get("gateway/dialogthemen/index.json"),get("blog/gen/index.json")]).then(function(a){ return {L:a[0].l,R:a[0].r,G:a[1].g,GK:a[1].gk,P:a[1].w,U:a[1].u,X:a[1].x||{}}; }); }   /* X: Thema -> Beitrag der Bibliothek, den es dazu schon gibt */

/* ---------- Code lesen ---------- */
/* t = Thema (Code ohne die vier Zeichen), c = der eine gültige Code dieses Themas, z = seine vier Zeichen (die Zeichen in der Adresse zählen nicht: alte Links bleiben gültig) */
function parse(code){
  var p=null, m=/^t-([a-z0-9-]{2,12})-([ceh])(\d{1,3})-[a-z0-9]{4}$/.exec(code); if(m) p={k:"t",lf:m[1],s:{c:"core",e:"extra",h:"history"}[m[2]],sk:m[2],n:+m[3]};
  else if((m=/^g-(\d{1,3})-[a-z0-9]{4}$/.exec(code))) p={k:"g",n:+m[1]};
  else if((m=/^([rw])-([a-z0-9-]{2,70})-[a-z0-9]{4}$/.exec(code))) p={k:m[1],id:m[2]};
  if(!p) return null;
  p.t=p.k==="t"?"t-"+p.lf+"-"+p.sk+p.n:p.k==="g"?"g-"+p.n:p.k+"-"+p.id; p.z=zOf(p.t); p.c=p.t+"-"+p.z;
  return p;
}
function topicOf(code){ var p=parse(code); return p?p.t:String(code).replace(/-[a-z0-9]{4}$/,""); }
/* Titel, Rubrik und Vorschautext: brauchen nur die Themenlisten, nicht das ganze Material (für Listen) */
/* Diese Titelformen sind für die selbst erstellten Beiträge reserviert: tools/blog_pages.py (OWN) lehnt geschriebene Beiträge mit so einem Titel ab. Bei Änderungen dort mitändern. */
var TT=["{T}: Key Ideas in Plain English","{T} Explained in Five Questions","A Quick Guide to {T}","{T}: What a Beginner Should Know"];
var TR=["{T}: A Short Research Briefing","Understanding {T} in Five Questions","{T}: Facts, Terms and Questions"];
var TG=["{T}: Model Sentences and a Quick Test","Grammar in Action: {T}","{T}: Examples, Typical Mistakes and a Test"];
function nm(s){ return String(s).toLowerCase().replace(/[^a-z0-9]+/g,""); }   /* zwei Namen gelten als gleich, wenn sie sich nur in Zeichen und Großschreibung unterscheiden */
function fit(list,T,r){ var a=mix(list,r).map(function(x){ return x.replace("{T}",T); }).filter(function(x){ return x.length<=90; }); return a[0]||T.slice(0,90); }
function head(B,p){
  var r=rng(p.k+p.z), x, o={cat:KIND[p.k][0],lang:"en",level:"A2–B1",lf:""};
  if(p.k==="t"){
    x=B.L.filter(function(l){ return l[0].toLowerCase()===p.lf; })[0]; if(!x) return null;
    var t=x[3].filter(function(q){ return q[0]===p.s&&q[1]===p.n; })[0]; if(!t) return null;
    var twice=0; B.L.forEach(function(l){ l[3].forEach(function(q){ if(nm(q[2])===nm(t[2])) twice++; }); });   /* derselbe Themenname in mehreren Lernfeldern: Lernfeld in den Titel, damit kein Titel zweimal vorkommt */
    o.lf=x[0]; o.lfname=x[1]; o.topic=t[2]; o.title=fit(TT,twice>1?t[2]+" ("+x[0]+(x[3].filter(function(q){ return nm(q[2])===nm(t[2]); }).length>1?", "+p.sk+p.n:"")+")":t[2],r); o.url=((B.U[x[0]]||{})[p.sk+p.n])||"";
    o.teaser=("Das Wichtigste zu „"+t[2]+"“ aus "+x[0]+" in einfachem Englisch: Begriffe, Fragen mit Antworten und ein kurzes Quiz.").slice(0,228);
  }else if(p.k==="r"){
    x=B.R.filter(function(q){ return q[2]===p.id; })[0]; if(!x) return null;
    o.topic=x[0]; o.area=x[1]; o.level="B1–B2"; o.title=fit(TR,x[0],r);
    o.teaser=("Recherche-Thema „"+x[0]+"“: worum es geht, wichtige Begriffe, Fragen mit Antworten und Aufgaben für die eigene Recherche.").slice(0,228);
  }else if(p.k==="g"){
    x=B.G.filter(function(q){ return q[0]===p.n; })[0]; if(!x) return null;
    o.topic=x[1]; o.level=x[2]; o.doc=x[3]; o.title=fit(TG,B.G.filter(function(q){ return nm(q[1])===nm(x[1]); }).length>1?x[1]+" (Unit "+p.n+")":x[1],r);
    o.teaser=("Grammatik-Unit "+p.n+", „"+x[1]+"“: Mustersätze aus dem IT-Alltag, typische Fehler und ein kurzer Test.").slice(0,228);
  }else{
    x=B.P.filter(function(q){ return q[0]===p.id; })[0]; if(!x) return null;
    o.topic=x[1]; o.page=x; o.lang="de"; o.title="Gateway-Tipp: "+x[1];
    o.teaser=("Was die Seite „"+x[1]+"“ im Gateway kann und wie du sie in 15 Minuten sinnvoll nutzt.").slice(0,228);
  }
  return o;
}

/* ---------- Bausteine ---------- */
var STARTERS=["One advantage is that …","It is used to …","The main difference between … and … is that …","This is important because …","A typical example is …","Without it, a company could not …","In simple words, it means that …"];
var TALK_T=["Why does a company need people who understand “{T}”?","Where could someone meet this topic in everyday life, outside of an IT job?","Which of the key terms is the hardest to explain in simple words, and why?","What could go wrong in a company when nobody takes care of this topic?","How could a beginner explain one of the key terms to a friend who knows nothing about IT?","What would a new team member need to learn first before working on this topic?","Which part of this topic will probably change the most in the next ten years?"];
var TALK_R=["Is “{T}” more of an opportunity or more of a risk for society? Why?","Who benefits most from this technology: companies, private people or governments?","What should a company think about before it starts to use this technology?","Which jobs could change because of this technology, and how?","Where does this technology already appear in everyday life?","What would be a good first question to ask an expert on this topic?"];
var TALK_G=["Partners take turns: one person makes a sentence with this pattern about a server, the other about a laptop.","Each person describes a normal working day in an IT department in three sentences with this grammar point.","One person says a wrong sentence on purpose; the partner corrects it and explains why.","The group collects five sentences with this pattern that could appear in a support ticket."];
var TALK_W=["What makes a learning tool useful for someone who is new to IT English?","Is it better to practice for 15 minutes every day or for two hours once a week? Why?","Which skill is the hardest to practice alone: speaking, listening, reading or writing?"];
var TASK_R=["Find one current news article about “{T}” and note five key words from it.","Compare two products, services or companies that use this technology. What is different?","Find one benefit and one risk of this technology and explain each in two sentences.","Find out which IT jobs work with this technology, and what these people do all day.","Look for one number or statistic about this topic and check where it comes from."];
var IDEE=["Stell einen Timer auf 15 Minuten und arbeite nur mit dieser einen Seite.","Notiere danach fünf neue Wörter oder Sätze und lies sie laut vor.","Erkläre einer anderen Person in drei englischen Sätzen, was du geübt hast.","Mach dieselbe Übung morgen noch einmal und vergleiche dein Ergebnis.","Such dir ein Thema aus deinem aktuellen Lernfeld und bleib bei diesem einen Thema.","Schreib einen Satz auf, bei dem du unsicher warst, und frag im Kurs nach."];
function fill(list,T,r,n){ return mix(list,r).slice(0,n).map(function(x){ return x.replace("{T}",T); }); }
function quiz(qs,r,de){ return qs.map(function(q){ var o=mix([q[1]].concat(q[2].slice(0,3)),r); return {q:q[0],o:o,a:o.indexOf(q[1]),e:q[3]||"",de:de}; }); }
function terms(Lw,ix){ return ix.map(function(i){ return Lw[i]; }).filter(function(w){ return w&&w[2]; }); }
function termList(ws){ return '<ul>'+ws.map(function(w){ return '<li><b>'+esc(w[0])+'</b> (<span lang="de">'+esc(w[1])+'</span>): '+esc(dot(w[2]))+'</li>'; }).join("")+'</ul>'; }
function faq(qs,de){ return qs.map(function(q){ return '<h3>'+esc(q[0])+'</h3><p><b>'+esc(dot(cap(q[1])))+'</b>'+(q[3]?' '+(de?'<span lang="de">'+esc(dot(q[3]))+'</span>':esc(dot(q[3]))):'')+'</p>'; }).join(""); }
/* Übung "Begriff zur Erklärung": die Erklärung steht da, der Begriff fehlt; das deutsche Wort hilft (blog/punkte.js macht daraus einen Lückentext) */
function defs(ws){ return ws.filter(function(w){ return w[2]&&w[2].toLowerCase().indexOf(w[0].toLowerCase())<0; }).slice(0,5).map(function(w){ return {h:'<b>'+esc(w[0])+'</b>: '+esc(dot(w[2])),de:"Deutsch: "+w[1],nb:1}; }); }
function words(html){ return html.replace(/<[^>]+>/g," ").split(/\s+/).filter(Boolean).length; }

/* ---------- Beitrag bauen ---------- */
function build(code){
  var p=parse(code); if(!p) return Promise.reject(new Error("code"));
  return base().then(function(B){
    var h=head(B,p); if(!h) throw new Error("code");
    if(B.X[p.t]){ var ex=new Error("exists"); ex.slug=B.X[p.t]; ex.topic=h.topic; throw ex; }   /* dieses Thema hat schon einen Beitrag in der Bibliothek */
    code=p.c;
    var r=rng("x"+p.k+p.z), d={title:h.title,category:h.cat,lf:h.lf,level:h.level,lang:h.lang,teaser:h.teaser,code:code,topic:h.topic}, T=h.topic;
    if(p.k==="t") return get("gateway/dialogthemen/"+h.lf+".json").then(function(L){
      var t=L.t[p.s+"-"+p.n]||{w:[],q:[]}, ws=terms(L.w,t.w).slice(0,8), qs=mix(t.q.filter(function(q){ return q[0].indexOf("\n")<0&&q[0].indexOf("___")<0&&!/relates to the topic|^Which (question|sentence|statement) /.test((q[3]||"")+"|"+q[0])&&!/\|Which (question|sentence|statement) /.test("|"+q[0]); }),r), nf=Math.min(5,Math.max(0,qs.length-3));
      var s='<p><b>'+esc(T)+'</b> is one of the topics in '+esc(h.lf)+', <span lang="de">„'+esc(h.lfname)+'“</span>. This entry puts the main ideas into simple English.</p>';
      if(ws.length>=3) s+='<h2>Key terms</h2>'+termList(ws.slice(0,6));
      if(nf) s+='<h2>Questions and answers</h2>'+faq(qs.slice(0,nf));
      s+='<h2>Sentence starters for talking about it</h2><ul>'+mix(STARTERS,r).slice(0,4).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>';
      d.html=s; d.vocab=ws.map(function(w){ return [w[0],w[1]]; }); d.key=defs(ws); d.quiz=quiz(qs.slice(nf,nf+4),r); d.talk=fill(TALK_T,T,r,4);
      d.links=(h.url?[{t:"Thema im Themenpool: "+T,u:h.url}]:[]).concat([{t:h.lf+" im Überblick",u:"thema/"+h.lf.toLowerCase()+"/"},{t:"Dialogtrainer",u:"gateway/#dialoge"},{t:"Vokabeltrainer",u:"gateway/#lexicon"}]);
      d.tags=[h.lf]; return d;
    });
    if(p.k==="r") return Promise.all([get("gateway/dialogthemen/research.json"),get("gateway/research-topics.json")]).then(function(a){
      var L=a[0], t=L.t[p.id]||{w:[],q:[]}, ws=terms(L.w,t.w).slice(0,8), qs=mix(t.q,r), nf=Math.min(4,Math.max(0,qs.length-3)), i=t.i||[];
      var s='<p>'+(i[0]?esc(i[0]):'<b>'+esc(T)+'</b> is one of the research topics of the Gateway.')+'</p>'+(i[1]?'<details><summary>Auf Deutsch lesen</summary><p lang="de">'+esc(i[1])+'</p></details>':'');
      if(ws.length>=2) s+='<h2>Key terms</h2>'+termList(ws.slice(0,6));
      if(nf) s+='<h2>Questions and answers</h2>'+faq(qs.slice(0,nf),true);
      s+='<h2>Research tasks</h2><ol>'+fill(TASK_R,T,r,3).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ol>';
      d.html=s; d.vocab=ws.map(function(w){ return [w[0],w[1]]; }); d.key=defs(ws); d.quiz=quiz(qs.slice(nf,nf+4),r,true); d.talk=fill(TALK_R,T,r,4);
      d.links=[{t:"Recherche: alle Themen",u:"gateway/#recherche"},{t:"IT-Nachrichten lesen",u:"tech-news/"},{t:"Dialogtrainer",u:"gateway/#dialoge"}];
      var src=(a[1].filter(function(x){ return x[0]===T; })[0]||[])[2]||[];
      d.sources=src.filter(function(x){ return /^https:\/\//.test(x[1]); }).slice(0,5).map(function(x){ return {t:x[0]+": "+T,u:x[1]}; });
      d.tags=[h.area]; return d;
    });
    if(p.k==="g") return get("gateway/grammar-ws.json").then(function(G){
      var it=mix(G.u[p.n]||[],r), gaps=it.filter(function(x){ return typeof x[0]==="string"&&x[0].indexOf("___")>=0; }), spot=it.filter(function(x){ return typeof x[0]==="number"; }), ask=it.filter(function(x){ return typeof x[0]==="string"&&x[0].indexOf("___")<0; });
      var model=gaps.slice(0,6).map(full).concat(spot.slice(4,10).map(function(x){ return esc(x[1]); })).slice(0,6);
      var qz=gaps.slice(6).concat(ask).map(function(x){ return [x[0],x[1],x.slice(2,5),""]; }).concat(spot.slice(10).map(function(x){ return ["Which sentence is correct?",x[1],x.slice(2,5),""]; })).slice(0,4);
      function full(x){ var a=String(x[1]).split(" / "), i=0; return esc(x[0]).replace(/_{3,}/g,function(){ var v=a[Math.min(i++,a.length-1)]; return '<b>'+esc(v)+'</b>'; }); }
      var s='<p><b>'+esc(T)+'</b> is unit '+p.n+' of the grammar list in the Gateway (level '+esc(h.level)+'). A grammar point is easiest to learn in complete sentences, so this entry shows the pattern first and tests it afterwards.</p>';
      if(model.length) s+='<h2>Model sentences</h2><ul>'+model.map(function(x){ return '<li>'+x+'</li>'; }).join("")+'</ul>';
      if(spot.length) s+='<h2>Right and wrong</h2><table><thead><tr><th scope="col">Wrong</th><th scope="col">Right</th></tr></thead><tbody>'+spot.slice(0,4).map(function(x){ return '<tr><td>'+esc(x[2])+'</td><td><b>'+esc(x[1])+'</b></td></tr>'; }).join("")+'</tbody></table>';
      s+='<h2>Find the pattern</h2><ol><li>Read the model sentences aloud, slowly and clearly.</li><li>Which part of the sentence changes, and which part stays the same?</li><li>Write two sentences about a computer problem with the same pattern.</li></ol>';
      d.html=s; d.quiz=quiz(qz,r); d.talk=fill(TALK_G,T,r,3);
      d.key=gaps.slice(0,6).map(function(x){ return {h:full(x).replace(/<\/?b>/g,"")}; }).filter(function(k){ var n=k.h.split(" ").length; return n>=4&&n<=14; }).slice(0,4); d.keyT="Sätze bauen";
      d.links=[{t:"Grammatik: alle Units",u:"gateway/#grammar"},{t:"Zeitformen-Trainer",u:"gateway/#tensetrainer"},{t:"Häufige Fehler",u:"gateway/#fehler"}];
      if(h.doc) d.sources=[{t:"Übungsblatt zu Unit "+p.n+" (Google Docs)",u:"https://docs.google.com/document/d/"+h.doc+"/edit"}];
      d.tags=["Unit "+p.n]; return d;
    });
    var P=h.page, s='<p>'+esc(dot(P[2]))+'</p>';
    if(P[4]) s+='<h2>Was du hier übst</h2><p>'+esc(P[4])+'</p>';
    if(P[5]&&P[5].length) s+='<h2>So funktioniert es</h2><ol>'+P[5].map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ol>';
    s+='<h2>Ideen für 15 Minuten</h2><ul>'+mix(IDEE,r).slice(0,3).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul><p>Die Seite ist kostenlos und braucht keine Anmeldung. Dein Fortschritt bleibt in deinem Browser.</p>';
    d.html=s; d.talk=fill(TALK_W,T,r,3); d.links=[{t:P[1]+" öffnen",u:P[3]}].concat(P[6]?[{t:"Mehr zu dieser Übung",u:P[6]}]:[]).concat([{t:"Selbstlernaufgaben",u:"gateway/#selbstlernen"}]); d.tags=["Gateway"];
    return d;
  }).then(function(d){ d.minutes=Math.max(1,Math.round((words(d.html)+(d.quiz||[]).length*25)/130)); return d; });
}

/* ---------- eigene Liste im Browser ---------- */
function mine(){ try{ var a=JSON.parse(localStorage.getItem(KEY)||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function keep(a){ try{ localStorage.setItem(KEY,JSON.stringify(a.slice(0,2000))); }catch(e){} try{ D.dispatchEvent(new Event("gwblogmine")); }catch(e){} }
function remember(d){ var t=topicOf(d.code), a=mine().filter(function(x){ return topicOf(x.c)!==t; }), old=mine().filter(function(x){ return topicOf(x.c)===t; })[0]; a.unshift({c:d.code,t:d.title,d:old?old.d:today(),k:d.category,p:old?old.p:0}); keep(a); return a[0]; }
/* Alle noch nicht gesendeten Beiträge dieses Browsers in den gemeinsamen Blog schicken (x.p = 1: angekommen). Klappt es nicht, wird beim nächsten Beitrag oder Seitenaufruf wieder gesendet. */
var sending=false, again=false;
function send(){
  if(!SERVER) return; if(sending){ again=true; return; }
  var l=mine().filter(function(x){ return !x.p; }).map(function(x){ return x.c; }).slice(0,200); if(!l.length) return;
  sending=true; var ok=false;
  fetch(SERVER,{method:"POST",keepalive:true,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({a:"add",l:l})}).then(function(r){ return r.json(); }).then(function(a){
    var done={}; ((a&&a.done)||[]).forEach(function(c){ done[topicOf(c)]=1; ok=true; }); if(!ok) return;
    var m=mine(); m.forEach(function(x){ if(done[topicOf(x.c)]) x.p=1; }); keep(m);
  }).catch(function(){}).then(function(){ sending=false; if(ok&&(again||l.length===200)){ again=false; send(); } else again=false; });
}

/* ---------- Auswahl ---------- */
/* Alte Einträge (Codes mit Zufallszeichen, mehrere Fassungen desselben Themas) auf den einen Beitrag je Thema umstellen */
function tidy(B){
  var a=mine(), seen={}, out=[], ch=false;
  a.forEach(function(x){ var p=parse(String(x.c||"")), h=p&&head(B,p); if(!h||seen[p.t]){ ch=true; return; } seen[p.t]=1; if(x.c!==p.c||x.t!==h.title){ x.c=p.c; x.t=h.title; ch=true; } out.push(x); });
  if(ch) keep(out);
}
function opt(v,t){ return '<option value="'+esc(v)+'">'+esc(t)+'</option>'; }
function groups(list,key,name,val,txt){ var g=[],m={}; list.forEach(function(x){ var k=key(x); if(!m[k]){ m[k]=[]; g.push(k); } m[k].push(x); }); return g.map(function(k){ return '<optgroup label="'+esc(name(k))+'">'+m[k].map(function(x){ return opt(val(x),txt(x)); }).join("")+'</optgroup>'; }).join(""); }
var SUB={core:"Kernthemen",extra:"Zusatzthemen",history:"Computergeschichte"};
function form(box,B,PUB,go){
  box.innerHTML='<div class="bgf"><label>Rubrik<select id="bgK">'+opt("t","Lernfeld")+opt("r","Recherche")+opt("g","Grammatik")+opt("w","Gateway")+'</select></label>'+
    '<label data-k="t">Lernfeld<select id="bgL">'+groups(B.L,function(x){ return x[2]; },String,function(x){ return x[0]; },function(x){ return x[0]+": "+x[1]; })+'</select></label>'+
    '<label data-k="t">Thema<select id="bgT"></select></label>'+
    '<label data-k="r">Recherche-Thema<select id="bgR">'+groups(B.R,function(x){ return x[1]; },String,function(x){ return x[2]; },function(x){ return x[0]; })+'</select></label>'+
    '<label data-k="g">Grammatik-Thema<select id="bgG">'+groups(B.G,function(x){ for(var i=0;i<B.GK.length;i++) if(x[0]>=B.GK[i][2]&&x[0]<=B.GK[i][3]) return i; return 0; },function(i){ return B.GK[i][0]+" ("+B.GK[i][1]+")"; },function(x){ return x[0]; },function(x){ return x[0]+". "+x[1]; })+'</select></label>'+
    '<label data-k="w">Seite im Gateway<select id="bgW">'+B.P.map(function(x){ return opt(x[0],x[1]); }).join("")+'</select></label>'+
    '<div class="bgb"><button type="button" class="btn key" id="bgGo">Beitrag erstellen</button><button type="button" class="btn" id="bgRnd" title="Zufälliges Thema aus dieser Rubrik"><span aria-hidden="true">🎲</span> Zufall</button></div>'+(SERVER?'<p class="hint">Jeder Beitrag, den du erstellst, kommt automatisch in den Blog für alle. Dafür geht nur sein Code (Rubrik und Thema) an eine Google-Tabelle des Trainers, kein Name.</p>':'')+'</div>';
  var $=function(i){ return D.getElementById(i); };
  function topics(){ var l=B.L.filter(function(x){ return x[0]===$("bgL").value; })[0]; $("bgT").innerHTML=groups(l[3],function(x){ return x[0]; },function(k){ return SUB[k]||k; },function(x){ return x[0].charAt(0)+x[1]; },function(x){ return x[2]; }); }
  function kind(){ var k=$("bgK").value; [].forEach.call(box.querySelectorAll("[data-k]"),function(l){ l.hidden=l.getAttribute("data-k")!==k; }); }
  function topic(){ var k=$("bgK").value; return k==="t"?"t-"+$("bgL").value.toLowerCase()+"-"+$("bgT").value:k==="r"?"r-"+$("bgR").value:k==="g"?"g-"+$("bgG").value:"w-"+$("bgW").value; }
  function code(){ return canon(topic()); }
  $("bgK").onchange=kind; $("bgL").onchange=topics; topics(); kind();
  $("bgGo").onclick=function(){ go(code()); };
  /* Zufall (Wunsch von Kip, 02.01.2027): jeder Klick erstellt einen NEUEN Beitrag, die Zahl der Beiträge steigt also jedes Mal. Zur Wahl stehen nur Themen ohne Beitrag in der Bibliothek (B.X), die dieser Browser
     auch noch nicht erstellt hat (gwBlogMine) und die noch niemand in den gemeinsamen Blog gebracht hat (PUB, liste.json). Ist die gewählte Rubrik aufgebraucht, geht es in der nächsten weiter; erst wenn es zu jedem Thema einen Beitrag gibt, kommt "" zurück. */
  var given={};
  function free(k){
    var m={}, ok=function(t){ return !B.X[t]&&!PUB[t]&&!m[t]&&!given[t]; }; mine().forEach(function(x){ m[topicOf(x.c)]=1; });
    if(k==="t"){ var g=B.L.map(function(l){ return l[3].map(function(q){ return "t-"+l[0].toLowerCase()+"-"+q[0].charAt(0)+q[1]; }).filter(ok); }).filter(function(a){ return a.length; }); return g.length?g[Math.floor(Math.random()*g.length)]:[]; }   /* erst das Lernfeld würfeln, dann das Thema */
    return (k==="r"?B.R.map(function(x){ return "r-"+x[2]; }):k==="g"?B.G.map(function(x){ return "g-"+x[0]; }):B.P.map(function(x){ return "w-"+x[0]; })).filter(ok);
  }
  function roll(k){
    k=k||$("bgK").value; var a=[], o=[k].concat("tgrw".replace(k,"").split("")), i;
    for(i=0;i<o.length&&!a.length;i++) a=free(o[i]);
    if(!a.length) return "";
    var t=a[Math.floor(Math.random()*a.length)]; given[t]=1; set(parse(canon(t))); return canon(t);
  }
  $("bgRnd").onclick=function(){ go(roll(),true); };
  /* Mitlaufender Knopf „Zufall“ (Wunsch von Kip, 02.01.2027): bleibt beim Scrollen rechts in der Mitte stehen und tut dasselbe wie der Knopf oben (gleiche Rubrik). Aussehen: .bgfl in blog/blog.css */
  var fl=D.createElement("button"); fl.type="button"; fl.className="bgfl"; fl.title="Zufälligen Beitrag erstellen"; fl.setAttribute("aria-label","Zufall: zufälligen Beitrag erstellen"); fl.innerHTML='<span aria-hidden="true">🎲</span>Zufall'; fl.onclick=function(){ $("bgRnd").click(); }; D.body.appendChild(fl);
  function set(p){ if(!p) return; $("bgK").value=p.k; kind(); if(p.k==="t"){ var l=B.L.filter(function(x){ return x[0].toLowerCase()===p.lf; })[0]; if(l){ $("bgL").value=l[0]; topics(); $("bgT").value=p.sk+p.n; } } else if(p.k==="g") $("bgG").value=p.n; else $({r:"bgR",w:"bgW"}[p.k]).value=p.id; }
  return {roll:roll,set:set};
}

/* ---------- Beitrag zeigen (blog/neu/) ---------- */
function view(out,d,rec){
  var s='<p class="bmeta"><time datetime="'+rec.d+'">'+datum(rec.d)+'</time><a href="blog/#'+d.category+'">'+esc(KIND[d.code.charAt(0)][1])+'</a>'+(d.lf?'<a href="thema/'+d.lf.toLowerCase()+'/">'+esc(d.lf)+'</a>':'')+'<span>Niveau '+d.level+'</span><span>'+d.minutes+' Min. Lesezeit</span>'+(d.lang==="en"?'<span>Text auf Englisch</span>':'')+'<span>selbst erstellt</span></p>';
  s+='<h2 class="btitle" lang="'+d.lang+'" tabindex="-1">'+esc(d.title)+'</h2>';
  s+='<article class="post" lang="'+d.lang+'">'+d.html+'</article>';
  var ID=esc(d.code.replace(/-[a-z0-9]{4}$/,""));   /* Punkte je Thema, nicht je Zufallsfassung */
  function sec(h,b,hint){ return '<section><h2 class="sec">'+h+'</h2>'+(hint?'<p class="hint">'+hint+'</p>':'')+b+'</section>'; }
  if(d.vocab&&d.vocab.length) s+=sec("Wortschatz aus diesem Beitrag",'<div class="bv" data-id="'+ID+'"><dl class="voc">'+d.vocab.map(function(v){ return '<div><dt lang="en">'+esc(v[0])+'</dt><dd>'+esc(v[1])+'</dd></div>'; }).join("")+'</dl></div>',"Englisch = Deutsch. Ordne die englischen Wörter ihren deutschen Bedeutungen zu: 5 Punkte für jedes Paar beim ersten Versuch.");
  if(d.key&&d.key.length) s+=sec(d.keyT||"Begriffe erkennen",'<div class="bk" data-id="'+ID+'"><ol class="bks">'+d.key.map(function(k){ return '<li'+(k.nb?' data-nb':'')+'><span lang="en">'+k.h+'</span>'+(k.de?' <span lang="de">'+esc(k.de)+'</span>':'')+'</li>'; }).join("")+'</ol></div>',"10 Punkte für jede richtige Lösung beim ersten Versuch.");
  if(d.quiz&&d.quiz.length) s+=sec("Hast du es verstanden?",'<div class="bq" data-id="'+ID+'"><ol class="qs">'+d.quiz.map(function(q){ return '<li><p class="q" lang="en">'+esc(q.q)+'</p><ul class="op" lang="en">'+q.o.map(function(v,i){ return '<li><b>'+"ABCD".charAt(i)+'</b> '+esc(v)+'</li>'; }).join("")+'</ul><details><summary>Lösung zeigen</summary><p lang="en"><b>'+"ABCD".charAt(q.a)+'</b> '+esc(q.o[q.a])+(q.e?'<br><span'+(q.de?' lang="de"':'')+'>'+esc(q.e)+'</span>':'')+'</p></details></li>'; }).join("")+'</ol></div>',"Tippe auf die richtige Antwort. Für jede richtige Antwort beim ersten Versuch gibt es 10 Punkte.");
  if(d.talk&&d.talk.length) s+=sec("Zum Sprechen im Kurs",'<ol class="talk" lang="en">'+d.talk.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join("")+'</ol>',"Fragen und Aufgaben für das Gespräch mit einer Partnerin, einem Partner oder in der Gruppe.");
  if(d.links&&d.links.length) s+=sec("Weiter im Gateway",'<div class="mat">'+d.links.map(function(l){ return '<a class="btn" href="'+esc(l.u)+'">'+esc(l.t)+'</a>'; }).join("")+'</div>');
  if(d.sources&&d.sources.length) s+=sec("Material und mehr zum Thema",'<ul class="src">'+d.sources.map(function(l){ return '<li><a href="'+esc(l.u)+'" target="_blank" rel="noopener">'+esc(l.t)+'</a></li>'; }).join("")+'</ul>');
  s+='<section class="bact"><h2 class="sec">Dieser Beitrag</h2><div class="mat"><button type="button" class="btn" id="bgCopy">Link kopieren</button>'+'<a class="btn" href="blog/">Alle Beiträge</a></div>'+
    '<p class="hint" id="bgMsg" role="status">Dieser Beitrag wurde automatisch aus dem Lernmaterial des Gateways zusammengestellt, ohne KI. Zu jedem Thema gibt es genau einen Beitrag: Mit dem Link sieht jede Person denselben.'+(SERVER?' Er kommt von allein in den Blog für alle, meist innerhalb einer halben Stunde. Dafür geht nur der Code dieses Beitrags (Rubrik und Thema, keine Angaben über dich) an ein Google-Skript des Trainers.':'')+'</p></section>';
  out.innerHTML=s; if(W.GWBlogPunkte) W.GWBlogPunkte.init(out); D.title=d.title+" | Blog | IT English";
  var msg=D.getElementById("bgMsg"), url=location.href.split("#")[0]+"#"+d.code;
  D.getElementById("bgCopy").onclick=function(){ var ok=function(){ msg.textContent="Link kopiert: "+url; }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok,function(){ msg.textContent=url; }); else msg.textContent=url; };
}
function own(box,X){
  var a=mine(); if(!box) return; X=X||own.X||{}; own.X=X;
  box.innerHTML=a.length?'<h2 class="sec">Meine Beiträge <small class="bmn">'+a.length+'</small></h2><p class="hint">'+(SERVER?'Deine Beiträge kommen von allein in den Blog für alle. Diese Liste ist nur auf diesem Gerät gespeichert; „×“ entfernt einen Beitrag nur aus deiner Liste.':'Nur auf diesem Gerät gespeichert und hier in der Zahl der Beiträge mitgezählt.')+(a.length>60?' Hier stehen die neuesten 60.':'')+'</p><ul class="bmine">'+a.slice(0,60).map(function(x){ var lib=X[topicOf(x.c)]; return '<li><a href="'+(lib?'blog/'+esc(lib)+'/':'blog/neu/#'+esc(x.c))+'">'+esc(x.t)+'</a><small>'+datum(x.d)+(x.p?' · im Blog für alle':'')+'</small><button type="button" data-c="'+esc(x.c)+'" aria-label="Aus meiner Liste entfernen: '+esc(x.t)+'">×</button></li>'; }).join("")+'</ul>':'';
  box.onclick=function(e){ var b=e.target.closest("button[data-c]"); if(!b) return; keep(mine().filter(function(x){ return x.c!==b.getAttribute("data-c"); })); own(box); };
}

/* ---------- Start ---------- */
function start(){
  var box=D.getElementById("bgen"), out=D.getElementById("bout"), mb=D.getElementById("bmine"); if(!box) return;
  Promise.all([base(),get("blog/gen/liste.json").catch(function(){ return []; })]).then(function(R){
    var B=R[0], PUB={}; (R[1]||[]).forEach(function(x){ var p=parse(String(x[0])); if(p&&!B.X[p.t]&&head(B,p)) PUB[p.t]=1; });
    tidy(B); own.X=B.X; send();
    /* Zufallslink (Wunsch von Kip, 31.12.2026, für den Trainer und alle mit dem Link): blog/neu/#zufall zeigt bei jedem Laden einen anderen Beitrag aus der Rubrik Lernfeld (wie der Knopf „Zufall“),
       #zufall-r|g|w aus Recherche, Grammatik, Gateway, #zufall-alle aus allen vier Rubriken. Die Adresse bleibt stehen, damit Neuladen neu würfelt. */
    var ZF=/^zufall(?:-([trgw]|alle))?$/, zcode="", seq=0;
    var f=form(box,B,PUB,function(code,rnd){ if(!code){ if(out) leer(); else location.href="blog/neu/#zufall"; return; } if(out){ if(rnd&&ZF.test(location.hash.slice(1))){ zcode=code; show(); } else if(rnd){ try{ history.pushState(null,"",location.pathname+location.search+"#"+code); show(); }catch(e){ location.hash=code; } }   /* sofort, nicht erst über hashchange: sonst ergeben schnelle Klicks nur einen Beitrag */
      else if(location.hash.slice(1)===code) show(); else location.hash=code; } else location.href="blog/neu/#"+code; });
    function leer(){ out.innerHTML='<section class="bact"><h2 class="btitle" tabindex="-1">Alle Themen sind geschafft</h2><p class="hint">Zu jedem Thema des Gateways gibt es jetzt einen Beitrag, in der Bibliothek oder von dir. Jeden Beitrag gibt es nur einmal. Sobald neue Themen dazukommen, geht es hier weiter.</p><div class="mat"><a class="btn key" href="blog/">Alle Beiträge</a></div></section>'; }
    /* Zeile über einem eben erstellten Beitrag: die neue Gesamtzahl (Bibliothek + eigene Beiträge dieses Browsers, wie auf der Übersicht, blog/blog.js) */
    function neu(){ return fetch("blog/zahl.json?"+Date.now(),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(z){
      var u={}, m=mine().filter(function(x){ var t=topicOf(x.c); if(B.X[t]) return false; u[t]=1; return true; }).length, all=z.n+Object.keys(Object.assign(u,PUB)).length, e=D.createElement("p"), f=function(n){ return String(n).replace(/\B(?=(\d{3})+$)/g,"."); };
      e.className="bneu"; e.setAttribute("role","status"); e.textContent="Neuer Beitrag erstellt. "+(SERVER?"Der":"Dein")+" Blog hat jetzt "+f(all)+" Beiträge, "+f(m)+" davon von dir."; var o=out.querySelector(".bneu"); if(o) o.remove(); var h=out.querySelector(".btitle"); if(h&&out.querySelector("article")) h.parentNode.insertBefore(e,h.nextSibling);
    }).catch(function(){}); }
    function show(){
      var code=location.hash.slice(1), zf=ZF.exec(code), pc; own(mb); if(!out||!code) return;
      if(zf){ code=zcode||f.roll(zf[1]==="alle"?"trgw".charAt(Math.floor(Math.random()*4)):zf[1]||"t"); zcode=""; if(!code){ seq++; leer(); return; } }
      pc=parse(code);
      if(!zf&&pc&&pc.c!==code){ try{ history.replaceState(null,"",location.pathname+location.search+"#"+pc.c); }catch(e){} code=pc.c; }   /* alter Link mit Zufallszeichen: derselbe eine Beitrag dieses Themas */
      var my=++seq;
      out.innerHTML='<p class="hint">Der Beitrag wird zusammengestellt …</p>';
      build(code).then(function(d){ var was=mine().some(function(x){ return topicOf(x.c)===topicOf(code); }), rec=remember(d); send(); own(mb); if(my!==seq) return;   /* schnell weitergeklickt: dieser Beitrag zählt, gezeigt wird der letzte */
        f.set(parse(code)); view(out,d,rec); if(!was) neu(); var t=out.querySelector(".btitle"); if(t&&W.scrollTo){ try{ t.focus({preventScroll:true}); }catch(e){} W.scrollTo(0,Math.max(0,out.getBoundingClientRect().top+W.pageYOffset-90)); } })
        .catch(function(e){ if(my!==seq) return;
          if(e&&e.message==="exists"){ f.set(parse(code)); out.innerHTML='<section class="bact"><h2 class="btitle" tabindex="-1">Diesen Beitrag gibt es schon</h2><p class="hint">Zum Thema „'+esc(e.topic)+'“ steht schon ein Beitrag in der Bibliothek. Jeder Beitrag wird nur einmal erstellt, deshalb entsteht hier kein zweiter.</p><div class="mat"><a class="btn key" href="blog/'+esc(e.slug)+'/">Beitrag lesen</a><a class="btn" href="blog/">Alle Beiträge</a></div></section>'; var t=out.querySelector(".btitle"); if(t){ try{ t.focus({preventScroll:true}); }catch(x){} } return; }
          out.innerHTML='<p class="hint">'+(e&&e.message==="code"?'Diesen Beitrag gibt es nicht (mehr). Wähle oben ein Thema und erstelle einen neuen.':'Das Lernmaterial konnte nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal.')+'</p>'; });
    }
    addEventListener("storage",function(e){ if(e.key===KEY||e.key===null) own(mb); });
    if(out){ addEventListener("hashchange",show); show(); } else own(mb);
  }).catch(function(){ box.innerHTML='<p class="hint">Die Themenlisten konnten nicht geladen werden. Lade die Seite neu.</p>'; });
}
W.GWBlogGen={build:build,head:head,parse:parse,base:base,KIND:KIND,datum:datum,esc:esc,canon:canon,topicOf:topicOf,mine:mine};
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start); else start();
})();
