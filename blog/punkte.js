/* Blog: zweisprachiges Lernmaterial mit Punkten (30.12.2026, Wunsch von Kip). Englisch ist die Zielsprache, Deutsch hilft.
   Was diese Datei aus einer Beitragsseite macht (ohne JavaScript bleiben Text, Wortliste, Satzliste und "Lösung zeigen" lesbar):
   - Deutsche Hilfe zum Text: <details class="bde"> mit der deutschen Fassung wird Absatz für Absatz unter den englischen Text gelegt (Knopf "DE" je Absatz, Schalter für alles).
   - Deutsche Hilfe zu den Gesprächsfragen: ol.talk li[data-de] bekommt denselben Knopf.
   - Stationen mit Punkten, je Beitrag (data-id):
       v  Wörter zuordnen   .bv  > dl.voc                5 Punkte je Paar
       g  Lückentext        .bk  > ol.bks (Wort in <b>)  10 Punkte je Satz
       s  Satzbau           .bk  > ol.bks (ohne data-nb) 10 Punkte je Satz
       q  Quiz              .bq  > ol.qs                 10 Punkte je Frage (mit Knopf „Sofa-Modus“: sofaRow)
     Einmal-Regel (31.12.2026, geloest.js): Jede Aufgabe gibt nur einmal Punkte (erste richtige Antwort beim ersten Versuch) und wird danach nicht mehr gezeigt.
     Der Stand je Station ist die Zahl der gelösten Aufgaben. Ist alles gelöst, gibt es „Ohne Punkte wiederholen“.
   - Lernpfad: Leiste über dem Text mit Punktestand und Sprung zu jeder Station.
   Speicher: blogProg1 {v,g,s,q: {Beitrag: beste Zahl}, m: {Beitrag: mögliche Punkte}, n: alt (Zahl der Quizfragen)}. Reist im Fortschritts-Code mit (gateway/progress.js)
   und zählt für die Rangliste (Zeile blogProg1 in rangliste.js: dieselben Punktwerte wie PT hier). Beitrag = Name des Ordners; bei selbst erstellten Beiträgen der Code ohne Zufallsteil.
   Aufbau der Seite: tools/blog_pages.py und blog/gen/gen.js. Übersicht: Punktestand und ein Zeichen an jedem Beitrag (li[data-p] = mögliche Punkte). Klassen: "bq-", "bv-", "bk-", "bx-". */
