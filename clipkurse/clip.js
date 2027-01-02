/* Clipkurse (2.1.2027, Wunsch von Kip: Kurse wie auf roadmap.sh, selbst erstellt im Kurs-Studio). Kurze Lektionen als Clips: ein Bild auf der Bühne, eine englische Stimme, Untertitel auf Deutsch.
   Es gibt keine Videodateien: Die Bilder zeichnet draw() aus einer Zeile Text ("show", siehe format.js), die Stimme kommt aus dem Browser (speechSynthesis). Ohne Stimme läuft der Clip nach der Lesezeit weiter.
   Seiten: clipkurse/ (Übersicht, fertig im HTML), clipkurse/<name>/ (Kursseite, Lektion als #id). Das Studio zeigt dieselbe Ansicht als Vorschau: GWClip.mount({root, id, course, preview:true}).
   Fragen: Fenster mit dem Quiz des Gateways (gateway/quizbox.js, Schlüssel ckProg1): Punkte, Buzzer, Sofa-Modus, jede Frage gibt nur einmal Punkte.
   Lektion geschafft = Clip bis zum Ende gesehen und alle Fragen gelöst. Kurs geschafft = alle Lektionen; dann gibt es die Teilnahmebestätigung (PNG, entsteht nur im Browser) und den Meilenstein "c-<name>" in gwDone1.
   Speicher: ckProg1 {p Punkte (quiz.js), w {"kurs/lektion":1} gesehen, t {"kurs/kapitel/schritt":1} Praxisschritte, l {kurs: letzte Lektion}}, ckSet1 {tempo, gap, mute, de}.
   Tempo (2.1.2027, Wunsch von Kip: langsamer, mehr Bedienung): Der Clip läuft Satz für Satz. Pause hält beim Satz an und macht dort weiter. Standard: Tempo F.TEMPO (0,7), F.GAP Sekunden Pause nach jeder Szene; gap 0 = nach jeder Szene anhalten. Zeiten stehen in format.js (time, secs). */
