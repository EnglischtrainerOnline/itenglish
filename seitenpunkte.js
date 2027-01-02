/* Punkte auf jeder Seite (31.12.2026, Kips Wunsch): Jede Seite des Gateways zeigt unter der Kopfzeile, wie viele Fragen zu ihr schon gelöst und wie viele noch offen sind,
   und bietet einen Knopf, mit dem man sofort Punkte sammelt. Eine Datei für alle Teile, geladen von suche.js; keine Seite braucht eine Änderung.
   Welche Fragen zu einer Seite gehören:
     Themenseite thema/<lf>/<thema>/   die 50 Fragen des Themas, dazu die Fragen auf A1 und C1–C2, falls es sie gibt (Stücke c3a, c3c)          Lernfeld-Seite thema/<lf>/ und gateway/#<lf>   alle Fragen des Lernfelds
     Quiz mit Code (quiz/#t-lf1-c3)    die Fragen dieses Quiz            Blogbeitrag   seine eigenen Übungen (blog/punkte.js, GWBlogPunkte.page)
     alle anderen Seiten               Tabelle SEITEN in tools/build_punkte.mjs -> punkte/seiten.json; Seiten ohne eigenes Thema (Startseite, Themenpool, Quiz …) zählen das ganze Gateway ("*").
   Zahlen: punkte/*.json enthalten je Thema die Kennungen der Fragen (GWDone.id, geloest.js). Gelöst = Kennung steht im Verzeichnis der gelösten Fragen (gwSolved1).
   Es sind dieselben Fragen wie auf der Seite Quiz, in den Tests und auf den Themenseiten: Was dort gelöst wird, zählt hier, und umgekehrt (jede Frage gibt nur einmal Punkte).
   Knopf: öffnet das Quiz als Fenster (gateway/quizbox.js) mit 10 offenen Fragen aus einem zufälligen Thema der Seite, das noch offene Fragen hat. Punkte zählen wie beim Quiz (qgProg1, Rangliste „Quiz“),
   die Runde zählt für die Meilensteine (Kennung des Themas). Ganzes Gateway: Der Knopf führt zum Zufallsquiz (quiz/#zufall). Blogbeitrag: Der Knopf springt zu den Übungen.
   Neue Seite: eine Zeile in SEITEN, dann  node tools/build_punkte.mjs.   Nicht da: in einem Frame, mit ?embed=, beim Drucken, während eines Spiels (body.playing) und im Vollbild.
   Für andere Dateien: window.GWSeite = {count(): Promise {done, n}, refresh()}. Alle Klassen beginnen mit "gsp". */
