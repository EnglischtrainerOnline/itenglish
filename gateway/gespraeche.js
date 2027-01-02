/* Gespräche (#gespraeche, Container #xGespraeche), 2.1.2027, Wunsch von Kip: Zufallsfragen und andere Zufallswerkzeuge, die Gespräche über Lernfeld- und IT-Themen anregen.
   Karten: gespraeche.json (tools/build_gespraeche.py aus tools/gespraeche/*.txt) + Begriffe aus dialogthemen/*.json + Wendungen aus phrasen/*.json.
   Nach Zustimmung zusätzlich die 100 Gesprächsfragen je Themenpool-Thema, direkt aus Kips Google-Dokumenten (Feld q in topics.json, export?format=txt). Fragen mit „you“ werden ausgelassen (Kips Regel).
   Adresse: #gespraeche?t=LF3 | LF3-core-5 | ra-0 (Recherche-Bereich) | r-machine-learning   &w=mix|frage|pro|oder|rolle|tabu|minute|drei
   Speicher: gsSet1 (Einstellungen), gsProg1 {d:{Kennung:1}} (besprochene Karten, kommen nicht wieder), gsNames1 (Namen, nur auf diesem Gerät, nicht im Fortschrittscode).
   Punkte: 5 Vertrauenspunkte je besprochener Karte über GWAkt (Kips Häkchen-Regel), frühestens 15 Sekunden nach dem Ziehen. Alle Klassen beginnen mit "gs-". */
