/* Blog: auf der Übersicht steht die Bibliothek als Beitragsrad (30.12.2026): eine Walze mit allen Beiträgen, zum Drehen, Ziehen und Wählen, daneben die Karte des gewählten Beitrags.
   Die Liste #bl bleibt die Quelle (ohne JavaScript ist sie normal zu sehen); Rubriken filtern das Rad (blog/#grammatik); selbst erstellte Beiträge werden einsortiert.
   Auf allen Blog-Seiten, nur auf den Geräten des Trainers: die Leiste zum Blog-Studio. Alle Klassen des Rads beginnen mit "bw-". */
(function(){
"use strict";
var D=document, nav=D.querySelector(".bf"), list=D.getElementById("bl"), none=D.getElementById("bnone"), more=D.getElementById("bmore"), lim=30, cur="";
var CATS={lernfeld:"Lernfeld",recherche:"Recherche",grammatik:"Grammatik",gateway:"Neues im Gateway"};
function show(cat){
  if(!nav||!list) return;
  var btn=nav.querySelector('[data-cat="'+cat+'"]'); if(!btn){ cat=""; btn=nav.querySelector('[data-cat=""]'); }
  cur=cat;
  [].forEach.call(nav.querySelectorAll("button"),function(b){ var on=b===btn; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  var n=0, its=[]; [].forEach.call(list.children,function(li){ var ok=!cat||li.getAttribute("data-cat")===cat; if(ok){ n++; its.push(li); } li.hidden=!ok||n>lim; });   /* ohne Rad: zuerst die neuesten 30 */
  if(none) none.hidden=n>0;
  if(more) more.hidden=!!W||n<=lim;
  if(W) W.set(its);
}
/* ---------- Beitragsrad ---------- */
var W=null;
function wheel(){
  var calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches), ROW=58, IT=[], pos=0, raf=0, sel=-1, pics={}, uid=0;
  var box=D.createElement("section"); box.className="bw"; box.id="bw";
  box.innerHTML='<p class="hint bw-h">Dreh das Rad, zieh daran oder klick einen Titel an. „Drehen“ sucht einen Beitrag für dich aus.</p>'
   +'<div class="bw-l"><div class="bw-d" id="bwD" role="listbox" tabindex="0" aria-label="Beiträge: mit den Pfeiltasten wählen, mit Enter öffnen"><div class="bw-m" aria-hidden="true"></div><div class="bw-s"></div></div>'
   +'<div class="bw-c"><button type="button" class="bw-b" data-d="-1" aria-label="Vorheriger Beitrag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>'
   +'<button type="button" class="btn key bw-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>Drehen</button>'
   +'<button type="button" class="bw-b" data-d="1" aria-label="Nächster Beitrag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><span class="bw-n" aria-hidden="true"></span></div></div>'
   +'<article class="bw-a" id="bwA" aria-live="polite"></article>';
  list.parentNode.insertBefore(box,list); list.hidden=true;
  var drum=box.querySelector(".bw-d"), slots=box.querySelector(".bw-s"), card=box.querySelector(".bw-a"), num=box.querySelector(".bw-n"), go=box.querySelector(".bw-go");
  function mod(a,n){ return ((a%n)+n)%n; }
  function txt(li,q){ var x=li.querySelector(q); return x?x.textContent:""; }
  function range(){ var n=IT.length, c=Math.min(n,7); return [-Math.floor((c-1)/2),Math.ceil((c-1)/2)]; }
  function draw(){
    var n=IT.length; if(!n){ slots.innerHTML=""; return; }
    var base=Math.round(pos), f=pos-base, r=range(), half=Math.min(2.6,(r[1]-r[0]+1)/2), h="", k, d, a, i, li;
    for(k=r[0];k<=r[1];k++){
      i=mod(base+k,n); li=IT[i]; d=k-f; a=Math.abs(d);
      h+='<div class="bw-i'+(a<.5?" on":"")+'" role="option" id="bwo'+i+'" data-i="'+i+'" aria-selected="'+(a<.5)+'" style="transform:translateY('+(d*ROW).toFixed(1)+'px) scaleY('+Math.cos(d*.3316).toFixed(3)+') scale('+(1-Math.min(a,3)*.055).toFixed(3)+');opacity:'+Math.max(0,1-Math.pow(a/(half+.45),2.2)).toFixed(3)+'"><b>'+esc(txt(li,".bm b"))+'</b><span lang="'+(li.querySelector("strong")||box).getAttribute("lang")+'">'+esc(txt(li,"strong"))+'</span></div>';
    }
    slots.innerHTML=h; drum.setAttribute("aria-activedescendant","bwo"+mod(base,n));
  }
  function esc(t){ return String(t).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function pic(li){
    var k=li.getAttribute("data-seed")||li.querySelector("a").getAttribute("href");
    if(!(k in pics)){ try{ pics[k]=window.GWBild?window.GWBild.svg({text:li.getAttribute("data-pt")||txt(li,"strong"),cat:li.getAttribute("data-cat"),icons:(li.getAttribute("data-pi")||"").split(" ").filter(Boolean),seed:k,alt:""}):""; }catch(e){ pics[k]=""; } }
    return pics[k];
  }
  function show1(){
    var n=IT.length; if(!n){ card.innerHTML=""; card.hidden=true; num.textContent=""; sel=-1; return; }
    var i=mod(Math.round(pos),n), li=IT[i]; card.hidden=false; num.textContent=(i+1)+" / "+n; box.classList.remove("mv");
    if(li===sel) return; sel=li;
    var a=li.querySelector("a"), m=li.querySelector(".bm"), p=pic(li);
    card.innerHTML=(p?'<a class="bw-p" href="'+esc(a.getAttribute("href"))+'" tabindex="-1" aria-hidden="true">'+p+'</a>':'')+'<div class="bw-x"><p class="bm">'+(m?m.innerHTML:"")+'</p><h3 lang="'+esc((li.querySelector("strong")||box).getAttribute("lang")||"de")+'">'+esc(txt(li,"strong"))+'</h3><p class="bt">'+esc(txt(li,".bt"))+'</p><p class="bw-r"><a class="btn key" href="'+esc(a.getAttribute("href"))+'">Beitrag lesen</a></p></div>';
  }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf=0; } }
  function to(t,ms){
    stop(); if(!IT.length) return;
    if(calm||!ms){ pos=mod(Math.round(t),IT.length); draw(); show1(); return; }
    var a=pos, t0=performance.now(); box.classList.add("mv");
    (function step(now){ var x=Math.min(1,(now-t0)/ms), e=1-Math.pow(1-x,ms>900?4:3); pos=a+(t-a)*e; draw(); if(x<1) raf=requestAnimationFrame(step); else { raf=0; pos=mod(Math.round(t),IT.length); draw(); show1(); } })(t0);
  }
  function by(d){ to(Math.round(pos)+d,220); }
  function open(){ var li=IT[mod(Math.round(pos),IT.length)], a=li&&li.querySelector("a"); if(a) location.href=a.href; }
  function spin(){
    var n=IT.length; if(n<2) return;
    var cur=mod(Math.round(pos),n), t=cur; while(t===cur) t=Math.random()*n|0;
    to(Math.round(pos)+mod(t-cur,n)+n*Math.max(1,Math.ceil(14/n)),calm?0:1900);
  }
  box.querySelector(".bw-c").addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b===go) spin(); else by(+b.getAttribute("data-d")); });
  drum.addEventListener("keydown",function(e){
    var k=e.key, n=IT.length; if(!n) return;
    if(k==="ArrowDown"||k==="ArrowRight") by(1); else if(k==="ArrowUp"||k==="ArrowLeft") by(-1); else if(k==="PageDown") by(3); else if(k==="PageUp") by(-3);
    else if(k==="Home") to(Math.round(pos)-mod(Math.round(pos),n),300); else if(k==="End") to(Math.round(pos)-mod(Math.round(pos),n)+n-1,300);
    else if(k==="Enter") open(); else if(k===" ") spin(); else return;
    e.preventDefault();
  });
  var wt=0; drum.addEventListener("wheel",function(e){ if(IT.length<2||!e.deltaY) return; e.preventDefault(); var now=Date.now(); if(now-wt<70) return; wt=now; by(e.deltaY>0?1:-1); },{passive:false});
  /* ziehen (Maus, Finger, Stift): die Walze folgt, beim Loslassen rastet sie ein, mit Schwung dreht sie weiter */
  var dr=null;
  drum.addEventListener("pointerdown",function(e){ if(e.button) return; stop(); dr={y:e.clientY,p:pos,mv:0,v:0,ly:e.clientY,lt:e.timeStamp,el:e.target.closest(".bw-i")}; try{ drum.setPointerCapture(e.pointerId); }catch(x){} });
  drum.addEventListener("pointermove",function(e){ if(!dr) return; var dy=e.clientY-dr.y; dr.mv=Math.max(dr.mv,Math.abs(dy)); if(dr.mv<5||IT.length<2) return; var dt=e.timeStamp-dr.lt; if(dt>0){ dr.v=(e.clientY-dr.ly)/dt; dr.ly=e.clientY; dr.lt=e.timeStamp; } pos=dr.p-dy/ROW; box.classList.add("mv"); draw(); });
  function up(e){
    if(!dr) return; var d=dr; dr=null;
    if(d.mv<5){ if(d.el){ var i=+d.el.getAttribute("data-i"), n=IT.length, cur=mod(Math.round(pos),n); if(i===cur) open(); else { var k=mod(i-cur,n); if(k>n/2) k-=n; to(Math.round(pos)+k,260); } } return; }
    var fl=Math.abs(d.v)>.35&&e.timeStamp-d.lt<90?-d.v*260/ROW:0; fl=Math.max(-12,Math.min(12,fl)); to(Math.round(pos+fl),fl?650:200);
  }
  drum.addEventListener("pointerup",up); drum.addEventListener("pointercancel",function(){ if(dr){ dr=null; to(Math.round(pos),200); } });
  return { set:function(a){ stop(); var keep=sel&&a.indexOf(sel); IT=a; sel=-1; pos=keep>0?keep:0; box.classList.toggle("one",a.length<2); drum.style.height=(Math.max(3,Math.min(5,a.length))*ROW)+"px"; box.hidden=!a.length; draw(); show1(); } };
}
if(nav&&list&&list.children.length) try{ W=wheel(); }catch(e){ W=null; list.hidden=false; }
function count(){
  if(!nav||!list) return;
  var c={}, all=0; [].forEach.call(list.children,function(li){ var k=li.getAttribute("data-cat"); c[k]=(c[k]||0)+1; all++; });
  Object.keys(c).forEach(function(k){ if(!nav.querySelector('[data-cat="'+k+'"]')&&CATS[k]){ var b=D.createElement("button"); b.type="button"; b.setAttribute("data-cat",k); b.setAttribute("aria-pressed","false"); b.innerHTML=CATS[k]+" <small></small>"; nav.appendChild(b); } });
  [].forEach.call(nav.querySelectorAll("button"),function(b){ var k=b.getAttribute("data-cat"), s=b.querySelector("small"); if(s) s.textContent=k?c[k]||0:all; });
}
if(nav){
  nav.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; var c=b.getAttribute("data-cat"); lim=30; try{ history.replaceState(null,"",c?"#"+c:location.pathname+location.search); }catch(x){} show(c); });
  addEventListener("hashchange",function(){ show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
if(more) more.addEventListener("click",function(){ lim+=30; show(cur); });
/* Selbst erstellte Beiträge nach Datum in die Liste einsortieren: die eigenen dieses Browsers (gwBlogMine, sofort) und die veröffentlichten (blog/gen/liste.json, alle 15 Minuten von .github/workflows/blog-liste.yml geholt).
   So steigt die Gesamtzahl mit jedem Klick auf „Zufall“ (Wunsch von Kip, 02.01.2027). Jeder Beitrag nur einmal: ein Eintrag je Thema, und keiner zu einem Thema, das schon einen Beitrag in der Bibliothek hat (B.X) */
var G=window.GWBlogGen, pub=[], selfs=function(){};
if(list&&G) (function(){
  var have={};
  selfs=function(){
    return G.base().then(function(B){
      var want={}, ch=false, M=G.mine();
      function put(c,d,own){ var p=G.parse(String(c)), h=p&&G.head(B,p); if(!h||!/^\d{4}-\d\d-\d\d$/.test(d)||B.X[p.t]||want[p.t]) return; want[p.t]=1;
        if(have[p.t]){ have[p.t].toggleAttribute("data-own",own); return; }
        var li=D.createElement("li"), e=G.esc; li.className="bp"; li.toggleAttribute("data-own",own); li.setAttribute("data-cat",h.cat); li.setAttribute("data-date",d); li.setAttribute("data-seed",p.c); li.setAttribute("data-pt",h.title);
        li.innerHTML='<a href="blog/neu/#'+e(p.c)+'"><span class="bm"><time datetime="'+d+'">'+G.datum(d)+'</time><b>'+e(G.KIND[p.k][1])+'</b>'+(h.lf?'<i>'+e(h.lf)+'</i>':'')+'<i>'+h.level+'</i><i>selbst erstellt</i></span><strong lang="'+h.lang+'">'+e(h.title)+'</strong><span class="bt">'+e(h.teaser)+'</span></a>';
        var at=null; [].some.call(list.children,function(o){ var t=o.querySelector("time"), x=o.getAttribute("data-date")||(t&&t.getAttribute("datetime"))||""; if(own?x<=d:x<d){ at=o; return true; } });
        list.insertBefore(li,at); have[p.t]=li; ch=true;
      }
      M.slice().reverse().forEach(function(x){ put(x.c,x.d,true); });   /* der neueste eigene steht zuletzt ganz oben */
      pub.forEach(function(x){ put(x[0],x[1],false); });
      Object.keys(have).forEach(function(t){ if(!want[t]){ have[t].remove(); delete have[t]; ch=true; } });
      if(ch){ count(); show(cur); }
      D.dispatchEvent(new Event("gwblogself"));
    }).catch(function(){});
  };
  selfs();
  fetch("blog/gen/liste.json").then(function(r){ return r.ok?r.json():[]; }).then(function(L){ if(L&&L.length){ pub=L; selfs(); } }).catch(function(){});
  D.addEventListener("gwblogmine",selfs); addEventListener("pageshow",selfs);
  addEventListener("storage",function(e){ if(e.key==="gwBlogMine"||e.key===null) selfs(); });
})();
/* Immer aktuelle Zahlen auf der Übersicht (Wunsch von Kip, 02.01.2027): alle 30 Sekunden und bei jeder Rückkehr zur Seite fragt sie blog/zahl.json (n = Anzahl, s = Kennung des Bestands; schreibt tools/blog_pages.py).
   Hat sich etwas geändert, holt sie die neue Übersicht und übernimmt neue Beiträge in Liste, Rad und alle Zahlen, ohne Neuladen. Selbst erstellte Beiträge zählt sie sofort mit (nur die dieses Browsers, gwBlogMine). */
if(nav&&list) (function(){
  var kick=D.querySelector(".kick"), sig=list.getAttribute("data-s")||"", busy=false, news=D.createElement("p");
  news.className="bneu"; news.hidden=true; news.setAttribute("role","status"); nav.parentNode.insertBefore(news,nav);
  function key(li){ var a=li.querySelector("a"); return a?a.getAttribute("href"):""; }
  function own(){ return list.querySelectorAll("li[data-own]").length; }
  function nums(){
    var n=list.children.length, d=new Date(), t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2), h=list.querySelectorAll('time[datetime="'+t+'"]').length, m=own();
    var s="BLOG · "+zahl(n)+(n===1?" Beitrag":" Beiträge")+(h?" · "+zahl(h)+" neu heute":"")+(m?" · "+zahl(m)+" von dir erstellt":"");
    if(kick&&kick.textContent!==s) kick.textContent=s;
    var bn=D.getElementById("blibn"); if(bn) bn.textContent=zahl(n);
  }
  function merge(html,s){
    var ul=new DOMParser().parseFromString(html,"text/html").getElementById("bl"); if(!ul||ul.getAttribute("data-s")!==s) return false;   /* die neue Seite ist noch nicht überall angekommen: nächste Runde */
    var old={}, now={}, add=[], ch=false;
    [].forEach.call(list.children,function(li){ old[key(li)]=li; });
    [].forEach.call(ul.children,function(li){ now[key(li)]=1; });
    Object.keys(old).forEach(function(k){ if(!now[k]&&!/^blog\/neu\//.test(k)){ list.removeChild(old[k]); ch=true; } });
    [].slice.call(ul.children).reverse().forEach(function(li,i,a){   /* von hinten: der Nachfolger steht dann schon in der Liste */
      if(old[key(li)]) return; var nx=i?D.querySelector('#bl a[href="'+key(a[i-1])+'"]'):null, c=D.importNode(li,true); c.classList.remove("first");
      list.insertBefore(c,nx?nx.closest("li"):null); add.unshift(c); ch=true;
    });
    if(!ch) return true;
    if(window.GWBlogPunkte) window.GWBlogPunkte.list();
    count(); show(cur); nums();
    if(add.length){ var a=add[0].querySelector("a"), st=add[0].querySelector("strong"); news.textContent=add.length===1?"Gerade neu: ":"Gerade "+add.length+" neue Beiträge, zuletzt: "; var l=D.createElement("a"); l.href=a.getAttribute("href"); l.textContent=st?st.textContent:""; if(st) l.lang=st.lang; news.appendChild(l); news.hidden=false; }
    return true;
  }
  function ask(){
    nums(); if(busy||D.hidden) return; busy=true;
    fetch("blog/zahl.json?"+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(z){
      if(!z||z.s===sig) return;
      return fetch("blog/?"+z.s+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok?r.text():""; }).then(function(h){ if(h&&merge(h,z.s)) sig=z.s; });
    }).catch(function(){}).then(function(){ busy=false; });
  }
  nums(); ask(); setInterval(ask,30000);
  D.addEventListener("visibilitychange",ask); addEventListener("pageshow",ask); addEventListener("focus",ask);
  D.addEventListener("gwblogself",nums);
})();
/* Bibliothek (blog/bibliothek/): die Zahl zählt beim Öffnen hoch; veröffentlichte selbst erstellte Beiträge kommen als Symbole dazu (ihre Skripte werden nur dann geladen) */
function zahl(n){ return String(n).replace(/\B(?=(\d{3})+$)/g,"."); }
var num=D.getElementById("lbn");
if(num){
  var total=+num.getAttribute("data-n")||0;
  if(total>1&&window.requestAnimationFrame&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){   /* total kann währenddessen noch wachsen (selbst erstellte Beiträge) */
    var t0=0; requestAnimationFrame(function step(t){ if(!t0) t0=t; var k=Math.min(1,(t-t0)/900); num.textContent=zahl(Math.round(total*(1-Math.pow(1-k,3)))); if(k<1) requestAnimationFrame(step); });
  }
  /* Auswahl per Drop-down: Rubrik, Lernfeld, Niveau. Alles andere wird ausgeblendet (auch der Kasten "Neu im Blog"); die Auswahl steht in der Adresse, z. B. blog/bibliothek/#lf2 oder #grammatik+b1-b2 */
  var fb=D.getElementById("lbf"), filt=function(){};
  if(fb){
    var sR=D.getElementById("lbR"), sL=D.getElementById("lbL"), sV=D.getElementById("lbV"), st=D.getElementById("lbS"), bx=D.getElementById("lbX"), bc=D.getElementById("lbC"), em=D.getElementById("lbE"), top=D.querySelector(".lbtop"), jn=D.querySelector(".lbj");
    var slug=function(v){ return String(v).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); };
    var secs=function(){ return [].slice.call(D.querySelectorAll('section[id^="lb-"]')); };
    var pickOpt=function(sel,part){ for(var i=1;i<sel.options.length;i++) if(slug(sel.options[i].value)===part){ sel.selectedIndex=i; return true; } return false; };
    var fromHash=function(){
      sR.selectedIndex=sL.selectedIndex=sV.selectedIndex=0;
      var h=""; try{ h=decodeURIComponent(location.hash.slice(1)); }catch(e){}
      h.split("+").forEach(function(p){ p=slug(p.replace(/^lb-/,"")); if(p) pickOpt(sL,p)||pickOpt(sR,p)||pickOpt(sV,p); });
    };
    var toHash=function(){
      var a=[sR.value,sL.value,sV.value].filter(Boolean).map(slug).join("+");
      try{ history.replaceState(null,"",a?"#"+a:location.pathname+location.search); }catch(e){}
    };
    filt=function(){
      var r=sR.value, l=sL.value, v=sV.value, on=!!(r||l||v), shown=0, all=0;
      secs().forEach(function(sec){
        var k=sec.id.slice(3), lis=sec.querySelectorAll(".lbg li"), n=0;
        for(var i=0;i<lis.length;i++){ var li=lis[i], ok=(!r||k===r)&&(!l||li.getAttribute("data-lf")===l)&&(!v||li.getAttribute("data-lv")===v); li.hidden=!ok; if(ok) n++; }
        all+=lis.length; shown+=n; sec.hidden=!n;
        var c=sec.querySelector(".lbc"); if(c) c.textContent=n;
      });
      if(top) top.hidden=on;
      if(em) em.hidden=!!shown;
      bx.hidden=bc.hidden=!on;
      var names=[sR,sL,sV].filter(function(s){ return s.value; }).map(function(s){ return s.options[s.selectedIndex].text.replace(/ \(\d+\)$/,""); });
      st.textContent=on?(zahl(shown)+" von "+zahl(all)+" Beiträgen · "+names.join(" · ")):("Alle "+zahl(all)+" Beiträge. Wähle eine Rubrik, ein Lernfeld oder ein Niveau, um nur diese Beiträge zu sehen.");
    };
    [sR,sL,sV].forEach(function(s){ s.addEventListener("change",function(){ toHash(); filt(); }); });
    bx.addEventListener("click",function(){ sR.selectedIndex=sL.selectedIndex=sV.selectedIndex=0; toHash(); filt(); sR.focus(); });
    bc.addEventListener("click",function(){
      var u=location.href, done=function(){ var t=bc.textContent; bc.textContent="Link kopiert"; setTimeout(function(){ bc.textContent=t; },1800); };
      if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done,function(){ window.prompt("Link zu dieser Auswahl:",u); }); else window.prompt("Link zu dieser Auswahl:",u);
    });
    window.addEventListener("hashchange",function(){ fromHash(); filt(); });
    fb.hidden=false; if(jn) jn.hidden=true;
    fromHash(); filt();
  }
  /* Auch die Bibliothek bleibt offen aktuell: neue Beiträge, Zahlen und der Kasten „Neu im Blog“ ohne Neuladen (wie auf der Übersicht) */
  var lt=D.querySelector(".lbtop"), ls=lt&&lt.getAttribute("data-s")||"", lb=false, extra=0;
  var fresh=function(h,s){
    var N=new DOMParser().parseFromString(h,"text/html"), nt=N.querySelector(".lbtop"), prev=null; if(!nt||nt.getAttribute("data-s")!==s) return false;
    lt.innerHTML=nt.innerHTML; num=D.getElementById("lbn"); total=(+num.getAttribute("data-n")||0)+extra; num.setAttribute("data-n",total); num.textContent=zahl(total);
    [].forEach.call(N.querySelectorAll('section[id^="lb-"]'),function(x){
      if(x.id==="lb-selbst") return; var o=D.getElementById(x.id);
      if(o) o.innerHTML=x.innerHTML; else { o=D.importNode(x,true); var at=prev?prev.nextSibling:D.querySelector('section[id^="lb-"]'); at.parentNode.insertBefore(o,at); } prev=o;
    });
    ["lbR","lbL","lbV"].forEach(function(i){ var a=D.getElementById(i), b=N.getElementById(i); if(!a||!b) return; var v=a.value, own=a.querySelector('option[value="selbst"]'); a.innerHTML=b.innerHTML; if(own) a.appendChild(own); a.value=v; if(a.selectedIndex<0) a.selectedIndex=0; });
    filt(); return true;
  };
  var check=function(){
    if(!lt||lb||D.hidden) return; lb=true;
    fetch("blog/zahl.json?"+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(z){ if(!z||z.s===ls) return; return fetch("blog/bibliothek/?"+z.s+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok?r.text():""; }).then(function(h){ if(h&&fresh(h,z.s)) ls=z.s; }); }).catch(function(){}).then(function(){ lb=false; });
  };
  check(); setInterval(check,30000); D.addEventListener("visibilitychange",check); window.addEventListener("focus",check);
  var load=function(u){ return new Promise(function(ok,no){ var s=D.createElement("script"); s.src=u; s.onload=ok; s.onerror=no; D.head.appendChild(s); }); };
  /* Abschnitt „Selbst erstellt“: eigene Beiträge dieses Browsers und veröffentlichte; zählen in der großen Zahl mit */
  var pubs=[], tools=null, ownL=function(){ try{ var a=JSON.parse(localStorage.getItem("gwBlogMine")||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; } };
  var selbst=function(){
    var L=ownL().map(function(x){ return [String(x.c),String(x.d)]; }).concat(pubs); if(!L.length&&!extra) return;
    tools=tools||load("blog/bild.js").then(function(){ return load("blog/gen/gen.js"); });
    return tools.then(function(){ return window.GWBlogGen.base(); }).then(function(B){
      var G=window.GWBlogGen, box=D.getElementById("lb-selbst"), ul=box&&box.querySelector("ul"), n=0, once={}; if(!ul) return;
      ul.innerHTML="";
      L.sort(function(a,b){ return a[1]<b[1]?1:a[1]>b[1]?-1:0; }).forEach(function(x){
        var p=G.parse(x[0]), h=p&&G.head(B,p); if(!h||B.X[p.t]||once[p.t]) return; once[p.t]=1;
        var li=D.createElement("li"); li.setAttribute("data-lf",h.lf||""); li.setAttribute("data-lv",h.level||""); li.innerHTML='<a href="blog/neu/#'+G.esc(p.c)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+window.GWBild.path(window.GWBild.pick({text:h.title,cat:h.cat})[0])+'"/></svg>'+(h.lf?'<i>'+G.esc(h.lf)+'</i>':'')+'<span lang="'+h.lang+'">'+G.esc(h.title)+'</span></a>';
        ul.appendChild(li); n++;
      });
      box.hidden=!n; box.querySelector(".lbc").textContent=n; total+=n-extra; extra=n; num.setAttribute("data-n",total); num.textContent=zahl(total);
      var w=num.nextElementSibling; if(w&&total>1) w.textContent="Beiträge in der Bibliothek";
      var kk=D.querySelector(".kick"); if(kk) kk.textContent="BLOG · Bibliothek · "+zahl(total)+" Beiträge";
      var so=D.getElementById("lbR"); if(so){ var o=so.querySelector('option[value="selbst"]'); if(!n){ if(o) o.remove(); } else { if(!o){ o=D.createElement("option"); o.value="selbst"; so.appendChild(o); } o.textContent="Selbst erstellt ("+n+")"; if(/(^|[#+])(lb-)?selbst($|\+)/.test(location.hash)) so.value="selbst"; } }
      filt();
    }).catch(function(){});
  };
  selbst();
  fetch("blog/gen/liste.json").then(function(r){ return r.ok?r.json():[]; }).then(function(L){ if(L&&L.length){ pubs=L; selbst(); } }).catch(function(){});
  window.addEventListener("pageshow",function(e){ if(e.persisted) selbst(); });
  window.addEventListener("storage",function(e){ if(e.key==="gwBlogMine"||e.key===null) selbst(); });
}
/* Leiste des Trainers: nur mit ?trainer in der Adresse oder auf Geräten, auf denen sein Sprach-Editor eingerichtet ist */
try{ var s=D.getElementById("bown"); if(s&&(/[?&]trainer\b/.test(location.search)||localStorage.getItem("gwEdVault"))) s.hidden=false; }catch(e){}
})();