(function(){
"use strict";
var D=document, W=window, F=W.GWClipFormat, K="ckProg1", SK="ckSet1", QB=null, run=0;
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function ob(o){ return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }
function get(k){ try{ return ob(JSON.parse(localStorage.getItem(k)||"null")); }catch(e){ return {}; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function prog(){ var p=get(K); p.w=ob(p.w); p.t=ob(p.t); p.l=ob(p.l); return p; }
function mark(g,k){ var p=prog(); if(!p[g][k]){ p[g][k]=1; put(K,p); } }
function mmss(s){ s=Math.max(1,Math.round(s)); return Math.floor(s/60)+":"+("0"+s%60).slice(-2); }
function mins(s){ return Math.max(1,Math.round(s/60)); }
function ic(p){ return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'; }
var I={play:"M7 4l13 8-13 8z",pause:"M8 5v14M16 5v14",prev:"M15 5l-7 7 7 7",next:"M9 5l7 7-7 7",vol:"M4 9v6h4l5 4V5L8 9zM16.5 8.500a5 5 0 0 1 0 7",mute:"M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6",full:"M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",ok:"M5 12.500l4.500 4.500L19 7.500",first:"M6 5v14M19 5l-9 7 9 7",again:"M4 12a8 8 0 1 0 2.500-5.800M4 4v4.500h4.500"};

/* ---------- Bühne: eine Zeile Text -> Bild ---------- */
var NONE=null;
function sym(t){ var B=W.GWBild, n; if(!B) return ""; if(!NONE) NONE=B.pick({text:""})[0]; n=B.pick({text:t})[0]; return n&&n!==NONE?'<svg class="ck-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+B.path(n)+'"/></svg>':""; }
function box(x,n,tag){ return '<'+(tag||"li")+' class="'+(x.on?"on":"")+'" style="--n:'+n+'">'+sym(x.t)+'<span>'+esc(x.t)+'</span></'+(tag||"li")+'>'; }
function draw(src){
  var r=F.parseShow(src), h="", m;
  if(r.err&&!r.k) return '<div class="ck-v ck-err">'+esc(r.err)+'</div>';
  if(r.k==="title") h='<b class="ck-t">'+esc(r.t)+'</b>'+(r.s?'<span class="ck-s">'+esc(r.s)+'</span>':"");
  else if(r.k==="term") h='<b class="ck-t">'+esc(r.t)+'</b><span class="ck-s" lang="de">'+esc(r.s)+'</span>';
  else if(r.k==="num") h='<b class="ck-n">'+esc(r.t)+'</b><span class="ck-s">'+esc(r.s)+'</span>';
  else if(r.k==="flow"||r.k==="list"||r.k==="stack") h='<ol>'+r.i.map(function(x,n){ return box(x,n); }).join("")+'</ol>';
  else if(r.k==="hub") h=box(r.c,0,"div")+'<ol>'+r.i.map(function(x,n){ return box(x,n+1); }).join("")+'</ol>';
  else if(r.k==="vs") h=r.i.map(function(s,n){ return '<div style="--n:'+n+'"><b>'+sym(s.t)+esc(s.t)+'</b><ul>'+s.i.map(function(x){ return '<li class="'+(x.on?"on":"")+'">'+esc(x.t)+'</li>'; }).join("")+'</ul></div>'; }).join("");
  else if(r.k==="bars"){ m=Math.max.apply(null,r.i.map(function(x){ return x.n; }))||1; h='<ol>'+r.i.map(function(x,n){ return '<li class="'+(x.on?"on":"")+'" style="--n:'+n+'"><span>'+esc(x.t)+'</span><i style="width:'+Math.max(2,x.n/m*100).toFixed(1)+'%"></i><b>'+esc(x.v)+'</b></li>'; }).join("")+'</ol>'; }
  else if(r.k==="talk"){ m=r.i[0].w; h='<ol>'+r.i.map(function(x,n){ return '<li class="'+(x.w===m?"":"re")+'" style="--n:'+n+'"><b>'+esc(x.w)+'</b><span>'+esc(x.t)+'</span></li>'; }).join("")+'</ol>'; }
  else if(r.k==="code") h='<pre><i></i>'+r.c.map(function(l){ return (r.src?"":'<b>$ </b>')+esc(l); }).join("\n")+(r.o.length?'\n<span>'+esc(r.o.join("\n"))+'</span>':"")+'</pre>';
  return '<div class="ck-v ck-'+r.k+'" lang="en">'+h+'</div>';
}

/* zeichnet in ein Element und verkleinert die Schrift, bis alles auf die Bühne passt (--k) */
function render(el,src){
  el.innerHTML=draw(src); var v=el.firstChild, k=1, B=el.getBoundingClientRect(); if(!v||!B.width) return;
  function over(){ return [].some.call(v.querySelectorAll("*"),function(x){ var r=x.getBoundingClientRect(); return r.width>0&&(r.bottom>B.bottom-2||r.top<B.top+2||r.right>B.right-2||r.left<B.left+2); })||[].some.call(v.querySelectorAll("li,pre,.ck-hub>div,.ck-vs>div"),function(x){ var R=x.getBoundingClientRect(); return x.tagName==="PRE"?x.scrollWidth>x.clientWidth+1:[].some.call(x.children,function(y){ var r=y.getBoundingClientRect(); return r.right>R.right+1||r.bottom>R.bottom+(x.parentNode===v&&x.parentNode.classList.contains("ck-vs")?-4:1)||y.scrollWidth>y.clientWidth+2&&y.tagName==="SPAN"; }); }); }
  v.classList.add("still"); while(k>.5&&over()){ k-=.06; v.style.setProperty("--k",k.toFixed(2)); } v.classList.remove("still");
}
/* Bild für die Karte und die Kursseite: das erste mit Schritten (wie tools/clip_pages.py, pic) */
function pic(C){ var r=""; C.chapters.forEach(function(k){ k.lessons.forEach(function(l){ (l.scenes||[]).forEach(function(s){ if(!r&&/^\s*(flow|hub)\s*:/.test(s.show)) r=s.show; }); }); }); return r; }

/* ---------- Stimme ---------- */
var SY=W.speechSynthesis, VO=null;
function voice(){ if(!SY) return null; var v=SY.getVoices().filter(function(x){ return /^en[-_]/i.test(x.lang); }); if(!v.length) return null;
  function w(x){ return (/en[-_]US/i.test(x.lang)?4:0)+(/natural|google|premium|enhanced|siri/i.test(x.name)?3:0)+(/samantha|aria|jenny|guy/i.test(x.name)?1:0); }
  return v.sort(function(a,b){ return w(b)-w(a); })[0]; }
if(SY){ try{ VO=voice(); SY.addEventListener&&SY.addEventListener("voiceschanged",function(){ VO=voice(); }); }catch(e){} }
/* teilt einen Text in Sätze; sehr kurze Sätze und Punkte in Zahlen (192.0.2.10) bleiben beim Nachbarn */
function parts(text){ var j=[]; (String(text).match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g)||[String(text)]).forEach(function(p){ if(j.length&&(p.length<24||!/\s$/.test(j[j.length-1]))) j[j.length-1]+=p; else j.push(p); }); return j; }
/* spricht einen Satz; cb genau einmal und nie früher, als man den Satz lesen kann (manche Browser melden eine Stimme, die nichts sagt). Gibt {stop, ms} zurück */
function say(text,rate,mute,cb){
  var off=false, tm=0, quiet=mute||!SY||!VO, est=F.time(text,rate,quiet)*1000, t0=Date.now(), low=F.words(text)/3.6*1000/rate, u;
  function done(){ if(off) return; off=true; clearTimeout(tm); cb(); }
  function rest(ms){ clearTimeout(tm); tm=setTimeout(done,Math.max(0,ms-(Date.now()-t0))); }
  if(quiet) rest(est);
  else {
    SY.cancel(); rest(est*2.5+5000); u=new SpeechSynthesisUtterance(String(text).trim()); u.voice=VO; u.lang=VO.lang; u.rate=rate;
    u.onend=function(){ if(!off) rest(low); }; u.onerror=function(e){ if(!off&&e.error!=="interrupted"&&e.error!=="canceled") rest(F.time(text,rate,true)*1000); }; W.__ckU=u; SY.speak(u);
  }
  return {stop:function(){ off=true; clearTimeout(tm); if(SY) try{ SY.cancel(); }catch(e){} },ms:est};
}

/* ---------- Player ---------- */
var RT=[.5,.6,.7,.8,.9,1,1.2], GAPS=[[1,"1 Sekunde"],[2,"2 Sekunden"],[4,"4 Sekunden"],[8,"8 Sekunden"],[0,"Anhalten"]];
function player(el,l,onEnd){
  var S=Object.assign({tempo:F.TEMPO,gap:F.GAP,mute:0,de:1},get(SK)), N=l.scenes.length, PT=l.scenes.map(function(s){ return parts(s.en); }), me=++run;
  var i=0, k=0, on=false, ended=false, wait=false, begun=false, cur=null, tm=0, t0=0;   /* i Szene, k Satz, wait = Szene fertig gesprochen, die nächste kommt */
  delete S.rate; if(RT.indexOf(S.tempo)<0) S.tempo=F.TEMPO; if(!GAPS.some(function(g){ return g[0]===S.gap; })) S.gap=F.GAP;
  function bt(p,icon,name,txt){ return '<button type="button" data-p="'+p+'" aria-label="'+name+'" title="'+name+'">'+(icon?ic(icon):"")+(txt?'<span>'+txt+'</span>':"")+'</button>'; }
  el.innerHTML='<div class="ck-p" tabindex="0" role="group" aria-label="Clip: '+esc(l.t)+'"><div class="ck-stage"><div class="ck-pic"></div><button type="button" class="ck-big" data-p="play" aria-label="Clip starten">'+ic(I.play)+'</button></div>'+
    '<div class="ck-cap" aria-live="off"><p lang="en"></p><p lang="de"></p></div><div class="ck-seg">'+l.scenes.map(function(s,n){ return '<button type="button" data-s="'+n+'" aria-label="Szene '+(n+1)+' von '+N+'" title="Szene '+(n+1)+'"><i></i></button>'; }).join("")+'</div>'+
    '<div class="ck-bar">'+bt("first",I.first,"Clip von vorn","Von vorn")+bt("back",I.again,"Satz noch einmal (zweimal tippen: ein Satz zurück)","Satz")+bt("prev",I.prev,"Szene zurück")+'<button type="button" class="ck-pl" data-p="play"></button>'+bt("next",I.next,"Szene weiter")+'<span class="ck-n"></span><button type="button" data-p="mute"></button>'+bt("full",I.full,"Vollbild")+'</div>'+
    '<div class="ck-bar ck-set"><span class="ck-tempo" role="group" aria-label="Tempo"><span>Tempo</span><button type="button" data-p="slow" aria-label="Langsamer" title="Langsamer">−</button><output></output><button type="button" data-p="fast" aria-label="Schneller" title="Schneller">+</button></span>'+
    '<label>Pause nach jeder Szene <select>'+GAPS.map(function(g){ return '<option value="'+g[0]+'"'+(g[0]===S.gap?" selected":"")+'>'+g[1]+'</option>'; }).join("")+'</select></label><button type="button" data-p="de" aria-label="Deutsche Untertitel" title="Deutsche Untertitel">DE</button></div></div>';
  var P=el.firstChild, q=function(s){ return P.querySelector(s); }, pic=q(".ck-pic"), caps=P.querySelectorAll(".ck-cap p"), segs=P.querySelectorAll(".ck-seg button");
  function ui(){
    var b=q(".ck-pl"), x=on?"Pause":ended?"Noch einmal":begun?"Weiter":"Abspielen", m=q('[data-p="mute"]'), t=RT.indexOf(S.tempo);
    b.innerHTML=ic(on?I.pause:ended?I.again:I.play)+'<span>'+x+'</span>'; b.setAttribute("aria-label",x);
    q(".ck-big").hidden=begun||ended; q(".ck-n").textContent=(i+1)+" / "+N; q(".ck-tempo output").textContent=String(S.tempo).replace(".",",")+"×"; q('[data-p="slow"]').disabled=t===0; q('[data-p="fast"]').disabled=t===RT.length-1;
    q('[data-p="de"]').setAttribute("aria-pressed",!!S.de); caps[1].hidden=!S.de; m.innerHTML=ic(S.mute?I.mute:I.vol); m.setAttribute("aria-pressed",!!S.mute); m.title=S.mute?"Stimme einschalten":"Stimme ausschalten"; m.setAttribute("aria-label",m.title);
    [].forEach.call(caps[0].children,function(s,n){ s.className=begun&&!ended&&!wait&&n===k?"now":""; });
  }
  /* Anteil der Szene bis vor Satz n */
  function part(n){ var a=PT[i].map(F.words), z=a.reduce(function(x,y){ return x+y; },0); return z?a.slice(0,n).reduce(function(x,y){ return x+y; },0)/z*100:0; }
  function fill(w,ms){ var b=segs[i].firstChild; if(ms){ void b.offsetWidth; b.style.transition="width "+ms+"ms linear"; } else b.style.transition="none"; b.style.width=w+"%"; }
  function freeze(){ var b=segs[i].firstChild, w=b.getBoundingClientRect().width/(segs[i].getBoundingClientRect().width||1)*100; fill(Math.min(100,w)); }
  function show(again){
    var s=l.scenes[i]; if(pic.dataset.i!==String(i)||again){ pic.dataset.i=i; render(pic,s.show); }
    if(caps[0].dataset.i!==String(i)){ caps[0].dataset.i=i; caps[0].innerHTML=PT[i].map(function(t){ return '<span>'+esc(t.trim())+'</span>'; }).join(" "); caps[1].textContent=s.de; }
    [].forEach.call(segs,function(b,n){ b.className=n<i||ended?"full":n===i?"now":""; if(n!==i){ b.firstChild.style.transition="none"; b.firstChild.style.width=n<i||ended?"100%":"0"; } }); fill(ended||wait?100:part(k)); ui();
  }
  function hush(){ clearTimeout(tm); if(cur){ cur.stop(); cur=null; } }
  function stop(){ if(on){ on=false; freeze(); } hush(); ui(); }
  function end(){ hush(); on=false; wait=false; ended=true; show(); onEnd(); }
  function later(f,ms){ tm=setTimeout(function(){ if(on) f(); },ms); }
  function speak(){
    hush(); on=true; begun=true; ended=false; wait=false; if(me!==run||!el.isConnected){ on=false; return; }
    show(k===0); t0=Date.now();
    cur=say(PT[i][k],S.tempo,S.mute,function(){
      cur=null;
      if(k<PT[i].length-1){ k++; later(speak,F.breath(S.tempo)*1000); return; }
      if(i===N-1){ later(end,800); return; }
      wait=true; if(S.gap) later(ahead,S.gap*1000); else on=false; ui();
    });
    fill(part(k+1),cur.ms);
  }
  function ahead(){ i++; k=0; speak(); }
  function toggle(){ if(on) stop(); else if(ended){ i=k=0; speak(); } else if(wait) ahead(); else speak(); }
  function to(n){ if(n>=N){ if(!ended&&i===N-1) end(); return; } var go=on; hush(); ended=wait=false; i=Math.max(0,n); k=0; begun=begun||i>0; if(go) speak(); else show(); }
  /* Satz noch einmal; kurz nach dem Satzanfang: ein Satz zurück */
  function back(){ if(on&&!wait&&Date.now()-t0<1500){ if(k) k--; else if(i){ i--; k=PT[i].length-1; } } speak(); }
  function tempo(d){ var n=RT.indexOf(S.tempo)+d; if(n<0||n>=RT.length) return; S.tempo=RT[n]; put(SK,S); if(on&&!wait) speak(); else ui(); }
  P.addEventListener("click",function(e){
    var b=e.target.closest("button"), a; if(!b){ if(e.target.closest(".ck-stage")) toggle(); return; }
    if(b.dataset.s!=null){ to(+b.dataset.s); return; } a=b.dataset.p;
    if(a==="play") toggle(); else if(a==="first"){ i=k=0; speak(); } else if(a==="back") back(); else if(a==="prev") to(i-1); else if(a==="next") to(i+1); else if(a==="slow") tempo(-1); else if(a==="fast") tempo(1);
    else if(a==="full"){ if(D.fullscreenElement) D.exitFullscreen(); else if(P.requestFullscreen) P.requestFullscreen().catch(function(){}); else P.classList.toggle("ck-fs"); }
    else { if(a==="mute") S.mute=S.mute?0:1; if(a==="de") S.de=S.de?0:1; put(SK,S); if(a==="mute"&&on&&!wait) speak(); else ui(); }
  });
  q("select").addEventListener("change",function(){ S.gap=+this.value; put(SK,S); if(on&&wait){ clearTimeout(tm); if(S.gap) later(ahead,S.gap*1000); else { on=false; ui(); } } });
  P.addEventListener("keydown",function(e){
    if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==="SELECT") return; var x=e.key;
    if(x==="ArrowRight") to(i+1); else if(x==="ArrowLeft") to(i-1); else if(x==="r"||x==="R") back(); else if(x==="-") tempo(-1); else if(x==="+") tempo(1); else if(x==="Home"){ i=k=0; speak(); } else if((x===" "||x==="k")&&e.target===P) toggle(); else return;
    e.preventDefault();
  });
  show();
  return {stop:stop,to:function(n){ i=n; k=0; speak(); P.scrollIntoView({block:"nearest",behavior:"smooth"}); }};
}
W.addEventListener("pagehide",function(){ if(SY) try{ SY.cancel(); }catch(e){} });

/* ---------- Fragen: Fenster mit dem Quiz des Gateways ---------- */
function quizbox(){ return W.GWBox?Promise.resolve():QB||(QB=new Promise(function(ok,no){ var s=D.createElement("script"); s.src="gateway/quizbox.js"; s.onload=function(){ ok(); }; s.onerror=function(){ QB=null; no(); }; D.body.appendChild(s); })); }
function solved(l){ var d=W.GWDone, n=0; (l.quiz||[]).forEach(function(q){ if(d&&d.has(d.id(q.q,q.o[q.a]))) n++; }); return n; }

/* ---------- Kurs ---------- */
function mount(O){
  var R=O.root, C=O.course, id=O.id, full=O.preview||!O.load, PL=null, now="", U="clipkurse/"+id+"/";
  function all(){ var a=[]; C.chapters.forEach(function(k,ki){ k.lessons.forEach(function(l,li){ a.push({k:k,ki:ki,l:l,li:li}); }); }); return a; }
  function len(l){ return l.s||F.secs(l,F.TEMPO); }
  function mix(){ return Array.isArray(C.topics)?C.topics:[]; }   /* Kurs aus mehreren Themen: Liste auf der Kursseite */
  function total(){ return all().reduce(function(n,x){ return n+len(x.l); },0); }
  function seen(l){ return !O.preview&&!!prog().w[id+"/"+l.id]; }
  function ok(l){ return !O.preview&&full&&seen(l)&&solved(l)===l.quiz.length; }
  function done(){ return all().filter(function(x){ return ok(x.l); }).length; }
  function load(){ return full?Promise.resolve():O.load().then(function(c){ C=c; full=true; }); }
  function row(x,n){ var s=ok(x.l)?"ok":seen(x.l)?"half":""; return '<li><button type="button" class="ck-row'+(now===x.l.id?" now":"")+'" data-l="'+esc(x.l.id)+'"'+(now===x.l.id?' aria-current="true"':"")+'><i class="'+s+'">'+(s==="ok"?ic(I.ok):n)+'</i><span><b lang="en">'+esc(x.l.t)+'</b><small>'+esc(x.l.de)+'</small></span><em>'+mmss(len(x.l))+'</em>'+(s==="ok"?'<span class="ck-sr">geschafft</span>':"")+'</button></li>'; }
  function toc(side){ var n=0; return C.chapters.map(function(k,ki){ var t=0, has=false, li=k.lessons.map(function(l,j){ n++; t+=len(l); if(l.id===now) has=true; return row({l:l},n); }).join(""); return '<details class="ck-ch"'+(side?(has?" open":""):(ki===0?" open":""))+'><summary><b lang="en">'+(ki+1)+'. '+esc(k.t)+'</b><small>'+esc(k.de)+' · '+k.lessons.length+(k.lessons.length===1?" Lektion":" Lektionen")+', '+mins(t)+' Min.'+(k.task?" · mit Praxisaufgabe":"")+'</small></summary><ol>'+li+'</ol></details>'; }).join(""); }
  function bar(){ var n=all().length, d=done(); return '<div class="ck-prog"><span><i style="width:'+(n?d/n*100:0)+'%"></i></span><b>'+d+' von '+n+' Lektionen geschafft</b></div>'; }
  function li(a){ return '<ul class="ck-ul">'+(a||[]).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>'; }

  function landing(){
    now=""; var a=all(), nq=a.reduce(function(n,x){ return n+(x.l.q||(x.l.quiz||[]).length); },0), nt=C.chapters.filter(function(k){ return k.task; }).length, d=done(), last=prog().l[id], go=a.filter(function(x){ return !ok(x.l); })[0]||a[0], L=a.filter(function(x){ return x.l.id===last; })[0];
    if(L&&!ok(L.l)) go=L; var begun=d>0||!!L;
    R.innerHTML='<div class="ck-land"><div class="ck-main"><p class="ck-facts"><span>'+esc(C.level)+'</span><span>'+C.chapters.length+(C.chapters.length===1?" Kapitel, ":" Kapitel, ")+a.length+' Lektionen</span><span>'+mins(total())+' Min. Clips</span><span>'+nq+' Fragen</span>'+(nt?'<span>'+nt+(nt===1?" Praxisaufgabe":" Praxisaufgaben")+'</span>':"")+'</p>'+
      '<div class="ck-cta"><button type="button" class="btn key" data-l="'+esc(go.l.id)+'">'+(begun?"Weiterlernen: ":"Kurs starten: ")+'<span lang="en">'+esc(go.l.t)+'</span></button></div>'+(begun?bar():"")+
      '<section><h2 class="sec">Das lernst du</h2>'+li(C.learn)+'</section>'+
      '<section><h2 class="sec">Kursinhalt</h2><div class="ck-toc">'+toc(false)+'</div></section>'+
      (mix().length>1?'<section><h2 class="sec">Themen in diesem Kurs</h2><ul class="ck-ul">'+mix().map(function(t){ return '<li><b>'+esc(t[0])+'</b>'+(t[1]?': <span lang="en">'+esc(t[1])+'</span>':"")+'</li>'; }).join("")+'</ul></section>':"")+
      '<section><h2 class="sec">Über den Kurs</h2><p class="ck-ab">'+esc(C.about)+'</p></section>'+
      (C.sources&&C.sources.length?'<section><h2 class="sec">Quellen</h2><ul class="ck-ul">'+C.sources.map(function(s){ return /^https:\/\//.test(s.u)?'<li><a href="'+esc(s.u)+'" target="_blank" rel="noopener" lang="en">'+esc(s.t)+'</a></li>':""; }).join("")+'</ul></section>':"")+'</div>'+
      '<aside class="ck-side"><div class="ck-card"><div class="ck-thumb"></div><h3>Das brauchst du</h3>'+li(C.needs)+'<h3>So funktioniert es</h3><p>Clip ansehen, Wörter wiederholen, Fragen beantworten. Jede Lektion dauert nur wenige Minuten. Kostenlos und ohne Anmeldung.</p></div>'+cert(d===a.length&&a.length>0)+'</aside></div>';
    render(R.querySelector(".ck-thumb"),C.pic||pic(C)||"title: "+C.title);
  }
  function cert(ready){
    return '<div class="ck-card ck-cert"><h3>Teilnahmebestätigung</h3>'+(ready?'<p>Geschafft! Trag deinen Namen ein und lade deine Bestätigung als Bild herunter. Der Name bleibt auf deinem Gerät und wird nirgends gespeichert.</p><label>Name<input type="text" id="ckName" maxlength="50" autocomplete="name"></label><button type="button" class="btn key" data-a="cert">Herunterladen</button>':'<p>Wenn du alle Lektionen geschafft hast, kannst du dir hier eine Bestätigung mit deinem Namen herunterladen.</p>')+'</div>';
  }

  function prompts(l){
    var c="Ich lerne IT-Englisch (Niveau "+C.level+"), meine Muttersprache ist Deutsch. Thema: \""+l.t+"\" aus dem Kurs \""+C.title+"\". Text der Lektion: \""+l.scenes.map(function(s){ return s.en; }).join(" ").slice(0,1200)+"\"\n\n";
    return [["Einfacher erklären",c+"Erkläre mir das noch einfacher auf Englisch, in kurzen Sätzen und mit einem Vergleich aus dem Alltag. Schreib danach eine kurze Erklärung auf Deutsch."],["Mehr Beispiele",c+"Gib mir drei weitere Beispiele aus dem IT-Arbeitsalltag auf Englisch, jeweils mit deutscher Übersetzung."],["Frag mich ab",c+"Stell mir nacheinander fünf kurze Fragen auf Englisch zu diesem Thema. Warte immer auf meine Antwort und korrigiere dann Inhalt und Englisch."],["Gespräch üben",c+"Führe mit mir ein kurzes Gespräch auf Englisch über dieses Thema. Du bist eine Kollegin in der IT. Schreib immer nur eine Nachricht und warte auf meine Antwort. Korrigiere mich am Ende."]];
  }
  function lesson(x){
    var l=x.l, a=all(), n=a.findIndex(function(y){ return y.l===l; }), nx=a[n+1], pv=a[n-1], last=x.li===x.k.lessons.length-1, T=last&&x.k.task; now=l.id;
    if(!O.preview){ var p=prog(); p.l[id]=l.id; put(K,p); }
    R.innerHTML='<div class="ck-les"><nav class="ck-nav" aria-label="Lektionen">'+(O.preview?"":bar())+'<details class="ck-all"'+(W.innerWidth>1000?" open":"")+'><summary>Alle Lektionen</summary>'+toc(true)+'</details><button type="button" class="btn" data-a="home">Kursübersicht</button></nav>'+
      '<div class="ck-main"><p class="ck-facts"><span>Kapitel '+(x.ki+1)+': <span lang="en">'+esc(x.k.t)+'</span></span><span>Lektion '+(n+1)+' von '+a.length+'</span></p><h2 class="ck-h" tabindex="-1" lang="en">'+esc(l.t)+'<small lang="de">'+esc(l.de)+'</small></h2><div id="ckPlay"></div>'+
      '<div class="ck-do" id="ckDo"></div>'+
      '<section><h2 class="sec">Wichtige Wörter</h2><dl class="voc">'+l.terms.map(function(t){ return '<div><dt lang="en"><button type="button" class="ck-say" data-say="'+esc(t[0])+'" aria-label="Anhören: '+esc(t[0])+'">'+ic(I.vol)+'</button>'+esc(t[0])+'</dt><dd>'+esc(t[1])+'</dd></div>'; }).join("")+'</dl></section>'+
      '<details class="ck-text"><summary>Text zum Mitlesen</summary><ol>'+l.scenes.map(function(s,i){ return '<li><button type="button" data-sc="'+i+'" aria-label="Ab Szene '+(i+1)+' abspielen">'+ic(I.play)+'</button><div><p lang="en">'+esc(s.en)+'</p><p lang="de">'+esc(s.de)+'</p></div></li>'; }).join("")+'</ol></details>'+
      (T?'<section class="ck-task"><h2 class="sec">Praxisaufgabe: '+esc(T.t)+'</h2><p class="hint">Jetzt du: Arbeite die Schritte ab und hake sie ab.</p><ul>'+T.steps.map(function(s,i){ var k=id+"/"+x.ki+"/"+i; return '<li><label><input type="checkbox"'+(O.preview?"":' data-tk="ckt-'+k+'" data-tkt="Praxisaufgabe: Schritt erledigt" title="Abhaken: einmal 5 Punkte"')+' data-t="'+k+'"'+(prog().t[k]?" checked":"")+'><span>'+esc(s)+'</span></label></li>'; }).join("")+'</ul>'+(T.phrases&&T.phrases.length?'<h3>Nützliche Sätze</h3><dl class="voc">'+T.phrases.map(function(t){ return '<div><dt lang="en">'+esc(t[0])+'</dt><dd>'+esc(t[1])+'</dd></div>'; }).join("")+'</dl>':"")+'</section>':"")+
      '<section><h2 class="sec">KI-Tutor</h2><p class="hint">Öffnet Duck.ai in einem neuen Tab, kostenlos und ohne Anmeldung. Deine Lektion steht schon in der Frage. Gib dort keine persönlichen Daten ein.</p><div class="mat">'+prompts(l).map(function(p){ return '<a class="btn" target="_blank" rel="noopener" href="https://duck.ai/?q='+encodeURIComponent(p[1])+'">'+p[0]+'</a>'; }).join("")+'</div></section>'+
      '<nav class="ck-pn" aria-label="Vorherige und nächste Lektion">'+(pv?'<button type="button" class="btn" data-l="'+esc(pv.l.id)+'">‹ Zurück</button>':"<span></span>")+(nx?'<button type="button" class="btn" data-l="'+esc(nx.l.id)+'">Weiter: <span lang="en">'+esc(nx.l.t)+'</span> ›</button>':'<button type="button" class="btn" data-a="home">Zur Kursübersicht ›</button>')+'</nav></div></div>';
    PL=player(R.querySelector("#ckPlay"),l,function(){ if(!O.preview){ mark("w",id+"/"+l.id); if(W.GWAkt) W.GWAkt.add("ck-"+id+"/"+l.id,3,"Clip angesehen",{g:"clip",max:60}); } state(x,true); });
    state(x);
  }
  /* Kasten unter dem Clip: was als Nächstes zu tun ist */
  function state(x,end){
    var l=x.l, b=R.querySelector("#ckDo"), n=l.quiz.length, s=O.preview?0:solved(l), a=all(), nx=a[a.findIndex(function(y){ return y.l===l; })+1], m; if(!b) return;
    if(O.preview) m='<p><b>Vorschau:</b> '+n+' Fragen zu diesem Clip</p><ol class="ck-pq">'+l.quiz.map(function(q){ return '<li lang="en"><b>'+esc(q.q)+'</b><ul>'+q.o.map(function(o,i){ return '<li class="'+(i===q.a?"on":"")+'">'+esc(o)+'</li>'; }).join("")+'</ul><small>'+esc(q.e)+'</small></li>'; }).join("")+'</ol>';
    else if(ok(l)) m='<p><b>Lektion geschafft.</b> '+(done()===a.length?"Du hast den ganzen Kurs geschafft!":"Weiter geht es mit der nächsten Lektion.")+'</p><div class="mat">'+(done()===a.length?'<button type="button" class="btn key" data-a="home">Zur Teilnahmebestätigung</button>':nx?'<button type="button" class="btn key" data-l="'+esc(nx.l.id)+'">Nächste Lektion: <span lang="en">'+esc(nx.l.t)+'</span></button>':'<button type="button" class="btn key" data-a="home">Offene Lektionen ansehen</button>')+'<button type="button" class="btn" data-a="quiz">Fragen wiederholen</button></div>';
    else m='<p>'+(seen(l)?(s?"<b>"+s+" von "+n+" Fragen gelöst.</b> Beantworte auch die anderen, dann ist die Lektion geschafft.":"<b>Clip gesehen.</b> Jetzt die Fragen: 10 Punkte für jede richtige Antwort."):(s===n?"<b>Alle Fragen gelöst.</b> Sieh dir den Clip bis zum Ende an, dann ist die Lektion geschafft.":"Sieh dir den Clip an und beantworte danach "+n+" kurze Fragen."))+'</p>'+(s<n?'<div class="mat"><button type="button" class="btn'+(seen(l)?" key":"")+'" data-a="quiz">Fragen beantworten ('+(n-s)+')</button></div>':"");
    b.innerHTML=m; b.classList.toggle("ok",ok(l));
    if(!O.preview&&done()===a.length) try{ var g=ob(JSON.parse(localStorage.getItem("gwDone1")||"null")); if(!g["c-"+id]){ g["c-"+id]=[Math.floor(Date.now()/864e5),a.length,a.length]; localStorage.setItem("gwDone1",JSON.stringify(g)); } }catch(e){}
    if(!O.preview){ var nv=R.querySelector(".ck-prog"); if(nv) nv.outerHTML=bar(); var i=R.querySelector('.ck-row[data-l="'+l.id+'"] i'); if(i){ i.className=ok(l)?"ok":seen(l)?"half":""; if(ok(l)) i.innerHTML=ic(I.ok); } }
  }
  function quiz(x){ if(PL) PL.stop(); quizbox().then(function(){ W.GWBox.open({title:x.l.t,kick:"Clipkurs",en:true,id:"ck-"+id+"-"+x.l.id,pk:K,n:10,list:x.l.quiz.map(function(q){ return {q:q.q,o:q.o,a:q.a,e:q.e}; }),done:function(){ state(x); }}); },function(){ var b=R.querySelector("#ckDo"); if(b) b.insertAdjacentHTML("beforeend",'<p>Die Fragen konnten nicht geladen werden. Prüfe deine Verbindung und versuche es noch einmal.</p>'); }); }

  function open(l,hash,focus){
    if(PL){ PL.stop(); PL=null; } run++;
    var x=all().filter(function(y){ return y.l.id===l; })[0];
    if(hash&&!O.preview) try{ history.pushState(null,"",location.pathname+location.search+(x?"#"+x.l.id:"")); }catch(e){}
    if(!x||(O.preview&&F.checkLesson(x.l).length)){ landing(); if(focus) R.scrollIntoView({block:"start"}); return; }
    function go(){ x=all().filter(function(y){ return y.l.id===l; })[0]; lesson(x); if(focus){ var h=R.querySelector(".ck-facts"); h.scrollIntoView({block:"start"}); R.querySelector(".ck-h").focus({preventScroll:true}); } }
    if(full) go(); else { R.innerHTML='<p class="hint" role="status">Die Lektion wird geladen …</p>'; load().then(go,function(){ R.innerHTML='<p>Die Lektion konnte nicht geladen werden. Bitte lade die Seite neu.</p>'; }); }
  }
  function onClick(e){
    var b=e.target.closest("button"), t; if(!b||!R.contains(b)) return;
    if(b.dataset.l) open(b.dataset.l,true,true);
    else if(b.dataset.a==="home") open("",true,true);
    else if(b.dataset.a==="quiz") quiz(all().filter(function(y){ return y.l.id===now; })[0]);
    else if(b.dataset.a==="cert"){ t=R.querySelector("#ckName"); if(!t.value.trim()){ t.focus(); return; } paper(C,all().length,t.value.trim()); }
    else if(b.dataset.say){ if(PL) PL.stop(); say(b.dataset.say,.75,0,function(){}); }
    else if(b.dataset.sc&&PL) PL.to(+b.dataset.sc);
  }
  function onChange(e){ var k=e.target.dataset&&e.target.dataset.t, p; if(!k||O.preview) return; p=prog(); if(e.target.checked) p.t[k]=1; else delete p.t[k]; put(K,p); }
  function onHash(){ open(location.hash.slice(1),false,false); }
  R.addEventListener("click",onClick); R.addEventListener("change",onChange);
  if(!O.preview){ W.addEventListener("popstate",onHash); W.addEventListener("hashchange",onHash); W.addEventListener("storage",function(e){ if(e.key==="gwSolved1"&&!now) landing(); }); }
  var h=O.preview?O.start||"":location.hash.slice(1);
  open(h,false,false);
  if(!h&&!full&&(prog().l[id])) load().then(function(){ if(!now) landing(); },function(){});   /* Stand der Lektionen braucht die Fragen */
  return {stop:function(){ if(PL) PL.stop(); run++; R.removeEventListener("click",onClick); R.removeEventListener("change",onChange); },open:function(l){ open(l,false,false); }};
}

/* ---------- Teilnahmebestätigung ---------- */
function paper(C,n,name){
  var c=D.createElement("canvas"), g=c.getContext("2d"), A="#00B2CA", w=c.width=1754, h=c.height=1240, y, f="Outfit,system-ui,sans-serif", d=new Date();
  function line(t,y,s,col,wt){ g.font=(wt||500)+" "+s+"px "+f; while(g.measureText(t).width>w-300&&s>20){ s-=2; g.font=(wt||500)+" "+s+"px "+f; } g.fillStyle=col; g.fillText(t,w/2,y); }
  g.fillStyle="#0A0F14"; g.fillRect(0,0,w,h); g.strokeStyle=A; g.lineWidth=6; g.strokeRect(50,50,w-100,h-100); g.lineWidth=1.5; g.strokeRect(70,70,w-140,h-140);
  g.strokeStyle="#16303b"; g.lineWidth=3; for(y=0;y<5;y++){ g.beginPath(); g.moveTo(70,150+y*26); g.lineTo(200+y*30,150+y*26); g.lineTo(260+y*30,90+y*6); g.stroke(); g.beginPath(); g.moveTo(w-70,h-150-y*26); g.lineTo(w-200-y*30,h-150-y*26); g.lineTo(w-260-y*30,h-90-y*6); g.stroke(); }
  g.textAlign="center"; line("IT English Learning Gateway",240,36,"#93A8B8"); line("Teilnahmebestätigung",360,88,A,700); line(name,540,76,"#E8F0F5",600); line("hat diesen Clipkurs bis zum Ende durchgearbeitet:",635,34,"#93A8B8"); line(C.title,735,56,"#E8F0F5",600); line(C.title_de,800,36,"#93A8B8");
  line((C.lf?C.lf+"  ·  ":"")+"Niveau "+C.level+"  ·  "+n+" Lektionen",890,32,"#E8F0F5"); line(d.toLocaleDateString("de-DE",{day:"numeric",month:"long",year:"numeric"}),985,32,"#E8F0F5"); line("Freiwilliger Selbstlernkurs. Kein Zeugnis und kein Nachweis der IHK.",1090,26,"#93A8B8"); line("www.englischtraineronline.com",1135,26,A);
  c.toBlob(function(b){ var a=D.createElement("a"); a.href=URL.createObjectURL(b); a.download="Teilnahmebestaetigung.png"; D.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },5000); },"image/png");
}
W.GWClip={mount:mount,draw:draw,render:render};

/* ---------- Kursseite und Übersicht ---------- */
var S=D.getElementById("ckData"), R=D.getElementById("ck");
if(S&&R){ var X=JSON.parse(S.textContent); mount({root:R,id:X.id,course:X.c,load:function(){ return fetch("clipkurse/kurse/"+X.id+".json?"+encodeURIComponent(X.v)).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }); }}); }
[].forEach.call(D.querySelectorAll(".ck-thumb[data-show]"),function(x){ render(x,x.dataset.show); });
[].forEach.call(D.querySelectorAll(".ck-c[data-n]"),function(a){ var id=a.dataset.id, g=get("gwDone1")["c-"+id], n=Object.keys(prog().w).filter(function(k){ return k.indexOf(id+"/")===0; }).length, s=a.querySelector(".ck-st"); if(s&&(g||n)){ s.textContent=g?"Geschafft":Math.min(n,+a.dataset.n)+" von "+a.dataset.n+" Clips gesehen"; s.hidden=false; } });
try{ var o=D.getElementById("ckOwn"); if(o&&(/[?&]trainer\b/.test(location.search)||localStorage.getItem("gwEdVault")||localStorage.getItem("gwClipDrafts1"))) o.hidden=false; }catch(e){}
})();