(function(){
"use strict";
var K=window.GWKit; if(!K) return; var esc=K.esc, own=function(o,k){ return Object.prototype.hasOwnProperty.call(o,k); };
var WT=15, root, B, IX, TOP=null, DT={}, PH={}, DOC={}, DER={}, C=null, seen={}, draws=0, born=0, extra="", who="", busy=0;
var S=Object.assign({t:"",w:"mix",de:0,help:0,auto:0,sec:60,g:0,once:1,size:3,n:10,mix:"q"},K.get("gsSet1",{})), P=K.get("gsProg1",{}); if(!P.d||typeof P.d!=="object") P.d={};
var N=K.get("gsNames1",{}); if(!Array.isArray(N.a)) N={a:[]}; var left=[], today=0;
var W=[["mix","Alles gemischt","Bei jedem Würfeln ein anderes Werkzeug"],["frage","Zufallsfrage","Offene Fragen zum Thema"],["pro","Pro & Contra","Aussage zustimmen oder widersprechen"],["oder","Entweder – oder","Schnell entscheiden und begründen"],["rolle","Rollenspiel","Situation für zwei Personen mit Überraschung"],["tabu","Begriff erklären","Erklären, ohne die verbotenen Wörter zu benutzen"],["minute","Kurzvortrag","Thema und Aufbau für eine Minute"],["drei","Drei Begriffe","Drei zufällige Fachbegriffe verbinden"]];
var TY={a:"Alltag",m:"Meinung",v:"Vergleich",k:"Erklären",w:"Was wäre, wenn …?",p:"Problem lösen"};
function save(){ K.put("gsSet1",S); }
function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
function hash(s){ var h=2166136261,i; for(i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
function $(i){ return document.getElementById(i); }

/* ---------- Thema ---------- */
var AREA=[], LFN={}, RT={};
function prep(){ IX.l.forEach(function(g){ LFN[g[0]]=g; }); IX.r.forEach(function(r){ if(AREA.indexOf(r[1])<0) AREA.push(r[1]); RT[r[2]]=r; }); }
function parse(c){
  c=String(c||""); var m, k=Object.keys(LFN).filter(function(x){ return x.toLowerCase()===c.toLowerCase(); })[0]; if(k) return {c:k,lf:k,name:k+" · "+LFN[k][1]};
  if((m=c.match(/^ra-(\d+)$/))&&AREA[+m[1]]) return {c:c,area:AREA[+m[1]],name:"Recherche · "+AREA[+m[1]]};
  if(c.indexOf("r-")===0&&own(RT,c.slice(2))){ var r=RT[c.slice(2)]; return {c:c,area:r[1],slug:r[2],title:r[0],name:r[0]}; }
  if((m=c.match(/^(.+)-(core|extra|history)-(\d+)$/))){ var l=Object.keys(LFN).filter(function(x){ return x.toLowerCase()===m[1].toLowerCase(); })[0], t=l&&LFN[l][3].filter(function(x){ return x[0]===m[2]&&x[1]===+m[3]; })[0]; if(t) return {c:l+"-"+m[2]+"-"+m[3],lf:l,s:m[2],n:+m[3],title:t[2],name:l+" · "+t[2]}; }
  return {c:"",name:"Alle Themen gemischt"};
}
var Z={c:""};
function need(f,store,key){ if(store[key]) return Promise.resolve(); return K.json(f).then(function(d){ store[key]=d; },function(){}); }
function loadLf(l){ return Promise.all([need("dialogthemen/"+l+".json",DT,l),need("phrasen/"+l+".json",PH,l)]); }
function load(){ if(Z.lf) return loadLf(Z.lf); if(Z.area) return need("dialogthemen/research.json",DT,"research"); return loadLf(rnd(Object.keys(LFN).filter(function(x){ return /^LF\d/.test(x); }))); }
/* Begriffe der Auswahl: [English, Deutsch, Erklärung EN, DE, Kennzeichen] */
function terms(){
  var d, t;
  if(Z.area){ d=DT.research; if(!d) return []; var w=Z.slug?((d.t[Z.slug]||{}).w||[]):[].concat.apply([],IX.r.filter(function(r){ return r[1]===Z.area; }).map(function(r){ return (d.t[r[2]]||{}).w||[]; })); return w.map(function(i){ return d.w[i].slice(0,4).concat(Z.title||Z.area); }); }
  if(Z.lf){ d=DT[Z.lf]; if(!d) return []; t=Z.title&&d.t[Z.s+"-"+Z.n]; var l=t&&t.w&&t.w.length>=3?t.w.map(function(i){ return d.w[i]; }):d.w; return l.map(function(x){ return x.slice(0,4).concat(t&&l!==d.w?Z.name:Z.lf); }); }
  return [].concat.apply([],Object.keys(DT).filter(function(k){ return LFN[k]; }).map(function(k){ return DT[k].w.map(function(x){ return x.slice(0,4).concat(k); }); }));
}
function titles(){
  if(Z.title) return [[Z.title,Z.lf||"Recherche"]];
  if(Z.area) return IX.r.filter(function(r){ return r[1]===Z.area; }).map(function(r){ return [r[0],"Recherche"]; });
  if(Z.lf) return LFN[Z.lf][3].map(function(t){ return [t[2],Z.lf]; });
  return [].concat.apply(IX.r.map(function(r){ return [r[0],"Recherche"]; }),IX.l.filter(function(g){ return /^LF\d/.test(g[0]); }).map(function(g){ return g[3].map(function(t){ return [t[2],g[0]]; }); }));
}
function bank(types,all){
  var o=[], f=function(d,k){ (d[k]||[]).forEach(function(r){ if(types.indexOf(r[0])>-1) o.push({ty:r[0],en:r[1],de:r[2],tag:k}); }); };
  if(!all&&Z.lf) f(B.l,Z.lf); else if(!all&&Z.area) f(B.r,Z.area); else { Object.keys(B.l).forEach(function(k){ f(B.l,k); }); Object.keys(B.r).forEach(function(k){ f(B.r,k); }); }
  return o;
}

/* ---------- Kips Google-Dokumente (nur nach Zustimmung) ---------- */
function docKeys(){ return Object.keys(DOC).filter(function(k){ return !Z.lf?!Z.area:Z.title?k===Z.c:k.indexOf(Z.lf+"-core-")===0||k.indexOf(Z.lf+"-extra-")===0||k.indexOf(Z.lf+"-history-")===0; }); }
function docs(){ return [].concat.apply([],docKeys().map(function(k){ return DOC[k].map(function(q){ return {ty:guess(q),en:q,de:"",tag:k.replace(/-(core|extra|history)-\d+$/,""),doc:1,topic:parse(k).title}; }); })); }
function guess(q){ return /\b(difference|differ|different|compared?|better|similar)\b/i.test(q)?"v":/\b(would|what if)\b/i.test(q)?"w":/\b(should|important|best|opinion|agree)\b/i.test(q)?"m":/^(how (can|could)|what can|who can)|\b(advice|problem)/i.test(q)?"p":/^(what (is|are|does)|why|how)\b/i.test(q)?"k":"a"; }
function docLoad(){
  if(!S.g||Z.area||busy) return Promise.resolve();
  busy=1; say();
  return (TOP?Promise.resolve():K.json("topics.json").then(function(d){ TOP={}; (Array.isArray(d)?d:d.topics||[]).forEach(function(t){ var m=String(t.q||"").match(/document\/d\/([\w-]+)/); if(m) TOP[t.lf+"-"+t.s+"-"+t.n]=m[1]; }); })).then(function(){
    var k=Z.title?[Z.c]:Object.keys(TOP).filter(function(x){ var p=parse(x); return p.c&&(Z.lf?p.lf===Z.lf:/^LF\d/.test(p.lf||"")); });
    k=K.shuffle(k.filter(function(x){ return TOP[x]&&!DOC[x]&&!DER[x]; }))[0]; if(!k) return;
    var ac=window.AbortController?new AbortController():null, tm=setTimeout(function(){ if(ac) ac.abort(); },12000);
    return fetch("https://docs.google.com/document/d/"+TOP[k]+"/export?format=txt",{credentials:"omit",referrerPolicy:"no-referrer",signal:ac?ac.signal:undefined}).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(x){
      clearTimeout(tm); var o={}, l=x.split(/\r?\n/).map(function(s){ return s.replace(/^\ufeff/,"").trim().replace(/^(\d+\s*[.)]|[-*•☐□])\s*/,""); }).filter(function(s){ if(s.length<8||s.length>220||s.slice(-1)!=="?"||/\byou(r|rs)?\b/i.test(s)||o[s]) return false; o[s]=1; return true; });
      if(l.length<5) throw 0; DOC[k]=l;
    }).catch(function(){ clearTimeout(tm); DER[k]=1; });
  }).catch(function(){}).then(function(){ busy=0; say(); });
}
function say(){
  var b=$("gsDoc"); if(!b) return; var n=docs().length;
  if(Z.area){ b.innerHTML='<p class="nk-mu" style="margin:0">Recherche-Themen: Karten aus dem Gateway. Die Sammlungen mit 100 Fragen gibt es für die Lernfelder und Module.</p>'; return; }
  if(!S.g){ b.innerHTML='<p><b>100 weitere Fragen zu jedem Thema</b> liegen in Google-Dokumenten des Trainers. Wenn du zustimmst, lädt dein Browser sie direkt von Google; dabei erfährt Google zum Beispiel deine IP-Adresse. Ohne Zustimmung nutzt die Seite nur ihre eigenen Karten.</p><button type="button" class="nk-b" data-a="gja">Fragen aus Google Docs laden</button>'; return; }
  b.innerHTML='<p role="status" style="margin:0">'+(busy?"Fragen werden geladen …":n?"<b>"+n+" Fragen</b> aus den Google-Dokumenten geladen"+(Z.title?".":", weitere kommen beim Würfeln dazu."):"Die Fragen aus Google Docs sind gerade nicht erreichbar. Die Karten der Seite funktionieren trotzdem.")+'</p><button type="button" class="gs-ln" data-a="gno">Nicht mehr von Google laden</button>';
}

/* ---------- Karten ziehen ---------- */
function fresh(l,id){ var a=l.filter(function(x){ var h=hash(id(x)); return !seen[h]&&!P.d[h]; }); return a.length?rnd(a):null; }
function pick(l,wide){ var f=function(x){ return x.en; }, c=fresh(l,f)||(wide&&fresh(wide(),f)); if(c) return c; (l.concat(wide?wide():[])).forEach(function(x){ delete seen[hash(x.en)]; }); return fresh(l,f)||(l.length?rnd(l):wide?rnd(wide()):null); }
function tpl(list,t,tag){ var r=rnd(list); return {ty:r[0],en:r[1].replace("{t}",t),de:r[2].replace("{t}",t),tag:tag}; }
var STOP=" that this with from when which used uses have has does make makes made into only than then their them they each other another more most some such many very also between about after before without same where while what will can often usually normally example something someone people thing things person because called using through there these those every being been ";
function taboo(t){ var n=t[0].toLowerCase(), o=[]; (t[2].toLowerCase().match(/[a-z][a-z-]{3,}/g)||[]).forEach(function(w){ if(o.length<4&&STOP.indexOf(" "+w+" ")<0&&o.indexOf(w)<0&&n.indexOf(w.slice(0,5))<0) o.push(w); }); return o; }
function make(w,sheet){
  var T=terms(), x, c, i;
  if(w==="mix") w=rnd(["frage","frage","frage","frage","pro","pro","oder","rolle","tabu","minute","drei"]);
  if(!T.length&&(w==="tabu"||w==="drei")) w="frage";
  if(w==="frage"){
    var d=docs(), b=bank("amvkwp"), src=[["d",d.length?(Z.title?6:5):0],["b",Z.title?2:5],["t",T.length?(Z.title?3:2):0],["h",1]], sum=src.reduce(function(a,y){ return a+y[1]; },0), kind="b";
    for(i=0;i<12;i++){
      var z=Math.random()*sum; src.some(function(y){ z-=y[1]; if(z<0){ kind=y[0]; return true; } return false; });
      if(kind==="d") c=fresh(d,function(y){ return y.en; }); else if(kind==="b") c=fresh(b,function(y){ return y.en; });
      else if(kind==="t"){ x=rnd(T); c=tpl(B.g.begriff,x[0],x[4]); c.de=c.de.replace("„"+x[0]+"“","„"+x[0]+"“ ("+x[1]+")"); c.term=x; } else { x=rnd(titles()); c=tpl(B.g.thema,x[0],x[1]); }
      if(c&&!seen[hash(c.en)]&&!P.d[hash(c.en)]) break; c=null;
    }
    if(!c) c=pick(b.concat(d)); c=Object.assign({},c,{w:"frage"});
  }
  else if(w==="pro") c=Object.assign({},pick(bank("s"),function(){ return bank("s",1); }),{w:w});
  else if(w==="oder") c=Object.assign({},pick(bank("e").concat(Z.c?[]:B.g.oder.map(function(r){ return {ty:"e",en:r[1],de:r[2],tag:"Allgemein"}; })),function(){ return bank("e",1).concat(B.g.oder.map(function(r){ return {ty:"e",en:r[1],de:r[2],tag:"Allgemein"}; })); }),{w:w});
  else if(w==="rolle"){ c=Object.assign({},pick(bank("r"),function(){ return bank("r",1); }),{w:w}); c.tw=rnd(B.g.wendung); }
  else if(w==="tabu"){ var L=T.map(function(t){ return {en:t[0],de:t[1],t:t,tag:t[4]}; }); c=Object.assign({},pick(L),{w:w}); c.no=taboo(c.t); }
  else if(w==="minute"){ var H=titles().map(function(t){ return {en:t[0],de:"",tag:t[1]}; }), q=fresh(H,function(y){ return "vortrag "+y.en; })||rnd(H); c=Object.assign({},q,{w:w,tw:rnd(B.g.aufbau),key:"vortrag "+q.en}); }
  else { var u={}, tr=K.shuffle(T).filter(function(t){ if(u[t[0]]) return false; u[t[0]]=1; return true; }).slice(0,3); c={w:"drei",en:tr.map(function(t){ return t[0]; }).join(" · "),de:tr.map(function(t){ return t[1]; }).join(" · "),tr:tr,tw:rnd(B.g.drei),tag:tr[0][4]}; }
  c.id=hash(c.key||c.en); if(!sheet||sheet.keep) seen[c.id]=1; return c;
}
function next(keep){
  C=make(S.w); born=Date.now(); extra=""; who=""; stop(); draws++;
  if(draws%4===0){ if(!Z.title) docLoad(); if(!Z.c&&Object.keys(DT).length<8) load(); }
  card(); if(keep) go();
}

/* ---------- Anzeige ---------- */
function helpOf(){ return B.g["hilfe-"+(C.w==="pro"||C.w==="oder"?"m":C.w==="rolle"?"r":C.w==="tabu"||C.w==="minute"||C.w==="drei"?"k":C.ty||"m")]||B.g["hilfe-m"]; }
function words(){ var l=Z.lf||(LFN[C.tag]?C.tag:""), p=l&&PH[l]; if(!p) return []; var t=Z.title&&p.t[Z.s+"-"+Z.n], a=t&&t.length?t:[].concat.apply([],Object.keys(p.t).map(function(k){ return p.t[k]; })); return K.shuffle(a).slice(0,5); }
function body(){
  var en='<p class="gs-q'+(C.en.length>110?" s":"")+'" lang="en">', de=S.de, o;
  if(C.w==="frage") return en+esc(C.en)+'</p>'+(de?'<p class="gs-d">'+(C.de?esc(C.de):'Zu dieser Frage gibt es keine deutsche Fassung. „Ideen holen“ zeigt eine Übersetzung.')+'</p>':"");
  if(C.w==="pro") return '<p class="gs-k">Do people in the group agree or disagree? Why?</p>'+en+"“"+esc(C.en)+"”</p>"+(de?'<p class="gs-d">„'+esc(C.de)+'“</p>':"");
  if(C.w==="oder"){ o=C.en.split(" or "); var g=C.de.split(" oder "); return '<div class="gs-or"><p lang="en">'+esc(o[0])+'</p><b>or</b><p lang="en">'+esc(o.slice(1).join(" or "))+'</p></div>'+(de?'<p class="gs-d">'+esc(C.de)+'</p>':"")+'<p class="gs-k" lang="en">Which one is better, and why?</p>'; }
  if(C.w==="rolle") return en.replace('gs-q','gs-q s')+esc(C.en)+'</p><p class="gs-tw" lang="en"><b>Surprise:</b> '+esc(C.tw[0])+'</p>'+(de?'<p class="gs-d">'+esc(C.de)+' <b>Überraschung:</b> '+esc(C.tw[1])+'</p>':"");
  if(C.w==="tabu") return '<p class="gs-k" lang="en">Explain this term. The group guesses or adds more.</p>'+en+esc(C.en)+'</p>'+(C.no.length?'<p class="gs-no" lang="en"><span>Do not use:</span>'+C.no.map(function(x){ return '<i>'+esc(x)+'</i>'; }).join("")+'</p>':"")+(de?'<p class="gs-d">'+esc(C.de)+'</p>':"")+'<details class="gs-sol"><summary>Erklärung zeigen</summary><p lang="en">'+esc(C.t[2])+'</p><p>'+esc(C.t[3])+'</p></details>';
  if(C.w==="minute") return '<p class="gs-k" lang="en">Talk about this topic for about one minute.</p>'+en+esc(C.en)+'</p><p class="gs-tw" lang="en">'+esc(C.tw[0])+'</p>'+(de?'<p class="gs-d">'+esc(C.tw[1])+'</p>':"");
  return '<div class="gs-3">'+C.tr.map(function(t){ return '<p lang="en">'+esc(t[0])+(de?'<small lang="de">'+esc(t[1])+'</small>':"")+'</p>'; }).join("")+'</div><p class="gs-tw" lang="en">'+esc(C.tw[0])+'</p>'+(de?'<p class="gs-d">'+esc(C.tw[1])+'</p>':"");
}
function name(w){ return W.filter(function(x){ return x[0]===w; })[0][1]; }
function ideas(){ var t=C.w==="frage"?'die Gesprächsfrage: "'+C.en+'"':C.w==="pro"?'die Aussage: "'+C.en+'"':C.w==="oder"?'die Frage "Which one is better: '+C.en+'?"':C.w==="rolle"?'das Rollenspiel: "'+C.en+'"':C.w==="tabu"?'den Fachbegriff "'+C.en+'"':C.w==="minute"?'einen einminütigen Vortrag zum Thema "'+C.en+'"':'eine kurze Geschichte mit den Begriffen: '+C.en;
  return K.duck("Ich übe IT-Englisch sprechen (Niveau A2–B1) und habe noch keine Berufserfahrung in der IT. Es geht um "+t+"\n\nBitte gib mir: 1. die deutsche Übersetzung, 2. drei verschiedene kurze Ideen auf Englisch (je zwei einfache Sätze), 3. fünf nützliche englische Wendungen mit deutscher Übersetzung, 4. eine Rückfrage auf Englisch, mit der das Gespräch weitergeht."); }
function card(){
  var c=$("gsCard"); if(!c||!C) return; var done=!!P.d[C.id], h=C.help||(C.help={s:K.shuffle(helpOf()).slice(0,5),w:words()});
  c.innerHTML='<p class="gs-tag"><b>'+esc(name(C.w))+'</b>'+(C.w==="frage"&&TY[C.ty]?'<span>'+TY[C.ty]+'</span>':"")+'<span>'+esc(C.tag||"")+(C.topic?' · '+esc(C.topic):"")+'</span></p><div class="gs-m">'+body()+'</div>'
   +(extra?'<p class="gs-ex"><b>'+esc(extra.k)+'</b> <span lang="en">'+esc(extra.r[0])+'</span>'+(S.de?' <small>'+esc(extra.r[1])+'</small>':"")+'</p>':"")+(who?'<p class="gs-who">'+who+'</p>':"");
  $("gsDe").setAttribute("aria-pressed",!!S.de); $("gsOk").disabled=done; $("gsOk").textContent=done?"✓ Besprochen":"Besprochen (+5)"; $("gsSide").hidden=C.w!=="pro"; $("gsIdee").href=ideas();
  $("gsHelp").innerHTML='<div><h3>Satzanfänge</h3><ul>'+h.s.map(li).join("")+'</ul></div>'+(h.w.length?'<div><h3>Nützliche Wendungen</h3><ul>'+h.w.map(li).join("")+'</ul></div>':"");
  count();
}
function li(r){ return '<li><span lang="en">'+esc(r[0])+'</span> <small>'+esc(r[1])+'</small></li>'; }
function count(){ var n=Object.keys(P.d).length, e=$("gsN"); if(e) e.textContent=(today?"Heute "+today+" · ":"")+"Insgesamt "+n+(n===1?" Karte":" Karten")+" besprochen"; }
function note(t){ var e=$("gsMsg"); if(!e) return; e.textContent=t; clearTimeout(note.t); note.t=setTimeout(function(){ e.textContent=""; },4000); }
function doneIt(){
  if(P.d[C.id]) return; var s=Math.ceil(WT-(Date.now()-born)/1000); if(s>0){ note("Erst sprechen, dann abhaken: noch "+s+" Sekunden."); return; }
  P.d[C.id]=1; K.put("gsProg1",P); today++; if(window.GWAkt) GWAkt.add("gs-"+C.id,5,"Karte besprochen"); card();
}

/* ---------- Uhr ---------- */
var tm=0, rest=0;
function clock(){ var e=$("gsTime"), r=tm?rest:S.sec; if(!e) return; e.textContent=Math.floor(r/60)+":"+("0"+r%60).slice(-2); e.classList.toggle("low",!!tm&&rest<=10); $("gsGo").textContent=tm?"Stopp":"Start"; $("gsBar").style.width=(tm?rest/S.sec*100:100)+"%"; }
function stop(){ clearInterval(tm); tm=0; clock(); }
function go(){ clearInterval(tm); var end=Date.now()+S.sec*1000; rest=S.sec; tm=setInterval(function(){ if(root.closest(".page").hidden){ stop(); return; } rest=Math.max(0,Math.ceil((end-Date.now())/1000)); clock(); if(rest<=0){ stop(); if(S.auto) next(true); else { $("gsTime").textContent="0:00"; note("Die Zeit ist um."); } } },250); clock(); }

/* ---------- Namen, Glücksrad, Gruppen ---------- */
var COL=["#00B2CA","#0E6F86","#27506B","#138A9E","#3B3F73","#1B5E7A"], ang=0, spin=0;
function wheel(){
  var n=N.a.length, e=$("gsWh"); if(!e) return; $("gsSpin").disabled=n<2; $("gsGrp").disabled=n<3; $("gsP").hidden=n<2;
  if(n<2){ e.innerHTML='<div class="gs-nw">'+(n?"Noch ein Name fehlt.":"Trage mindestens zwei Namen ein.")+'</div>'; return; }
  var s="", a=2*Math.PI/n; N.a.forEach(function(x,i){ var p=function(r,w){ return (100+r*Math.sin(w)).toFixed(2)+" "+(100-r*Math.cos(w)).toFixed(2); }, m=(i+.5)*360/n, off=S.once&&left.indexOf(x)<0;
    s+='<g'+(off?' opacity=".35"':"")+'><path d="M100 100L'+p(96,i*a)+'A96 96 0 '+(a>Math.PI?1:0)+' 1 '+p(96,(i+1)*a)+'Z" fill="'+COL[(n%COL.length===1&&i===n-1)?2:i%COL.length]+'" stroke="#0b1720" stroke-width="1"/><text transform="rotate('+(m-90).toFixed(2)+' 100 100)" x="188" y="100" text-anchor="end" dominant-baseline="central" font-size="'+(n>18?7:n>10?9:11)+'" fill="#fff">'+esc(x.length>13?x.slice(0,12)+"…":x)+'</text></g>'; });
  e.innerHTML='<svg viewBox="0 0 200 200" role="img" aria-label="Glücksrad mit '+n+' Namen"><g id="gsRot" style="transform:rotate('+ang+'deg)">'+s+'</g><circle cx="100" cy="100" r="9" fill="#0b1720" stroke="#fff" stroke-width="2"/><path d="M92 0h16l-8 15z" fill="#FFA53D" stroke="#0b1720"/></svg>';
}
function draw(k){ var p; left=left.filter(function(x){ return N.a.indexOf(x)>-1; }); if(!S.once) return K.shuffle(N.a).slice(0,k); var o=[]; while(o.length<k&&o.length<N.a.length){ if(!left.length) left=N.a.slice(); p=rnd(left.filter(function(x){ return o.indexOf(x)<0; })); if(p==null){ left=N.a.filter(function(x){ return o.indexOf(x)<0; }); continue; } left=left.filter(function(x){ return x!==p; }); o.push(p); } return o; }
function spinIt(){
  if(spin||N.a.length<2) return; if(S.once&&!left.length) left=N.a.slice(); wheel(); var w=draw(1)[0], i=N.a.indexOf(w), a=360/N.a.length, still=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches, g=$("gsRot");
  var to=360-(i+.5)*a+(Math.random()-.5)*a*.6; ang=ang-(ang%360)+to+(still?0:1440); spin=1; $("gsWin").textContent="…"; if(!still) g.style.transition="transform 3.2s cubic-bezier(.12,.7,.12,1)"; g.getBoundingClientRect(); g.style.transform="rotate("+ang+"deg)";
  setTimeout(function(){ spin=0; ang=ang%360; $("gsWin").textContent=w; wheel(); },still?0:3300);
}
function setNames(v){ var o={}; N.a=v.split(/[\n,;]+/).map(function(s){ return s.trim().slice(0,30); }).filter(function(s){ if(!s||o[s]) return false; o[s]=1; return true; }).slice(0,30); left=N.a.slice(); K.put("gsNames1",N); ang=0; wheel(); }
function groups(){ var a=K.shuffle(N.a), k=Math.max(1,Math.floor(a.length/S.size)), g=[], i; for(i=0;i<k;i++) g.push([]); a.forEach(function(x,j){ g[j%k].push(x); }); $("gsGo2").innerHTML=g.map(function(x,j){ return '<li><b>Gruppe '+(j+1)+'</b> '+x.map(esc).join(", ")+'</li>'; }).join(""); }

/* ---------- Gesprächsblatt ---------- */
var SH=null;
function sheet(){
  var l=[], ids={}, M=S.mix==="q"?["frage"]:S.mix==="d"?["frage","frage","pro"]:["frage","frage","pro","oder","rolle"], i=0;
  while(l.length<S.n&&i++<400){ var c=make(M[l.length%M.length],{}); if(!ids[c.id]){ ids[c.id]=1; l.push(c); } }
  SH={t:Z.name,l:l}; show();
}
function line(c){ return c.w==="oder"?["Which one is better: "+c.en+"? Why?","Was ist besser: "+c.de+"? Warum?"]:c.w==="pro"?["Agree or disagree? “"+c.en+"”","Zustimmen oder widersprechen? „"+c.de+"“"]:c.w==="rolle"?["Role-play: "+c.en,"Rollenspiel: "+c.de]:[c.en,c.de]; }
function show(){ $("gsSh").innerHTML=!SH?"":'<h3>'+esc(SH.t)+'</h3><ol>'+SH.l.map(function(c){ var x=line(c); return '<li><span lang="en">'+esc(x[0])+'</span>'+(S.de&&x[1]?'<small>'+esc(x[1])+'</small>':"")+'</li>'; }).join("")+'</ol>'; $("gsShA").hidden=!SH; }
function plain(){ return "Conversation Questions: "+SH.t+"\n\n"+SH.l.map(function(c,i){ var x=line(c); return (i+1)+". "+x[0]+(S.de&&x[1]?"\n   "+x[1]:""); }).join("\n"); }
function html(){ return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Conversation Questions</title><style>body{font:12pt/1.5 Calibri,Arial,sans-serif;margin:2cm;color:#111}h1{font-size:18pt;margin:0}h2{font-size:13pt;margin:4pt 0 14pt;color:#0E6F86}li{margin:0 0 10pt}small{display:block;color:#555;font-size:11pt}footer{margin-top:24pt;font-size:9.5pt;color:#555}</style></head><body><h1>Conversation Questions</h1><h2>'+esc(SH.t)+'</h2><ol>'+SH.l.map(function(c){ var x=line(c); return '<li>'+esc(x[0])+(S.de&&x[1]?'<br><small lang="de">'+esc(x[1])+'</small>':"")+'</li>'; }).join("")+'</ol><footer>Englischtrainer Online · www.englischtraineronline.com · CC BY-NC 4.0</footer></body></html>'; }
function word(){ var u=URL.createObjectURL(new Blob(["\ufeff"+html()],{type:"application/msword"})), a=document.createElement("a"); a.href=u; a.download="Gespraechsblatt-"+(Z.c||"gemischt")+".doc"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); },4000); }
function print(){ var f=document.createElement("iframe"); f.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0"; f.title="Druck"; document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(html()); f.contentDocument.close(); setTimeout(function(){ f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function(){ f.remove(); },60000); },150); }

/* ---------- Vollbild, Vorlesen, Adresse ---------- */
function full(on){ var s=$("gsStage"); if(on){ s.classList.add("gs-full"); document.documentElement.classList.add("gs-fs"); if(s.requestFullscreen) s.requestFullscreen().catch(function(){}); } else { s.classList.remove("gs-full"); document.documentElement.classList.remove("gs-fs"); if(document.fullscreenElement) document.exitFullscreen().catch(function(){}); } $("gsFs").innerHTML=on?"✕ Vollbild beenden":"⛶ Vollbild"; $("gsFs").setAttribute("aria-pressed",!!on); }
var SS=window.speechSynthesis;
function speak(){ if(!SS) return; SS.cancel(); var u=new SpeechSynthesisUtterance(C.w==="drei"?C.tr.map(function(t){ return t[0]; }).join(". ")+". "+C.tw[0]:C.en+(C.tw?". "+C.tw[0]:"")), v=SS.getVoices().filter(function(x){ return /^en[-_]US/i.test(x.lang); })[0]; u.lang="en-US"; if(v) u.voice=v; u.rate=.92; SS.speak(u); }
function url(){ var q=[]; if(Z.c) q.push("t="+encodeURIComponent(Z.c)); if(S.w!=="mix") q.push("w="+S.w); return "#gespraeche"+(q.length?"?"+q.join("&"):""); }
function link(){ try{ history.replaceState(null,"",url()); }catch(e){} }
function fromHash(){ var h=location.hash.split("?")[1]; if(!h) return false; var p=new URLSearchParams(h), t=p.get("t"), w=p.get("w"); if(t!=null) S.t=t; if(w&&W.some(function(x){ return x[0]===w; })) S.w=w; return true; }
function sel(){
  var a=Z.lf||(Z.area?"ra-"+AREA.indexOf(Z.area):""), G={}, h='<option value="">Alle Themen gemischt</option>';
  IX.l.forEach(function(g){ (G[g[2]]=G[g[2]]||[]).push('<option value="'+esc(g[0])+'">'+esc(g[0]+" · "+g[1])+'</option>'); });
  ["Lernfelder"].concat(Object.keys(G).filter(function(k){ return k!=="Lernfelder"; })).forEach(function(k){ h+='<optgroup label="'+esc(k)+'">'+G[k].join("")+'</optgroup>'; });
  h+='<optgroup label="IT-Recherche">'+AREA.map(function(x,i){ return '<option value="ra-'+i+'">'+esc(x)+'</option>'; }).join("")+'</optgroup>';
  $("gsA").innerHTML=h; $("gsA").value=a;
  $("gsB").innerHTML='<option value="">'+(a?"Alle Themen dieses Bereichs":"Zuerst einen Bereich wählen")+'</option>'+(Z.lf?LFN[Z.lf][3].map(function(t){ return '<option value="'+esc(Z.lf+"-"+t[0]+"-"+t[1])+'">'+esc(t[2])+'</option>'; }).join(""):Z.area?IX.r.filter(function(r){ return r[1]===Z.area; }).map(function(r){ return '<option value="r-'+esc(r[2])+'">'+esc(r[0])+'</option>'; }).join(""):""); $("gsB").disabled=!a; $("gsB").value=Z.title?Z.c:"";
}
function choose(c){ var me=Z=parse(c); S.t=Z.c; save(); sel(); link(); say(); stop(); return load().then(function(){ if(me!==Z) return; next(); return docLoad(); }); }
function anyTopic(){ var l=[].concat.apply([],IX.l.filter(function(g){ return Z.lf?g[0]===Z.lf:/^LF\d/.test(g[0]); }).map(function(g){ return g[3].map(function(t){ return g[0]+"-"+t[0]+"-"+t[1]; }); })); if(Z.area) l=IX.r.filter(function(r){ return r[1]===Z.area; }).map(function(r){ return "r-"+r[2]; }); return rnd(l.filter(function(x){ return x!==Z.c; })); }
function tools(){ $("gsW").innerHTML=W.map(function(w){ return '<button type="button" data-w="'+w[0]+'" aria-pressed="'+(S.w===w[0])+'" title="'+esc(w[2])+'">'+esc(w[1])+'</button>'; }).join(""); }

var css=document.createElement("style"); css.textContent=
 ".gs-stage{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;padding:18px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}.gs *{box-sizing:border-box}.gs [hidden]{display:none!important}"
+".gs-pick{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) auto auto;gap:10px;align-items:end}.gs .gs-pick select{margin:0}"
+".gs-w{display:flex;flex-wrap:wrap;gap:8px}.gs-w button{min-height:42px;padding:7px 15px;border:1px solid var(--line);border-radius:999px;background:var(--bg);color:var(--text);font:500 15px var(--body);cursor:pointer}.gs-w button:hover{border-color:var(--accent)}.gs-w button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}"
+".gs-card{display:flex;flex-direction:column;min-height:330px;padding:18px 22px;border:2px solid var(--accent);border-radius:14px;background:var(--bg)}.gs-tag{display:flex;flex-wrap:wrap;gap:4px 14px;margin:0!important;font-size:14.5px;color:var(--muted)}.gs-tag b{color:var(--accent)}"
+".gs-m{flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:16px 0;text-align:center}.gs-m p{margin:0 auto}.gs-q{max-width:34ch;font:600 clamp(23px,3.1vw,36px)/1.3 var(--display);text-wrap:balance;overflow-wrap:break-word}.gs-q.s{max-width:52ch;font-size:clamp(19px,2.2vw,26px);line-height:1.42}.gs-k{color:var(--muted);font-size:16px}.gs-d{max-width:62ch;color:var(--muted);font-size:17px;line-height:1.5}"
+".gs-tw{max-width:60ch;padding:9px 16px;border-radius:10px;background:var(--surface2);font-size:17px}.gs-or{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:14px;align-items:center}.gs-or p{width:100%;height:100%;display:grid;place-items:center;padding:20px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:600 clamp(18px,2.2vw,26px)/1.35 var(--display)}.gs-or b{color:var(--accent);font-size:18px}"
+".gs-no{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center}.gs-no span{color:var(--muted)}.gs-no i{padding:3px 12px;border:1px solid var(--bad,#FF8A80);border-radius:999px;font-style:normal;font-size:16px;text-decoration:line-through;text-decoration-color:var(--bad,#FF8A80)}.gs-sol summary{display:inline-flex;align-items:center;min-height:40px;color:var(--accent);cursor:pointer}.gs-sol p{max-width:62ch;margin:4px auto 0}"
+".gs-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.gs-3 p{width:100%;padding:20px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);font:600 clamp(17px,2vw,24px)/1.3 var(--display);overflow-wrap:anywhere}.gs-3 small{display:block;margin-top:5px;color:var(--muted);font:400 15px var(--body)}"
+".gs-ex,.gs-who{margin:0 0 6px!important;padding:10px 16px;border-radius:10px;background:var(--surface2);text-align:center;font-size:18px}.gs-ex small{display:block;color:var(--muted);font-size:15px}.gs-ex b{color:var(--accent)}.gs-who b{font-size:22px;color:var(--accent)}"
+".gs-act{display:flex;flex-wrap:wrap;gap:9px}.gs-act .key{min-width:190px;font-size:17px}.gs-t{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding-top:12px;border-top:1px solid var(--line)}.gs-t output{min-width:3.4ch;font:600 30px/1 var(--mono,monospace);font-variant-numeric:tabular-nums}.gs-t output.low{color:var(--warn,#FFA53D)}.gs .gs-t select{width:auto;margin:0}.gs-t .nk-bar{flex:1 1 120px}.gs-t .nk-ck,.gs-o .nk-ck{padding:0;align-items:center}.gs-t .nk-ck input,.gs-o .nk-ck input{margin:0}"
+".gs-f{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:space-between;font-size:14.5px;color:var(--muted);min-height:22px}.gs-f span:last-child{color:var(--text)}"
+".gs-h{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 28px}.gs-h h3{margin:0 0 4px!important;font-size:15px!important;color:var(--accent)}.gs-h ul{margin:0;padding:0;list-style:none}.gs-h li{padding:5px 0;border-top:1px solid var(--line)}.gs-h li:first-child{border:0}.gs-h small{color:var(--muted);font-size:14.5px}"
+".gs-doc{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between;margin:14px 0 26px;padding:14px 18px;border:1px solid var(--line);border-radius:12px;min-height:66px}.gs-doc p{flex:1 1 380px;max-width:86ch;margin:0}.gs-ln{min-height:40px;padding:4px 0;border:0;background:none;color:var(--accent);font:500 15px var(--body);text-decoration:underline;cursor:pointer}"
+".gs-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}.gs-wh{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:16px;align-items:start}.gs-wh svg{display:block;width:100%;height:auto}#gsRot{transform-box:view-box;transform-origin:100px 100px}.gs-nw{display:grid;place-items:center;aspect-ratio:1;padding:20px;border:2px dashed var(--line);border-radius:50%;text-align:center;color:var(--muted)}.gs-win{min-height:38px;margin:8px 0 0!important;text-align:center;font:600 24px/1.3 var(--display);color:var(--accent);overflow-wrap:anywhere}.gs-gl{margin:12px 0 0;padding:0;list-style:none}.gs-gl li{padding:7px 0;border-top:1px solid var(--line)}.gs-gl b{margin-right:8px;color:var(--accent)}"
+".gs-o{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0 0}.gs .gs-o select{width:auto;max-width:100%;margin:0}.gs-sh ol{margin:8px 0 14px;padding-left:28px;line-height:1.5}.gs-sh li{padding:4px 0}.gs-sh small{display:block;color:var(--muted);font-size:14.5px}"
+".gs-full{position:fixed;inset:0;z-index:9000;overflow:auto;border:0;border-radius:0;align-content:start;grid-template-rows:auto auto minmax(min-content,1fr);padding:16px clamp(16px,3vw,48px)}.gs-full .gs-q{font-size:clamp(28px,4vw,58px);max-width:30ch}.gs-full .gs-q.s{font-size:clamp(22px,2.9vw,38px);max-width:54ch}.gs-full .gs-d,.gs-full .gs-tw,.gs-full .gs-ex{font-size:clamp(18px,1.8vw,25px)}.gs-full .gs-or p,.gs-full .gs-3 p{font-size:clamp(22px,2.8vw,38px)}html.gs-fs{overflow:hidden}"
+".gs button:focus-visible,.gs select:focus-visible,.gs summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}"
+"@media(max-width:1000px){.gs-2{grid-template-columns:minmax(0,1fr)}.gs-pick{grid-template-columns:repeat(2,minmax(0,1fr))}}"
+"@media(max-width:620px){.gs-stage{padding:12px}.gs-pick,.gs-h,.gs-wh,.gs-3{grid-template-columns:minmax(0,1fr)}.gs-wh>div:last-child{max-width:260px;margin:0 auto;width:100%}.gs-card{padding:14px}.gs-or{grid-template-columns:minmax(0,1fr);gap:8px}.gs-or b{text-align:center}.gs-act .key{flex:1 1 100%}.gs-act .nk-b{flex:1 1 auto;padding:9px 12px}.gs-3 p{padding:12px}}";

function build(){
  root.innerHTML='<div class="gs-stage" id="gsStage"><div class="gs-pick"><label>Bereich<select id="gsA"></select></label><label>Thema<select id="gsB"></select></label><button type="button" class="nk-b" data-a="topic">🎲 Zufallsthema</button><button type="button" class="nk-b" id="gsFs" data-a="full" aria-pressed="false">⛶ Vollbild</button></div>'
  +'<div class="gs-w" id="gsW" role="group" aria-label="Werkzeug"></div><div class="gs-card" id="gsCard" aria-live="polite"></div>'
  +'<div class="gs-act"><button type="button" class="nk-b key" data-a="next">🎲 Nächste Karte</button><button type="button" class="nk-b" data-a="nf" title="Zufällige Rückfrage, damit das Gespräch weitergeht">🎲 Nachfrage</button><button type="button" class="nk-b" data-a="au" title="Zufällige Zusatzaufgabe für die Person, die spricht">🎲 Sprechauftrag</button><button type="button" class="nk-b" id="gsSide" data-a="side" hidden>🎲 Seite auslosen</button><button type="button" class="nk-b" id="gsP" data-a="who" hidden>🎲 Wer ist dran?</button><button type="button" class="nk-b" id="gsDe" data-a="de" aria-pressed="false">Deutsch</button>'+(SS?'<button type="button" class="nk-b" data-a="say">Vorlesen</button>':"")+'<button type="button" class="nk-b" data-a="copy">Kopieren</button><button type="button" class="nk-b" id="gsHb" data-a="help" aria-expanded="false" aria-controls="gsHelp">Sprechhilfe</button><a class="nk-b" id="gsIdee" target="_blank" rel="noopener" title="Übersetzung, Ideen und Wendungen bei Duck.ai (kostenlos, ohne Anmeldung)">Ideen holen ↗</a><button type="button" class="nk-b" id="gsOk" data-a="ok">Besprochen (+5)</button></div>'
  +'<div class="gs-h" id="gsHelp" hidden></div>'
  +'<div class="gs-t"><output id="gsTime" aria-label="Restzeit">1:00</output><button type="button" class="nk-b" id="gsGo" data-a="go">Start</button><select id="gsSec" aria-label="Sprechzeit">'+[20,30,60,90,120,180,300].map(function(s){ return '<option value="'+s+'">'+(s<60?s+" Sekunden":s===60?"1 Minute":s===90?"1,5 Minuten":s/60+" Minuten")+'</option>'; }).join("")+'</select><div class="nk-bar" aria-hidden="true"><i id="gsBar"></i></div><label class="nk-ck"><input type="checkbox" id="gsAuto">Automatisch weiter</label></div>'
  +'<div class="gs-f"><span id="gsN"></span><span id="gsMsg" role="status"></span></div></div>'
  +'<div class="gs-doc" id="gsDoc"></div>'
  +'<div class="gs-2"><section class="nk-p" aria-labelledby="gsH1"><h2 id="gsH1">Wer spricht?</h2><div class="gs-wh"><div><label>Namen<small>Ein Name pro Zeile, höchstens 30. Die Namen bleiben nur in diesem Browser.</small><textarea id="gsNames" rows="7" spellcheck="false" autocomplete="off"></textarea></label><div class="gs-o"><label class="nk-ck"><input type="checkbox" id="gsOnce">Jede Person einmal pro Runde</label></div><div class="gs-o"><button type="button" class="nk-b key" id="gsSpin" data-a="spin">Glücksrad drehen</button></div><div class="gs-o"><select id="gsSize" aria-label="Gruppengröße"><option value="2">2 pro Gruppe</option><option value="3">3 pro Gruppe</option><option value="4">4 pro Gruppe</option><option value="5">5 pro Gruppe</option></select><button type="button" class="nk-b" id="gsGrp" data-a="grp">Gruppen auslosen</button></div></div><div><div id="gsWh"></div><p class="gs-win" id="gsWin" role="status"></p></div></div><ul class="gs-gl" id="gsGo2"></ul></section>'
  +'<section class="nk-p gs-sh" aria-labelledby="gsH2"><h2 id="gsH2">Gesprächsblatt erstellen</h2><p>Eine zufällige Liste zum oben gewählten Thema, für Kleingruppen oder zum Ausdrucken. „Deutsch“ oben blendet die Übersetzungen ein.</p><div class="gs-o"><select id="gsCnt" aria-label="Anzahl">'+[5,10,15,20].map(function(x){ return '<option value="'+x+'">'+x+' Karten</option>'; }).join("")+'</select><select id="gsMix" aria-label="Mischung"><option value="q">Nur Fragen</option><option value="d">Fragen und Aussagen</option><option value="a">Fragen, Aussagen, Rollenspiele</option></select><button type="button" class="nk-b key" data-a="sheet">🎲 Blatt erstellen</button></div><div id="gsSh" aria-live="polite"></div><div class="gs-o" id="gsShA" hidden><button type="button" class="nk-b" data-a="shc">Kopieren</button><button type="button" class="nk-b" data-a="shw">Word</button><button type="button" class="nk-b" data-a="shp">Drucken / PDF</button></div></section></div>';
  $("gsSec").value=String(S.sec); if(!$("gsSec").value){ S.sec=60; $("gsSec").value="60"; } $("gsAuto").checked=!!S.auto; $("gsOnce").checked=!!S.once; $("gsSize").value=String(S.size); $("gsCnt").value=String(S.n); $("gsMix").value=S.mix; $("gsNames").value=N.a.join("\n"); left=N.a.slice();
  $("gsHelp").hidden=!S.help; $("gsHb").setAttribute("aria-expanded",!!S.help); tools(); wheel(); clock();
}
var ACT={
  next:function(){ next(); }, topic:function(){ choose(anyTopic()); }, full:function(){ full(!$("gsStage").classList.contains("gs-full")); },
  nf:function(){ extra={k:"Nachfrage:",r:other(B.g.nachfrage)}; card(); }, au:function(){ extra={k:"Sprechauftrag:",r:other(B.g.auftrag)}; card(); },
  side:function(){ var l=N.a.length>1?draw(2):null; who=l?'<b>'+esc(l[0])+'</b> ist dafür, <b>'+esc(l[1])+'</b> ist dagegen.':Math.random()<.5?'Deine Seite: <b>dafür</b> (<span lang="en">I agree</span>)':'Deine Seite: <b>dagegen</b> (<span lang="en">I disagree</span>)'; card(); wheel(); },
  who:function(){ who='<b>'+esc(draw(1)[0])+'</b> ist dran.'; card(); wheel(); },
  de:function(){ S.de=S.de?0:1; save(); card(); show(); }, say:speak, ok:doneIt, go:function(){ if(tm) stop(); else go(); },
  copy:function(b){ K.copy(line(C)[0]+(C.tw?"\n"+C.tw[0]:"")+(S.de&&C.de?"\n"+line(C)[1]:""),b); },
  help:function(b){ S.help=S.help?0:1; save(); $("gsHelp").hidden=!S.help; b.setAttribute("aria-expanded",!!S.help); },
  gja:function(){ S.g=1; save(); docLoad().then(function(){ if(docs().length) next(); }); }, gno:function(){ S.g=0; DOC={}; save(); say(); },
  spin:spinIt, grp:groups, sheet:sheet, shc:function(b){ K.copy(plain(),b); }, shw:word, shp:print
};
function other(l){ var r; do{ r=rnd(l); }while(extra&&extra.r===r); return r; }
K.start("gespraeche",function(){
  root=$("xGespraeche"); if(!root) return; document.head.appendChild(css); fromHash();
  Promise.all([K.json("gespraeche.json"),K.json("dialogthemen/index.json")]).then(function(d){
    B=d[0]; IX=d[1]; prep(); Z=parse(S.t); build();
    root.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.dataset.w){ S.w=b.dataset.w; save(); tools(); link(); next(); } else if(b.dataset.a&&ACT[b.dataset.a]) ACT[b.dataset.a](b); });
    root.addEventListener("change",function(e){ var i=e.target.id, v=e.target.value; if(i==="gsA") choose(v); else if(i==="gsB") choose(v||Z.lf||"ra-"+AREA.indexOf(Z.area)); else if(i==="gsSec"){ S.sec=+v; stop(); } else if(i==="gsAuto"){ S.auto=e.target.checked?1:0; } else if(i==="gsOnce"){ S.once=e.target.checked?1:0; left=N.a.slice(); wheel(); } else if(i==="gsSize") S.size=+v; else if(i==="gsCnt") S.n=+v; else if(i==="gsMix") S.mix=v; save(); });
    $("gsNames").addEventListener("input",function(){ setNames(this.value); });
    document.addEventListener("fullscreenchange",function(){ if(!document.fullscreenElement&&$("gsStage").classList.contains("gs-full")) full(false); });
    document.addEventListener("keydown",function(e){ if(root.closest(".page").hidden||e.ctrlKey||e.metaKey||e.altKey) return; if(e.key==="Escape"&&$("gsStage").classList.contains("gs-full")){ full(false); return; } if(e.key===" "&&(e.target===document.body||e.target===document.documentElement)){ e.preventDefault(); next(); } });
    choose(S.t);
  }).catch(function(x){ if(window.console) console.error(x); root.innerHTML='<p class="empty">Die Karten konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
},function(){ if(B&&fromHash()){ var c=parse(S.t).c; tools(); if(c!==Z.c) choose(c); else next(); } });
window.addEventListener("hashchange",function(){ if(root&&$("gsStage")&&location.hash.slice(1).split("?")[0]!=="gespraeche"){ full(false); stop(); if(SS) SS.cancel(); } });
})();