(function(){
"use strict";
if(window.GWSeite) return;
var D=document, W=window, BASE=(D.currentScript&&D.currentScript.src||"").replace(/seitenpunkte\.js.*$/,"");
try{ if(W.top!==W.self||/[?&]embed=/.test(location.search)) return; }catch(e){ return; }
var ROOT=""; try{ ROOT=new URL(BASE).pathname; }catch(e){}
var FILE={r:"gateway/research-quiz.json",h:"gateway/history-quiz.json",f:"gateway/spot-quiz.json",g:"gateway/grammar-ws.json",v:"gateway/gaming-quiz.json",w:"gateway/tutorial-quiz.json",x:"gateway/rfc-quiz.json",o:"gateway/original-quiz.json",y:"gateway/kali-quiz.json",i:"gateway/linux-quiz.json",l:"gateway/wortlisten-quiz.json"};
var NAME={t:"Lernfeld",g:"Grammatik",r:"Recherche",h:"Computergeschichte",f:"Häufige Fehler",v:"Videospiele",w:"Tutorials",x:"RFC-Index",o:"Originaltexte",y:"Kali Linux",i:"Linux",l:"Wortlisten"};
var cache={}, neu=false, MAP=null, row=null, cur=null, seq=0, tm=0;
function get(u,text){ return cache[u]||(cache[u]=(neu&&/^punkte\//.test(u)?fetch(BASE+u+"?"+MAP.n,{cache:"no-store"}):fetch(BASE+u)).then(function(r){ if(!r.ok) throw new Error(u); return text?r.text():r.json(); }).catch(function(e){ delete cache[u]; throw e; })); }
function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function DN(){ return W.GWDone; }

/* ---------- Welche Fragen gehören zu dieser Seite? -> {key, blog} oder {key, sl: [Stücke]} ---------- */
function lfOf(x){ x=String(x).toLowerCase(); return MAP.lfs.filter(function(l){ return l.toLowerCase()===x; })[0]||""; }
function fromCode(code){
  var m=/^t-([a-z0-9-]{2,12}?)-(all|[ceh]\d{1,3}[ac]?)(?:-|$)/.exec(code), lf;
  if(m){ lf=lfOf(m[1]); return lf?["t:"+lf+":"+(m[2]==="all"?"*":m[2])]:null; }
  m=/^g-(\d{1,3})(?:-|$)/.exec(code); if(m) return ["g:"+m[1]];
  m=/^([rhfvwxoyi])-([tc])(\d{1,3})(?:-|$)/.exec(code); if(m) return [m[1]+":"+(m[2]==="t"?m[3]:"*")];
  return null;
}
function where(){
  var rel=location.pathname.indexOf(ROOT)===0?location.pathname.slice(ROOT.length):"", h=location.hash.slice(1), m, a, lf, sl;
  rel=rel.replace(/index\.html$/,"");
  if(rel==="gateway/"){
    var r="pool"; try{ r=W.GWPages?W.GWPages.route(h):(h.split("?")[0]||"pool"); }catch(e){}
    if(r==="pool"){ lf=lfOf(h.split("?")[0]); if(lf) return {key:"gateway/#"+lf,sl:["t:"+lf+":*"]}; }
    return {key:"gateway/#"+r,sl:MAP.p["gateway/#"+r]||["*"]};
  }
  if(rel==="quiz/"){ sl=fromCode(h); return {key:"quiz/#"+(sl?sl[0]:""),sl:sl||MAP.p[rel]||["*"]}; }
  m=/^thema\/([^\/]+)\/(?:([^\/]+)\/)?$/.exec(rel);
  if(m){
    lf=lfOf(m[1]);
    if(lf&&m[2]){ a=D.querySelector('a[href*="quiz/#t-"]'); sl=a&&fromCode(String(a.getAttribute("href")).split("#")[1]||""); if(sl) return {key:rel,sl:[sl[0],sl[0]+"a",sl[0]+"c"]}; }
    if(lf) return {key:rel,sl:["t:"+lf+":*"]};
  }
  if(/^blog\/[^\/]+\/$/.test(rel)&&!MAP.p[rel]&&D.querySelector(".bv[data-id],.bk[data-id],.bq[data-id]")) return {key:rel,blog:true};
  return {key:rel,sl:MAP.p[rel]||["*"]};
}

/* ---------- Kennungen holen und zählen ---------- */
function chunks(s){ var a=[], i; for(i=0;i+7<=s.length;i+=7) a.push(s.substr(i,7)); return a; }
/* Stück -> Promise [[Stück eines einzelnen Themas, [Kennungen]], …] */
function parts(s){
  var m=/^([tgrhfvwxoyli]):(.+)$/.exec(s), b, k, lf, i;
  if(!m) return Promise.resolve([]);
  b=m[1]; k=m[2];
  if(b==="t"){ i=k.lastIndexOf(":"); lf=k.slice(0,i); k=k.slice(i+1);
    return get("punkte/t-"+lf+".json").then(function(o){ return Object.keys(o).filter(function(x){ return k==="*"||x===k; }).map(function(x){ return ["t:"+lf+":"+x,chunks(o[x])]; }); }); }
  return get("punkte/"+b+".json").then(function(o){ return Object.keys(o).filter(function(x){ return k==="*"||x===k; }).map(function(x){ return [b+":"+x,chunks(o[x])]; }); });
}
function pool(sl){ return Promise.all(sl.map(parts)).then(function(a){ var out=[], had={}; a.forEach(function(l){ l.forEach(function(p){ if(!had[p[0]]){ had[p[0]]=1; out.push(p); } }); }); return out; }); }
function memo(key,val){
  var k="gwSeite:"+key, d=DN(), n=d?d.n():0;
  try{ if(val){ sessionStorage.setItem(k,JSON.stringify([MAP.v,MAP.n,n,val.done,val.n])); return val; }
    var a=JSON.parse(sessionStorage.getItem(k)||"null"); if(Array.isArray(a)&&a[0]===MAP.v&&a[1]===MAP.n&&a[2]===n) return {done:a[3],n:a[4]}; }catch(e){}
  return null;
}
function count(P){
  var d=DN(), m;
  if(P.blog){ var b=W.GWBlogPunkte&&W.GWBlogPunkte.page?W.GWBlogPunkte.page():null; return Promise.resolve(b&&b.n?b:null); }
  m=memo(P.key); if(m) return Promise.resolve(m);
  if(P.sl.indexOf("*")>-1) return get("punkte/alle.txt",true).then(function(s){ var n=0, i; if(d) for(i=0;i+7<=s.length;i+=7) if(d.has(s.substr(i,7))) n++; return memo(P.key,{done:n,n:Math.floor(s.length/7)}); });
  return pool(P.sl).then(function(ps){ var all=new Set(), n=0; ps.forEach(function(p){ p[1].forEach(function(x){ all.add(x); }); }); if(d) all.forEach(function(x){ if(d.has(x)) n++; }); return memo(P.key,{done:n,n:all.size}); });
}

/* ---------- Fragen eines Themas für das Quiz-Fenster ---------- */
var NOSHUF=/\b(of the above|of these answers|of the options)\b|^(both|neither) [A-D]\b/i;
function gapFull(x){ var a=String(x[1]).split(" / "), i=0; return String(x[0]).replace(/_{3,}/g,function(){ return a[Math.min(i++,a.length-1)]; }); }
function uniq(list){ var seen={}; return list.filter(function(q){ var k=q.q+"|"+q.o[q.a]; if(seen[k]||new Set(q.o).size!==4) return false; seen[k]=1; return true; }); }
function questions(s){
  var m=/^([tgrhfvwxoyli]):(.+)$/.exec(s), b=m[1], k=m[2], i, lf;
  if(b==="t"){ i=k.lastIndexOf(":"); lf=k.slice(0,i); k=k.slice(i+1);
    var v=(/[ac]$/.exec(k)||[""])[0], no=parseInt(k.slice(1),10);
    return get("gateway/"+(v?"niveau/":"q-")+lf+".json").then(function(Q){
      var t=Q.topics.filter(function(y){ return y.s.charAt(0)===k.charAt(0)&&y.n===no&&(y.v||"")===v; })[0]; if(!t) throw new Error(s);
      return {title:t.t,kick:lf+(v?" · Niveau "+(v==="a"?"A1":"C1–C2"):"")+" · Fragen zu dieser Seite",en:true,id:"t-"+lf.toLowerCase()+"-"+k,more:[["Thema im Themenpool öffnen",BASE+"gateway/#"+lf.toLowerCase()]],
        list:uniq(t.q.filter(function(q){ return q.o&&q.o.length===4&&!q.o.some(function(o){ return NOSHUF.test(o); }); }).map(function(q){ return {q:q.q,o:q.o,a:q.a,e:q.e||"",de:v==="a"}; }))};
    }); }
  if(b==="g") return Promise.all([get(FILE.g),get("blog/gen/index.json")]).then(function(a){
    var it=a[0].u[k], x=a[1].g.filter(function(g){ return String(g[0])===k; })[0]; if(!it) throw new Error(s);
    return {title:x?x[1]:"Grammatik",kick:"Grammatik · Unit "+k+" · Fragen zu dieser Seite",en:true,id:"g-"+k,more:[["Grammatik: alle Units",BASE+"gateway/#grammar"]],
      list:uniq(it.map(function(y){ var spot=typeof y[0]==="number", gap=!spot&&y[0].indexOf("___")>=0; return {q:spot?"Which sentence is correct?":y[0],o:y.slice(1,5),a:0,e:gap?gapFull(y):"",sent:gap}; }))};
  });
  /* Wortlisten: dieselben Fragen, Kennungen und Punkte wie das Quiz auf der Seite selbst (gateway/wortlisten.js) */
  if(b==="l") return get(FILE.l).then(function(M){
    if(!M.s[k]) throw new Error(s);
    return {title:"Wortlisten: "+k,kick:"Niveau B2–C1 · Fragen zu dieser Seite",id:"wl-"+k,pk:"wlProg1",more:[["Wichtige Wörter in "+k,BASE+"gateway/#wortlisten?b=lernfeld&lf="+k+"&w=alle&n=50"]],
      list:M.s[k].map(function(i){ var q=M.q[i]; return {h:1,k:"wk|"+q[1].toLowerCase(),q:'<span lang="en">'+esc(q[0])+"</span>",o:q.slice(1,5).map(esc),a:0,de:true,e:'<b lang="en">'+esc(q[1])+"</b> = "+esc(q[5])}; })};
  });
  return get(FILE[b]).then(function(M){
    var t=M.t[+k], f=b==="f"; if(!t) throw new Error(s);
    return {title:t.t,kick:NAME[b]+" · "+t.c+" · Fragen zu dieser Seite",en:!f,id:b+"-t"+k,more:[],
      list:uniq(M.q.filter(function(q){ return q[0]===+k; }).map(function(q){ return {q:f?"Which sentence is correct?":q[1],o:f?q.slice(1,5):q.slice(2,6),a:0,e:q[f?5:6]||"",de:true}; }))};
  });
}
function onQuiz(){ return location.pathname.replace(/index\.html$/,"")===ROOT+"quiz/"; }
/* Stück eines Themas -> Code der Seite Quiz (quiz/#t-lf1-c3, #g-12, #r-t5) */
function code(s){ var m=/^([tgrhfvwxoyli]):(.+)$/.exec(s), k=m[2], i=k.lastIndexOf(":"); return m[1]==="t"?"t-"+k.slice(0,i).toLowerCase()+"-"+k.slice(i+1):m[1]==="g"?"g-"+k:m[1]+"-t"+k; }
function box(){
  if(W.GWBox) return Promise.resolve();
  return cache.box||(cache.box=new Promise(function(ok,no){ var s=D.createElement("script"); s.src=BASE+"gateway/quizbox.js"; s.onload=function(){ ok(); }; s.onerror=function(){ delete cache.box; s.remove(); no(new Error("quizbox")); }; D.body.appendChild(s); }));
}
function play(P,btn){
  if(P.blog){ var st=D.querySelector(".bv[data-id],.bk[data-id],.bq[data-id]"); if(st) st.scrollIntoView({behavior:"smooth",block:"start"}); return; }
  if(btn.disabled) return; btn.disabled=true; btn.setAttribute("aria-busy","true");
  function free(){ btn.disabled=false; btn.removeAttribute("aria-busy"); }
  var d=DN();
  Promise.all([pool(P.sl),box()]).then(function(a){
    var ps=a[0].filter(function(p){ return p[1].length; }), open=ps.filter(function(p){ return !d||p[1].some(function(x){ return !d.has(x); }); }), from=open.length?open:ps;
    if(!from.length) throw new Error("leer");
    var s=from[Math.floor(Math.random()*from.length)][0], g=D.getElementById("qg");
    /* Läuft auf der Seite schon ein Quiz (Themenseite, Übungsseite, Seite Quiz), kann kein zweites im Fenster daneben laufen: dann dasselbe Thema auf der Seite Quiz öffnen */
    if(onQuiz()||(g&&!g.closest("dialog.qb"))){ free(); var u=BASE+"quiz/#"+code(s); if(onQuiz()){ if(location.hash==="#"+code(s)) W.dispatchEvent(new Event("hashchange")); else location.hash=code(s); W.scrollTo(0,0); } else location.href=u; return null; }
    return questions(s);
  }).then(function(O){
    if(!O) return;
    free(); if(!O.list.length) throw new Error("leer");
    O.n=10; O.done=function(){ refresh(true); };
    W.GWBox.open(O);
  }).catch(function(){ free(); note("Die Fragen konnten nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal."); });
}

/* ---------- Zeile unter der Kopfzeile ---------- */
var CSS=
".gsp{--a:var(--th-a,var(--accent,#00B2CA));position:relative;z-index:7;margin:0;padding:14px 0 0;color:#e8f1f5;font:500 15px/1.4 Outfit,'Segoe UI',system-ui,sans-serif;text-align:left;color-scheme:dark;-webkit-font-smoothing:antialiased}.gsp[hidden]{display:none!important}.gsp *{box-sizing:border-box}"
+".gspI{max-width:1180px;margin:0 auto;padding:0 24px}"
+".gspR{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:9px 10px 9px 16px;border:1px solid color-mix(in srgb,var(--a) 45%,#1f3040);border-radius:14px;background:linear-gradient(90deg,color-mix(in srgb,var(--a) 12%,#0e1722),#0e1722 70%)}"
+".gspL{display:inline-flex;align-items:center;gap:8px;margin:0;font-weight:600;letter-spacing:.01em;color:#e8f1f5}.gspL svg{flex:none;color:var(--a)}"
+".gspN{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin:0 auto 0 0;color:#92a8b8}.gspN span{display:inline-flex;align-items:baseline;gap:6px;padding:3px 11px;border-radius:999px;background:#070d14;border:1px solid #1f3040;white-space:nowrap}"
+".gspN b{font:600 16px/1.3 'IBM Plex Mono',ui-monospace,monospace;color:#e8f1f5}.gspN .gspOk b{color:#6FE3A1}.gspN .gspOk{border-color:#1f4a3a}.gspN .gspTo b{color:#FFD65C}"
+".gspB{min-height:40px;margin:0;padding:7px 18px;border-radius:999px;border:1.5px solid var(--a);background:var(--a);color:var(--accent-ink,#031E24);font:600 15px/1.2 Outfit,'Segoe UI',system-ui,sans-serif;letter-spacing:0;text-transform:none;text-decoration:none;cursor:pointer;display:inline-flex;align-items:center;white-space:nowrap;box-shadow:none;width:auto}"
+".gspB:hover{filter:brightness(1.12)}.gspB:focus-visible{outline:2px solid #fff;outline-offset:2px}.gspB[disabled]{opacity:.6;cursor:progress}.gspB.gspFree{background:transparent;color:#e8f1f5}"
+".gspR:has(.gspQ) .gspQ{margin-left:-6px}.gspM{flex-basis:100%;margin:0;font-size:14px;color:#FFB59E}"
+"body.playing .gsp,:fullscreen .gsp,html:has(.an-full) .gsp{display:none}"
/* Handy (Wunsch von Kip, 1.1.2027, kompakter Kopf): eine Zeile statt drei. Der Text „Fragen zu dieser Seite“ (.gspT) ist bis 520 px nur noch für Vorleseprogramme da, der Stern bleibt; passt der Knopf nicht mehr daneben, rutscht er rechts in eine zweite Zeile. */
+"@media(max-width:720px){.gsp{padding-top:10px;font-size:14px}.gspI{padding:0 12px!important}.gspR{gap:6px 8px;padding:7px 8px 7px 12px}.gspN{margin-right:0;gap:6px}.gspB{flex:0 0 auto;margin-left:auto;min-height:36px;padding:6px 13px;font-size:14px}}@media(max-width:520px){.gspT{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.gspN span{padding:3px 8px;gap:5px;font-size:13px}.gspN b{font-size:14px}.gspX{display:none}}@media(max-width:520px){.gspB.gspQ{margin-left:0;padding:6px 10px}}@media(min-width:371px) and (max-width:520px){.gspR,.gspN{flex-wrap:nowrap}.gspR{gap:6px;padding-left:10px}.gspL svg{width:16px;height:16px}.gspN span{padding:3px 7px;gap:4px}}@media print{.gsp{display:none!important}}";
var STAR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.6l6.1-.8z"/></svg>';
function place(){
  if(!D.body) return false;
  var nav=D.querySelector("nav.site,nav.gnav"); if(!nav) return false;
  var bar=D.querySelector(".bar .eto"), anchor=D.querySelector(".gwkB")||(bar&&bar.closest(".bar"))||D.querySelector(".gwaB")||nav;
  if(!row){ var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=CSS; D.head.appendChild(st); row=D.createElement("div"); row.className="gsp"; row.lang="de"; row.hidden=true; row.innerHTML='<div class="gspI"><div class="gspR" role="group" aria-label="Punkte auf dieser Seite"></div></div>'; }
  if(anchor.nextSibling!==row) anchor.parentNode.insertBefore(row,anchor.nextSibling);
  /* gleiche Breite und Ränder wie das Menü */
  try{ var w=nav.querySelector(".in,.wrap"), cs=w&&getComputedStyle(w), I=row.firstChild; if(cs){ if(cs.maxWidth!=="none") I.style.maxWidth=cs.maxWidth; I.style.paddingLeft=cs.paddingLeft; I.style.paddingRight=cs.paddingLeft; } }catch(e){}
  return true;
}
/* Quiz-Generator (quizneu.js, 2.1.2027): neue Quizze zu den Inhalten dieser Seite, zufällig oder selbst zusammengestellt. Seiten ohne eigenes Thema und Blogbeiträge: alle Bereiche. */
function gen(){ return W.GWQuizNeu?Promise.resolve():cache.gen||(cache.gen=new Promise(function(ok,no){ var s=D.createElement("script"); s.src=BASE+"quizneu.js"; s.onload=function(){ ok(); }; s.onerror=function(){ delete cache.gen; s.remove(); no(new Error("quizneu")); }; D.body.appendChild(s); })); }
function neuesQuiz(P,b){ b.disabled=true; gen().then(function(){ b.disabled=false; W.GWQuizNeu.open({sl:P.sl||["*"]}); },function(){ b.disabled=false; note("Der Quiz-Generator konnte nicht geladen werden. Prüfe die Verbindung."); }); }
/* Link zu einem erstellten Quiz: ?neu=Code */
function neuLink(){ var c=new URLSearchParams(location.search).get("neu"); if(c) gen().then(function(){ return W.GWQuizNeu.start(c); }).catch(function(){ note("Dieses Quiz konnte nicht geöffnet werden. Prüfe den Link."); }); }
function note(t){ var R=row&&row.querySelector(".gspR"); if(!R) return; var p=R.querySelector(".gspM"); if(!p){ p=D.createElement("p"); p.className="gspM"; p.setAttribute("role","status"); R.appendChild(p); } p.textContent=t; }
function paint(P,c){
  var R=row.querySelector(".gspR"), all=P.sl&&P.sl.indexOf("*")>-1, left=Math.max(0,c.n-c.done), w=P.blog?"Aufgaben":"Fragen";
  var label=P.blog?"Aufgaben in diesem Beitrag":all?"Fragen im ganzen Gateway":"Fragen zu dieser Seite";
  var btn=P.blog?(left?"Zu den Übungen":"Übungen ansehen"):all?'Zufallsquiz<span class="gspX">&nbsp;starten</span>':left?"Punkte sammeln":"Ohne Punkte wiederholen";
  R.innerHTML='<p class="gspL">'+STAR+'<span class="gspT">'+esc(label)+'</span></p><p class="gspN" aria-live="polite"><span class="gspOk"><b>'+nf(c.done)+'</b> gelöst</span><span class="gspTo"><b>'+nf(left)+'</b> offen</span></p>'
    +(all?'<a class="gspB" href="'+esc(BASE)+'quiz/#zufall">'+btn+'</a>':'<button type="button" class="gspB'+(left||P.blog?"":" gspFree")+'">'+btn+'</button>');
  R.title=left?"10 Punkte je richtiger Antwort. Jede "+(P.blog?"Aufgabe":"Frage")+" gibt nur einmal Punkte.":"Alle "+w+" dieser Seite sind gelöst.";
  var b=R.querySelector("button.gspB"); if(b) b.onclick=function(){ play(P,b); };
  var a=R.querySelector("a.gspB"); if(a&&onQuiz()) a.onclick=function(e){ e.preventDefault(); if(location.hash==="#zufall") W.dispatchEvent(new Event("hashchange")); else location.hash="zufall"; };
  var n=D.createElement("button"); n.type="button"; n.className="gspB gspFree gspQ"; n.title="Neues Quiz erstellen: zufällig oder selbst zusammengestellt"; n.setAttribute("aria-label","Quiz erstellen"); n.innerHTML='<span aria-hidden="true">🎲</span><span class="gspX">&nbsp;Quiz erstellen</span>'; n.onclick=function(){ neuesQuiz(P,n); }; R.appendChild(n);
  row.hidden=false;
}
function refresh(force){
  if(!MAP||!place()) return Promise.resolve(null);
  var P=where(), my=++seq; cur=P;
  if(force) try{ sessionStorage.removeItem("gwSeite:"+P.key); }catch(e){}
  /* "gwseite": Die Zeile ist entschieden (da oder nicht da); suche.js (RAHMEN) gibt dann den freigehaltenen Platz auf. */
  var fertig=function(){ try{ W.dispatchEvent(new Event("gwseite")); }catch(e){} };
  return count(P).then(function(c){ if(my!==seq) return c; if(!c||!c.n){ row.hidden=true; fertig(); return c; } paint(P,c); fertig(); return c; },function(){ if(my===seq&&row) row.hidden=true; fertig(); return null; });
}
function soon(){ clearTimeout(tm); tm=setTimeout(function(){ refresh(); },40); }
/* Kommen neue Fragen ins Gateway, während die Seite offen ist (oder war noch ein alter Stand gespeichert): jede Minute und bei jeder Rückkehr nachsehen, Zahlen ohne Neuladen übernehmen (Wunsch von Kip, 02.01.2027) */
var asks=0;
function look(){
  if(D.hidden||!MAP||Date.now()-asks<20e3) return; asks=Date.now();
  fetch(BASE+"punkte/seiten.json?"+asks,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(m){
    if(!m||!m.p||m.n===MAP.n) return;
    return fetch(BASE+"punkte/alle.txt?"+m.n+"-"+asks,{cache:"no-store"}).then(function(r){ return r.ok?r.text():""; }).then(function(s){
      if(Math.floor(s.length/7)!==m.n) return;   /* noch nicht überall angekommen: nächste Runde */
      var b=cache.box; cache={"punkte/alle.txt":Promise.resolve(s)}; if(b) cache.box=b; neu=true; MAP=m; return refresh();
    });
  }).catch(function(){});
}
function start(){
  get("punkte/seiten.json").then(function(m){
    MAP=m; refresh().then(neuLink);
    /* Kopfzeile und Adressleiste kommen etwas später: Zeile dann darunter setzen; Blogbeiträge bauen ihre Stationen beim Laden auf */
    [400,1500,4000].forEach(function(t){ setTimeout(function(){ if(place()&&(row.hidden||cur&&cur.blog)) refresh(); },t); });
    setTimeout(look,2500); setInterval(look,60e3); D.addEventListener("visibilitychange",look); W.addEventListener("focus",look);
    W.addEventListener("hashchange",soon); W.addEventListener("gwdone",soon); D.addEventListener("bqchange",soon);
    W.addEventListener("storage",function(e){ if(e.key==="gwSolved1"||e.key===null) soon(); });
    W.addEventListener("pageshow",function(e){ if(e.persisted) soon(); });
  },function(){ try{ W.dispatchEvent(new Event("gwseite")); }catch(e){} });
}
W.GWSeite={count:function(){ return MAP?count(where()):Promise.resolve(null); },refresh:function(){ return refresh(true); },note:note};
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start); else start();
})();