(function(){
"use strict";
var D=document, KEY="blogProg1", ABC="ABCDEF", ORD=["v","g","s","q"], PT={v:5,g:10,s:10,q:10}, NAME={v:"Wörter zuordnen",g:"Lückentext",s:"Satzbau",q:"Quiz"};
function ob(o){ return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }
function get(){ var o; try{ o=ob(JSON.parse(localStorage.getItem(KEY)||"null")); }catch(e){ o={}; } ORD.concat(["m","n"]).forEach(function(k){ o[k]=ob(o[k]); }); return o; }
function put(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} D.dispatchEvent(new CustomEvent("bqchange")); }
function pts(o,id){ var p=0; ORD.forEach(function(k){ p+=(+o[k][id]||0)*PT[k]; }); return p; }
function max(o,id){ return +o.m[id]||(+o.n[id]||0)*PT.q; }
function sum(){ var o=get(), ids={}, p=0, k=0, f=0; Object.keys(o.m).concat(Object.keys(o.n)).forEach(function(id){ ids[id]=1; }); Object.keys(ids).forEach(function(id){ var m=max(o,id), x=Math.min(m,pts(o,id)); if(!m) return; p+=x; k++; if(x>=m) f++; }); return {p:p,k:k,f:f}; }
function el(tag,cls,html){ var x=D.createElement(tag); if(cls) x.className=cls; if(html!=null) x.innerHTML=html; return x; }
function esc(t){ return String(t).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function mix(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function btn(cls,html){ var b=el("button",cls,html); b.type="button"; return b; }

/* ---------- ein Beitrag: Stand der Stationen ---------- */
function DN(){ return window.GWDone; }
var ALL=[];   /* alle Stationen dieser Seite, für die Zeile „gelöst / offen“ (seitenpunkte.js) */
function Entry(id){ this.id=id; this.st=[]; this.max=0; }
Entry.prototype.key=function(k,a,b){ var d=DN(); return d?d.id("bl "+this.id+" "+k+" "+a,b):""; };
function gone(key){ var d=DN(); return !!d&&!!key&&d.has(key); }
Entry.prototype.track=function(k,n,box){
  var E=this, run=0, T={k:k,n:n,box:box,E:E,
    best:function(){ return Math.min(n,+get()[k][E.id]||0); },
    run:function(){ return run; }, reset:function(){ run=0; },
    touch:function(){ var o=get(); if(o.m[E.id]!==E.max){ o.m[E.id]=E.max; put(o); } },
    hit:function(key){ run++; var o=get(), d=DN(), more; if(d&&key){ more=d.add(key); if(more) o[k][E.id]=Math.min(n,(+o[k][E.id]||0)+1); } else { more=run>(+o[k][E.id]||0); if(more) o[k][E.id]=run; } o.m[E.id]=E.max; put(o); return more; }};
  E.st.push(T); ALL.push(T); E.max+=n*PT[k]; return T;
};
/* Kasten am Ende einer Station */
/* Meilensteine (meilensteine/meilen.js): Jede Übung, die bis zum Ende gemacht ist, steht in gwDone1 als "b-<Beitrag>/<v|g|s|q>": [Tag, richtig, möglich].
   Sind alle Übungen eines Beitrags da (auch aus früheren Besuchen), kommt der Beitrag selbst dazu: "b-<Beitrag>". Nur der zählt auf der Seite Meilensteine. */
function milestone(E,T){
  try{
    var o=ob(JSON.parse(localStorage.getItem("gwDone1")||"null")), day=Math.floor(Date.now()/864e5), ok=0, n=0, all=true;
    o["b-"+E.id+"/"+T.k]=[day,T.best(),T.n];
    E.st.forEach(function(x){ var a=o["b-"+E.id+"/"+x.k]; if(!Array.isArray(a)) all=false; ok+=x.best(); n+=x.n; });
    if(all&&n) o["b-"+E.id]=[day,ok,n];
    localStorage.setItem("gwDone1",JSON.stringify(o));
  }catch(e){}
}
/* shown = so viele Aufgaben wurden in diesem Durchgang gestellt (gelöste fehlen); left = so viele sind noch offen; again(free) */
function finish(end,T,what,again,shown,left){
  if(T.E&&shown!==0) milestone(T.E,T);   /* shown===0: nur die Anzeige „Alles gelöst“ beim Öffnen, der Meilenstein steht schon */
  var b=T.best(), n=T.n, p=PT[T.k], d=DN(), t=shown?'<p><b>'+T.run()+' von '+shown+' '+what+'</b>'+(T.run()===shown?" – alles gewusst!":"")+'</p>':'<p><b>Alles gelöst!</b></p>';
  if(!d){ left=b>=n?0:1; }
  t+='<p class="hint">'+(!left?"Du hast alle Aufgaben dieser Übung gelöst. Jede Aufgabe gibt nur einmal Punkte.":"Gelöst: "+(n-left)+" von "+n+". Die gelösten Aufgaben kommen nicht wieder, die offenen kannst du noch einmal versuchen (mit Punkten).")+(window.GWRang?" Die Punkte zählen auch für die Rangliste (Pokal unten in der Mitte).":"")+'</p>';
  end.innerHTML=t; var m=el("div","mat"), a=btn("btn",!left?"Ohne Punkte wiederholen":"Offene Aufgaben noch einmal"); a.addEventListener("click",function(){ again(!left); }); m.appendChild(a); end.appendChild(m); end.hidden=false;
}
function endBox(box){ var e=el("div","bq-end"); e.hidden=true; e.setAttribute("role","status"); box.appendChild(e); return e; }

/* ---------- Auswahlfragen: Quiz und Lückentext ---------- */
function choice(box,Q,T){
  var done=0, shown=0, free=false, end=endBox(box);
  function open(){ return Q.filter(function(q){ return !gone(q.key); }).length; }
  function lay(){ done=0; shown=0; Q.forEach(function(q){ var hide=!free&&gone(q.key); q.li.hidden=hide; q.done=hide; if(!hide) shown++; }); if(!shown) finish(end,T,"richtig",reset,0,0); }
  Q.forEach(function(q){
    q.fb=el("p","bq-fb"); q.fb.hidden=true; q.fb.setAttribute("role","status"); q.li.appendChild(q.fb);
    q.btn.forEach(function(b,i){ b.addEventListener("click",function(){ answer(q,i); }); });
  });
  function answer(q,i){
    if(q.done) return; q.done=true; done++;
    var ok=i===q.a, more=false;
    q.btn.forEach(function(b,k){ b.disabled=true; if(k===q.a) b.classList.add("ok"); else if(k===i) b.classList.add("no"); });
    if(ok) more=free?false:T.hit(q.key); else T.touch();
    q.fb.className="bq-fb "+(ok?"ok":"no");
    q.fb.innerHTML='<b>'+(ok?"Richtig!"+(more?" +"+PT[T.k]+" Punkte":""):"Leider falsch. Richtig ist: "+esc(q.name)+".")+'</b>';
    if(q.ex){ q.fb.appendChild(D.createTextNode(" ")); q.fb.appendChild(q.ex.cloneNode(true)); }
    q.fb.hidden=false; if(q.show) q.show(true);
    if(done===shown) finish(end,T,"richtig",reset,shown,open());
  }
  function reset(fr){
    free=fr===true; T.reset(); end.hidden=true; end.innerHTML="";
    Q.forEach(function(q){ q.fb.hidden=true; q.fb.innerHTML=""; if(q.show) q.show(false); q.btn.forEach(function(b){ b.disabled=false; b.classList.remove("ok","no"); }); });
    lay(); var f=Q.filter(function(q){ return !q.li.hidden; })[0]; if(f){ f.btn[0].focus(); f.li.scrollIntoView({block:"center"}); }
  }
  lay();
}
function quiz(box,E){
  var ol=box.querySelector("ol.qs"); if(!ol) return;
  var Q=[].map.call(ol.children,function(li){
    var det=li.querySelector("details"), b=det&&det.querySelector("p b"), a=b?ABC.indexOf(b.textContent.trim()):-1;
    return {li:li,det:det,a:a,name:ABC.charAt(a),ex:det&&det.querySelector("p span"),ops:[].slice.call(li.querySelectorAll(".op>li"))};
  });
  Q.forEach(function(q){ var p=q.li.querySelector("p"), o=q.ops[q.a]; q.key=E.key("q",p?p.textContent:"",o?o.textContent:""); });
  if(!Q.length||Q.some(function(q){ return q.a<0||q.a>=q.ops.length||!q.det; })) return;   /* unbekannter Aufbau: alte Ansicht mit "Lösung zeigen" lassen */
  var list=Q.map(function(q){ var p=q.li.querySelector("p"); return {q:p?p.innerHTML:"",o:q.ops.map(function(o){ var c=o.cloneNode(true), f=c.firstElementChild; if(f&&f.tagName==="B") c.removeChild(f); return c.innerHTML.trim(); }),a:q.a,e:q.ex?q.ex.innerHTML:"",h:1}; });
  Q.forEach(function(q){ q.det.hidden=true; q.btn=q.ops.map(function(o){ var b=btn("bq-o",o.innerHTML); o.textContent=""; o.appendChild(b); return b; }); });
  choice(box,Q,E.track("q",Q.length,box));
  sofaRow(box,ol,list);
}
/* Sofa-Modus (31.12.2026): die Quizfragen des Beitrags laufen von selbst, 12 Sekunden Frage, 12 Sekunden Auflösung. Punkte gibt es nur für die Zeit (10 je 5 Minuten, rangliste.js).
   Dafür wird das Spiel der Quiz-Seite erst beim Klick geladen (quiz/quiz.css, quiz/quiz.js: GWQuizGen.sofa). Ein Beitrag hat kein nächstes Set: nach der letzten Frage beginnt es neu gemischt. */
var sofaWait=null;
function sofaNeed(){
  if(window.GWQuizGen&&window.GWQuizGen.sofa) return Promise.resolve(); if(sofaWait) return sofaWait;
  if(!D.querySelector('link[href*="quiz/quiz.css"]')){ var l=D.createElement("link"); l.rel="stylesheet"; l.href="quiz/quiz.css"; D.head.appendChild(l); }
  return sofaWait=new Promise(function(ok,no){ var x=D.createElement("script"); x.src="quiz/quiz.js"; x.onload=function(){ ok(); }; x.onerror=function(){ sofaWait=null; if(x.parentNode) x.parentNode.removeChild(x); no(); }; D.body.appendChild(x); });
}
function sofaRow(box,ol,list){
  var row=el("div","mat bq-sofa"), b=btn("btn",'<span aria-hidden="true">🛋</span> Sofa-Modus'), note=el("span","bq-sofan"), host=el("div","bq-sofah"), h=D.querySelector("h1");
  b.title="Die Fragen laufen von selbst: 12 Sekunden Frage, 12 Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte"; note.setAttribute("role","status");
  row.appendChild(b); row.appendChild(note); ol.parentNode.insertBefore(row,ol); ol.parentNode.insertBefore(host,ol);
  b.addEventListener("click",function(){
    note.textContent="Der Sofa-Modus wird geladen …";
    sofaNeed().then(function(){
      var G=window.GWQuizGen, end=box.querySelector(".bq-end"), was=end?end.hidden:true; note.textContent="";
      ol.hidden=true; row.hidden=true; if(end) end.hidden=true;
      G.sofa(host,{title:h?h.textContent:D.title,kick:"Blog · Quiz · "+list.length+" Fragen",en:!!h&&h.lang==="en",qs:G.make(list)},function(){ host.innerHTML=""; ol.hidden=false; row.hidden=false; if(end) end.hidden=was; });
      host.scrollIntoView({block:"nearest"});
    },function(){ note.textContent="Der Sofa-Modus konnte nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal."; });
  });
}

/* ---------- Wichtige Sätze: Lückentext und Satzbau ---------- */
function sentences(box,E){
  var src=box.querySelector("ol.bks"); if(!src) return;
  var S=[].map.call(src.children,function(li){
    var en=li.querySelector('[lang="en"]'), de=li.querySelector('[lang="de"]'), b=en&&en.querySelector("b"); if(!en) return null;
    return {en:en.textContent.replace(/\s+/g," ").trim(),de:de?de.textContent.trim():"",gap:b?b.textContent.trim():"",html:en.innerHTML,nb:li.hasAttribute("data-nb")};
  }).filter(Boolean);
  var G=S.filter(function(s){ return s.gap; }), B=S.filter(function(s){ var n=s.en.split(" ").length; return !s.nb&&n>=4&&n<=14; });
  if(G.length<3) G=[]; if(B.length<2) B=[];
  if(!G.length&&!B.length) return;
  var keep=el("details","bk-all"); keep.appendChild(el("summary","","Alle Sätze zum Nachlesen (Englisch und Deutsch)")); src.parentNode.insertBefore(keep,src); keep.appendChild(src);
  if(G.length){
    var gb=el("div","bk-g"); gb.appendChild(el("h3","bx-h","Lückentext <small>"+PT.g+" Punkte je Satz</small>")); gb.appendChild(el("p","hint","Welches Wort fehlt? Der deutsche Satz hilft dir."));
    var ol=el("ol","qs"), bank=G.map(function(s){ return s.gap; }).filter(function(w,i,a){ return a.indexOf(w)===i; });
    var Q=G.map(function(s){
      var li=el("li"), q=el("p","q"); q.lang="en";
      var shown=s.html.replace(/<b>[\s\S]*?<\/b>/,'<span class="bk-b">_____</span>'); q.innerHTML=shown; li.appendChild(q);
      if(s.de){ var d=el("p","bk-de"); d.lang="de"; d.textContent=s.de; li.appendChild(d); }
      var ops=mix([s.gap].concat(mix(bank.filter(function(w){ return w!==s.gap; })).slice(0,3))), ul=el("ul","op"); ul.lang="en";
      var bs=ops.map(function(w){ var o=el("li"), b=btn("bq-o",esc(w)); o.appendChild(b); ul.appendChild(o); return b; }); li.appendChild(ul); ol.appendChild(li);
      return {li:li,btn:bs,a:ops.indexOf(s.gap),name:s.gap,key:E.key("g",s.en,s.gap),show:function(on){ q.innerHTML=on?s.html.replace(/<b>/,'<b class="bk-b on">'):shown; }};
    });
    gb.appendChild(ol); box.insertBefore(gb,keep); choice(gb,Q,E.track("g",Q.length,gb));
  }
  if(B.length) build(box,keep,B,E);
}
function build(box,keep,B,E){
  var sb=el("div","bk-s"); sb.appendChild(el("h3","bx-h","Satzbau <small>"+PT.s+" Punkte je Satz</small>")); sb.appendChild(el("p","hint","Tippe die Wörter in der richtigen Reihenfolge an. Ein Wort in deinem Satz tippst du an, um es zurückzulegen."));
  var ol=el("ol","qs"), T=E.track("s",B.length,sb), done=0, shown=0, end;
  function open(){ return B.filter(function(s){ return !gone(E.key("s",s.en,"s")); }).length; }
  function again(fr){ T.reset(); end.hidden=true; make(fr===true); ol.scrollIntoView({block:"center"}); }
  function make(free){
    ol.innerHTML=""; done=0; shown=0;
    B.forEach(function(s){
      var key=E.key("s",s.en,"s"); if(!free&&gone(key)) return; shown++;
      var li=el("li"), words=s.en.split(" "), order=mix(words.map(function(w,i){ return i; })), tries=0, fin=false;
      if(words.length>1&&order.every(function(x,i){ return x===i; })) order.push(order.shift());
      var d=el("p","q bk-q"); if(s.de){ d.lang="de"; d.textContent=s.de; } else d.textContent="Bilde einen richtigen Satz."; li.appendChild(d);
      var line=el("p","bk-l"), pool=el("p","bk-p"), row=el("div","mat"), chk=btn("btn key","Prüfen"), clr=btn("btn","Zurücksetzen"), sol=btn("btn","Lösung zeigen"), fb=el("p","bq-fb");
      line.lang="en"; pool.lang="en"; line.setAttribute("aria-label","Dein Satz"); fb.hidden=true; fb.setAttribute("role","status"); sol.hidden=true;
      var chips=order.map(function(i){ var c=btn("bk-w",esc(words[i])); c.addEventListener("click",function(){ if(fin) return; (c.parentNode===pool?line:pool).appendChild(c); fb.hidden=true; }); pool.appendChild(c); return c; });
      function close(ok,more){
        fin=true; done++; chk.disabled=clr.disabled=true; sol.hidden=true; line.textContent=s.en; line.classList.add(ok?"ok":"no"); pool.hidden=true;
        fb.className="bq-fb "+(ok?"ok":"no"); fb.innerHTML='<b>'+(ok?"Richtig!"+(more?" +"+PT.s+" Punkte":""):"Das ist die Lösung.")+'</b>'; fb.hidden=false;
        if(done===shown) finish(end,T,"beim ersten Prüfen richtig",again,shown,open());
      }
      chk.addEventListener("click",function(){
        if(pool.children.length){ fb.className="bq-fb no"; fb.innerHTML="<b>Es fehlen noch Wörter.</b> Benutze alle Wörter."; fb.hidden=false; return; }
        tries++; var got=[].map.call(line.children,function(c){ return c.textContent; }).join(" ");
        if(got===s.en){ close(true,tries===1&&!free?T.hit(key):false); return; }
        T.touch(); fb.className="bq-fb no"; fb.innerHTML="<b>Noch nicht richtig.</b> Stelle die Wörter um und prüfe noch einmal (ohne Punkte), oder sieh dir die Lösung an."; fb.hidden=false; sol.hidden=false;
      });
      clr.addEventListener("click",function(){ chips.forEach(function(c){ pool.appendChild(c); }); fb.hidden=true; });
      sol.addEventListener("click",function(){ close(false,false); });
      row.appendChild(chk); row.appendChild(clr); row.appendChild(sol); li.appendChild(line); li.appendChild(pool); li.appendChild(row); li.appendChild(fb); ol.appendChild(li);
    });
  }
  sb.appendChild(ol); end=endBox(sb); box.insertBefore(sb,keep); make();
  if(!shown) finish(end,T,"beim ersten Prüfen richtig",again,0,0);
}

/* ---------- Wörter zuordnen ---------- */
function vocab(box,E){
  var dl=box.querySelector("dl.voc"); if(!dl) return;
  var P=[].map.call(dl.children,function(d){ var a=d.querySelector("dt"), b=d.querySelector("dd"); return a&&b?[a.textContent.trim(),b.textContent.trim()]:null; }).filter(Boolean);
  if(P.length<3) return;
  var keep=el("details","bk-all"); keep.appendChild(el("summary","","Wortliste zum Nachschlagen (Englisch = Deutsch)")); dl.parentNode.insertBefore(keep,dl); keep.appendChild(dl);
  var g=el("div","bv-g"), T=E.track("v",P.length,g), st=el("p","hint bv-s"), grid=el("div","bv-t"), end, rounds, r, miss, sel, left;
  st.setAttribute("role","status"); g.appendChild(el("h3","bx-h","Wörter zuordnen <small>"+PT.v+" Punkte je Paar</small>")); g.appendChild(st); g.appendChild(grid); end=endBox(g); box.insertBefore(g,keep);
  function vkey(i){ return E.key("v",P[i][0],P[i][1]); }
  function open(){ return P.filter(function(p,i){ return !gone(vkey(i)); }).length; }
  var free=false, shown=0;
  function start(fr){
    free=fr===true;
    var use=P.map(function(p,i){ return i; }).filter(function(i){ return free||!gone(vkey(i)); });
    if(!use.length){ grid.innerHTML=""; st.textContent=""; T.reset(); shown=0; finish(end,T,"Paare beim ersten Versuch richtig",start,0,0); return; }
    if(use.length<3) mix(P.map(function(p,i){ return i; }).filter(function(i){ return use.indexOf(i)<0; })).slice(0,3-use.length).forEach(function(i){ use.push(i); });   /* zu wenige offene Paare: mit gelösten auffüllen (die geben keine Punkte) */
    shown=use.length;
    var ix=mix(use), k=Math.ceil(ix.length/5), size=Math.ceil(ix.length/k); rounds=[]; while(ix.length) rounds.push(ix.splice(0,size));
    if(rounds.length>1&&rounds[rounds.length-1].length<2){ var last=rounds.pop(); rounds[rounds.length-1]=rounds[rounds.length-1].concat(last); }
    r=0; miss={}; T.reset(); end.hidden=true; round();
  }
  function say(t){ st.innerHTML=(rounds.length>1?"<b>Runde "+(r+1)+" von "+rounds.length+".</b> ":"")+t; }
  function round(){
    var ix=rounds[r]; grid.innerHTML=""; sel=null; left=ix.length;
    var a=el("div","bv-c"), b=el("div","bv-c"); a.lang="en"; b.lang="de";
    mix(ix).forEach(function(i){ a.appendChild(card(i,0)); }); mix(ix).forEach(function(i){ b.appendChild(card(i,1)); });
    grid.appendChild(a); grid.appendChild(b); say("Tippe ein englisches Wort an und dann die deutsche Bedeutung.");
  }
  function card(i,side){ var c=btn("bv-w",esc(P[i][side])); c.bvI=i; c.bvS=side; c.addEventListener("click",function(){ pick(c); }); return c; }
  function pick(c){
    if(c.disabled) return;
    if(!sel||sel.bvS===c.bvS){ if(sel) sel.classList.remove("on"); sel=sel===c?null:c; if(sel) sel.classList.add("on"); return; }
    var o=sel; sel=null; o.classList.remove("on");
    if(o.bvI===c.bvI){
      var more=false; if(miss[c.bvI]||free) T.touch(); else more=T.hit(vkey(c.bvI));
      [o,c].forEach(function(x){ x.classList.add("ok"); x.disabled=true; }); left--;
      say("<b class='ok'>Richtig!"+(more?" +"+PT.v+" Punkte":"")+"</b> "+esc(P[c.bvI][0])+" = "+esc(P[c.bvI][1]));
      if(!left) setTimeout(function(){ if(++r<rounds.length) round(); else { grid.innerHTML=""; st.textContent=""; finish(end,T,"Paare beim ersten Versuch richtig",start,shown,open()); } },900);
    } else {
      miss[o.bvI]=miss[c.bvI]=1; T.touch(); [o,c].forEach(function(x){ x.classList.add("no"); setTimeout(function(){ x.classList.remove("no"); },650); });
      say("<b class='no'>Das passt nicht zusammen.</b> Versuche es noch einmal (diese Paare bringen jetzt keine Punkte mehr).");
    }
  }
  start();
}

/* ---------- Deutsche Hilfe: Text Absatz für Absatz, Gesprächsfragen ---------- */
function deBtn(target,host,inline){
  var b=btn("bx-b","DE"); b.setAttribute("aria-expanded","false"); b.title="Deutsche Übersetzung zeigen oder verbergen"; b.setAttribute("aria-label","Deutsche Übersetzung");
  b.bxSet=function(on){ target.hidden=!on; b.setAttribute("aria-expanded",on); b.classList.toggle("on",on); };
  b.addEventListener("click",function(){ b.bxSet(target.hidden); });
  if(inline){ host.appendChild(D.createTextNode(" ")); host.appendChild(b); } else { var p=el("p","bx-r"); p.appendChild(b); host.parentNode.insertBefore(p,target); }
  return b;
}
function german(root){
  [].forEach.call(root.querySelectorAll("details.bde"),function(det){
    var art=det.previousElementSibling, src=det.querySelector("[lang=de]"); if(!art||!src||!art.classList.contains("post")||det.bxOn) return; det.bxOn=true;
    var A=[].slice.call(art.children), G=[].slice.call(src.children); if(!A.length||A.length!==G.length) return;   /* Aufbau passt nicht: die ganze Fassung bleibt aufklappbar */
    var all=[], heads=[];
    A.forEach(function(a,i){
      var g=G[i]; g.classList.add("bx-d"); g.lang="de"; g.hidden=true; art.insertBefore(g,a.nextSibling);
      if(/^H[2-6]$/.test(a.tagName)) heads.push(g); else if(a.tagName==="PRE"&&g.textContent===a.textContent) return; else all.push(deBtn(g,a,a.tagName==="P"));
    });
    det.parentNode.removeChild(det);
    var bar=el("p","bx-lang","<b>Deutsche Hilfe</b><span>Der Text ist auf Englisch. Tippe auf <i>DE</i> neben einem Absatz, wenn du die Übersetzung brauchst.</span>"), sw=btn("btn","Alles auf Deutsch einblenden"), on=false; sw.setAttribute("aria-pressed","false");
    sw.addEventListener("click",function(){ on=!on; sw.setAttribute("aria-pressed",on); sw.textContent=on?"Deutsch wieder ausblenden":"Alles auf Deutsch einblenden"; all.forEach(function(b){ b.bxSet(on); }); heads.forEach(function(h){ h.hidden=!on; }); });
    bar.appendChild(sw); art.parentNode.insertBefore(bar,art);
  });
  [].forEach.call(root.querySelectorAll("ol.talk>li[data-de]"),function(li){
    if(li.bxOn) return; li.bxOn=true; var g=el("span","bx-d bx-dt"); g.lang="de"; g.textContent=li.getAttribute("data-de"); g.hidden=true; deBtn(g,li,true); li.appendChild(g);
  });
}

/* ---------- Lernpfad: Leiste über dem Text ---------- */
function path(root,E){
  if(!E.st.length) return;
  var art=root.querySelector("article.post"), bar=el("div","bx-top"), head=el("p","bx-tt"), pr=el("div","bx-pr","<i></i>"), row=el("p","bx-st");
  bar.appendChild(head); bar.appendChild(pr); bar.appendChild(row);
  var chips=E.st.map(function(T){ var c=btn("bx-c",""); c.addEventListener("click",function(){ T.box.scrollIntoView({block:"start",behavior:"smooth"}); }); row.appendChild(c); return c; });
  function paint(){
    if(!D.body.contains(bar)){ D.removeEventListener("bqchange",paint); return; }
    var got=0; E.st.forEach(function(T,i){ var b=T.best()*PT[T.k], m=T.n*PT[T.k]; got+=b; chips[i].innerHTML=(b>=m?'<span aria-hidden="true">✓</span> ':'')+NAME[T.k]+' <small>'+b+'/'+m+'</small>'; chips[i].classList.toggle("ok",b>=m); });
    head.innerHTML='<b>Lernpfad</b><span>'+E.st.length+(E.st.length===1?' Übung':' Übungen')+' zu diesem Beitrag</span><span>Punkte: <b>'+got+'</b> von '+E.max+'</span>'+(got>=E.max?'<span class="ok">Beitrag geschafft!</span>':'');
    pr.firstChild.style.width=(E.max?Math.round(got/E.max*100):0)+"%";
  }
  var at=root.querySelector(".bx-lang")||art||E.st[0].box; at.parentNode.insertBefore(bar,at);
  D.addEventListener("bqchange",paint); paint();
}

/* Kästchen unter dem Text (2.1.2027, Wunsch von Kip): „gelesen“ bestätigen gibt einmal 5 Punkte (GWTick in geloest.js). Kennung bg-<Beitrag>; die Übersicht zeigt das Häkchen an. */
function folder(){ var m=/\/blog\/([^\/]+)\/(?:index\.html)?$/.exec(location.pathname); return m&&["neu","bibliothek","studio","gen"].indexOf(m[1])<0?m[1]:""; }
function readBox(root,id){
  var art=root.querySelector("article.post"); id=id||folder(); if(!art||!id||!window.GWTick||root.querySelector(".gw-tick")) return;
  var nx=art.nextElementSibling; (nx&&nx.matches("details.bde")?nx:art).insertAdjacentHTML("afterend",window.GWTick.html("bg-"+id,"Ich habe diesen Beitrag gelesen","Blogbeitrag gelesen"));
}
function init(root){
  root=root||D; german(root);
  var ES={}, order=[];
  [].forEach.call(root.querySelectorAll(".bv[data-id],.bk[data-id],.bq[data-id]"),function(box){
    if(box.bqOn) return; box.bqOn=true;
    var id=box.getAttribute("data-id"); if(!ES[id]){ ES[id]=new Entry(id); order.push(id); }
    try{ if(box.classList.contains("bv")) vocab(box,ES[id]); else if(box.classList.contains("bk")) sentences(box,ES[id]); else quiz(box,ES[id]); }catch(e){}
  });
  order.forEach(function(id){ path(root,ES[id]); });
  readBox(root,order[0]);
}

/* Übersicht: Punktestand über der Liste, Zeichen an den Beiträgen */
function list(){
  var ul=D.getElementById("bl"); if(!ul) return;
  var o=get(), s=sum(), box=D.getElementById("bqSum");
  if(!box){ box=el("p","bq-sum"); box.id="bqSum"; var nav=D.querySelector(".bf"); (nav||ul).parentNode.insertBefore(box,nav||ul); }
  box.innerHTML='<b>Punkte sammeln:</b> '+(s.k?'<span>Deine Blog-Punkte: <b>'+s.p+'</b></span><span>Beiträge bearbeitet: <b>'+s.k+'</b>, davon geschafft: <b>'+s.f+'</b></span>':'<span>Jeder Beitrag hat Übungen: Wörter zuordnen, Lücken füllen, Sätze bauen, Quiz. Für jede richtige Lösung gibt es Punkte.</span>');
  [].forEach.call(ul.querySelectorAll("li[data-p]"),function(li){
    var a=li.querySelector("a"), m=li.querySelector(".bm"), id=((a&&a.getAttribute("href"))||"").replace(/^blog\//,"").replace(/\/$/,""), n=+li.getAttribute("data-p")||0; if(!m||!n) return;
    var i=m.querySelector(".bq-m")||m.appendChild(el("i","bq-m")), b=Math.min(n,pts(o,id)), seen=!!max(o,id);
    var rd=!!window.GWTick&&window.GWTick.has("bg-"+id), g=m.querySelector(".bq-r"); if(rd&&!g) m.appendChild(el("i","bq-r","✓ gelesen")); else if(!rd&&g) m.removeChild(g);
    i.className="bq-m"+(seen&&b>=n?" ok":""); i.textContent=seen?(b>=n?"✓ ":"")+b+" von "+n+" Punkten":"bis zu "+n+" Punkte";
  });
}
/* Aufgaben dieser Seite: {done: gelöst, n: alle}; für seitenpunkte.js */
function page(){ var d=0, n=0; ALL.forEach(function(T){ n+=T.n; d+=T.best(); }); return {done:d,n:n}; }
window.GWBlogPunkte={init:init,list:list,sum:sum,page:page};
function start(){ init(D); list(); }
start();   /* sofort, damit das Beitragsrad (blog/blog.js, wird danach geladen) die Punkte-Zeichen der Liste schon mitnimmt */
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start);
addEventListener("pageshow",function(e){ if(e.persisted) list(); });
})();
