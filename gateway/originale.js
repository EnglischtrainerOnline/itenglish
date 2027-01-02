/* Seite „Originaltexte“ (gateway/#originale, 2.1.2027, Wunsch von Kip): echte englische IT-Texte verstehen, mit vielen Fragen mit Punkten.
   Daten (alle gebaut von tools/build_originale.py): originale/index.json (Sammlungen, Themen, Tabellen), original-quiz.json (Fragen, Quiz-Rubrik o, quiz/#o-t<nr>),
   originale/kev.json (Sicherheitsmeldungen, jede Woche neu: .github/workflows/originale.yml), originale/befehle.json (Befehlshilfen).
   Gelöst/offen kommt aus ../punkte/o.json (Kennungen je Thema), damit die Startansicht die große Fragendatei nicht laden muss. Punkte zählen wie beim Quiz (qgProg1).
   Adressen zum Teilen: #originale?kev · #originale?status … Alle Klassen beginnen mit "og-". */
(function(){
"use strict";
var D=document, root=D.getElementById("ogApp"); if(!root) return;
var IX=null, ID=null, QZ=null, cur="", X={}, seq=0;
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function cd(s){ return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>"); }
function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function get(u){ return X[u]||(X[u]=fetch(u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }).catch(function(e){ delete X[u]; throw e; })); }
function norm(s){ return String(s).toLowerCase(); }
var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=
  ".og-bar{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px 14px;margin:18px 0 16px}.og-bar label{display:flex;flex-direction:column;gap:5px;font-size:14px;color:var(--muted)}.og-bar select,.og-find{min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text);font:500 16px var(--body)}.og-bar select{min-width:210px}.og-bar .btn{min-height:44px;cursor:pointer;font-size:15px}#ogApp .btn.key{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}#ogApp .mat{display:flex;flex-wrap:wrap;gap:8px}#ogApp .mat .btn{min-height:40px;white-space:normal}.og-bar .hint{margin:0;flex:1 1 220px;align-self:center}"+
  ".og-g{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,255px),1fr));gap:12px}.og-g a{position:relative;display:flex;flex-direction:column;gap:3px;height:100%;box-sizing:border-box;padding:14px 16px 16px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--text);text-decoration:none;overflow:hidden}.og-g a:hover,.og-g a:focus-visible{border-color:var(--accent)}.og-g b{font:600 18px/1.25 var(--display)}.og-g span{font-size:14.5px;color:var(--muted)}.og-g small{margin-top:auto;padding-top:6px;font-size:13px;color:var(--muted)}.og-g i{position:absolute;left:0;bottom:0;height:4px;background:var(--accent)}"+
  ".og-c{margin:0 0 16px;padding:18px 20px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}.og-c h2{margin:0;font:600 24px/1.2 var(--display);color:var(--text)}.og-c h2>span{display:block;margin-top:4px;font:500 14px var(--mono);color:var(--accent)}.og-c h3{margin:0 0 8px;font:600 18px var(--display);color:var(--text)}.og-c p{margin:8px 0 0;line-height:1.55;color:var(--muted);max-width:76ch}"+
  ".og-t{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;padding:10px 0;border-top:1px solid var(--line)}.og-t>div{flex:1 1 240px;min-width:0}.og-t b{font-weight:600;font-size:16.5px;color:var(--text)}.og-t small{display:block;font-size:13.5px;color:var(--muted)}.og-t .btn{min-height:42px;cursor:pointer}"+
  ".og-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:16px;margin:0 0 16px}.og-2 .og-c{margin:0}.og-r{padding:8px 0;border-top:1px solid var(--line)}.og-r:first-of-type{border-top:0}.og-r b{display:block;font-weight:600;font-size:16px;color:var(--text);overflow-wrap:anywhere}.og-r span{display:block;font-size:15px;color:var(--muted)}.og-r code,.og-k code{font:500 .94em var(--mono);color:var(--accent);background:none;padding:0;overflow-wrap:anywhere}"+
  ".og-d summary{cursor:pointer;font:600 18px var(--display);color:var(--text)}.og-find{width:100%;box-sizing:border-box;margin:12px 0 0}.og-d h4{margin:18px 0 4px;font:600 12.5px var(--mono);letter-spacing:.06em;color:var(--muted)}.og-k{padding:10px 0;border-top:1px solid var(--line)}.og-k b{display:block;color:var(--text)}.og-k span{display:block;font-size:15px;color:var(--muted);line-height:1.5}.og-k a{color:var(--accent)}"+
  ".og-src{font-size:13.5px!important}.og-sp{margin:0;padding-left:20px;color:var(--text);line-height:1.55}.og-sp li+li{margin-top:8px}@media(max-width:560px){.og-c{padding:16px 14px}.og-bar label,.og-bar select,.og-bar .btn{width:100%}}";
st.textContent+=".gw-tick{display:flex;align-items:center;gap:12px;margin:0 0 16px;padding:14px 18px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--text);font-weight:600;cursor:pointer}.gw-tick input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--ok,#3DDC97)}.gw-tick small{font-weight:400;color:var(--muted);white-space:nowrap}";
D.head.appendChild(st);

/* ---------- gelöst / offen ---------- */
function ids(t){ var s=ID&&ID[t]||"", a=[], i; for(i=0;i+7<=s.length;i+=7) a.push(s.substr(i,7)); return a; }
function cnt(ts){ var d=window.GWDone, n=0, k=0; ts.forEach(function(t){ if(!ID){ n+=t[2]; return; } ids(t[0]).forEach(function(x){ n++; if(d&&d.has(x)) k++; }); }); return [k,n]; }
function line(c){ return window.GWDone?window.GWDone.of(c[0],c[1]):c[1]+" Fragen"; }
/* ---------- Quiz ---------- */
function quiz(s,t){
  get("original-quiz.json").then(function(Q){
    var ts=(t?[t]:s.t).map(function(x){ return x[0]; }), L=[], name={}; s.t.forEach(function(x){ name[x[0]]=x[1]; });
    Q.q.forEach(function(q){ if(ts.indexOf(q[0])>-1) L.push({q:q[1],o:q.slice(2,6),a:0,e:q[6],de:true,tag:t?"":name[q[0]]}); });
    if(window.GWBox) window.GWBox.open({title:t?t[1]:s.n+": alle Themen gemischt",kick:"Originaltexte · "+s.n,en:false,list:L,id:t?"o-t"+t[0]:"o-"+s.id,pk:"qgProg1",done:paint});
    else location.href="../quiz/#o-t"+ts[0];
  },function(){ note("Die Fragen konnten nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal."); });
}
function note(x){ var n=D.getElementById("ogNote"); if(n) n.textContent=x; }
function lucky(){
  var A=[]; IX.s.forEach(function(s){ if(!fits(s)) return; s.t.forEach(function(t){ var c=cnt([t]); if(c[0]<c[1]) A.push([s,t]); }); });
  if(!A.length){ note("Alles gelöst! In dieser Auswahl ist keine Frage mehr offen."); return; }
  var p=A[Math.floor(Math.random()*A.length)]; quiz(p[0],p[1]);
}
/* ---------- Übersicht ---------- */
var lf="";
function lfs(s){ return s.lf.split(", "); }
function fits(s){ return !lf||lfs(s).indexOf(lf)>-1; }
function home(){
  var all=[]; IX.s.forEach(function(s){ lfs(s).forEach(function(x){ if(all.indexOf(x)<0) all.push(x); }); });
  all.sort(function(a,b){ return parseInt(a.slice(2),10)-parseInt(b.slice(2),10)||(a<b?-1:1); });
  root.innerHTML='<div class="og-bar"><label>Lernfeld<select id="ogLf"><option value="">Alle Lernfelder</option>'+all.map(function(x){ return '<option'+(x===lf?' selected':'')+'>'+x+'</option>'; }).join("")+'</select></label><button type="button" class="btn key" id="ogLuck">Zufallsquiz starten</button><p class="hint" id="ogNote" role="status"></p></div><ul class="og-g">'+
    IX.s.filter(fits).map(function(s){ return '<li><a href="#originale?'+s.id+'"><b>'+esc(s.n)+'</b><span lang="en">'+esc(s.en)+'</span><small data-c="'+s.id+'"></small><i data-b="'+s.id+'"></i></a></li>'; }).join("")+
    (D.getElementById("page-rfc")?'<li><a href="#rfc"><b>RFC-Index</b><span>Alle Internet-Standards zum Suchen</span><small>LF3, LF9</small></a></li>':'')+'</ul>';
  D.getElementById("ogLf").onchange=function(){ lf=this.value; home(); D.getElementById("ogLf").focus(); };
  D.getElementById("ogLuck").onclick=lucky; paint();
}
/* ---------- eine Sammlung ---------- */
function rows(a,en){ return a.map(function(r){ return '<div class="og-r"><b'+(en?' lang="en"':'')+'>'+cd(r[0])+'</b><span>'+cd(r[1])+'</span></div>'; }).join(""); }
function one(s){
  var look={kev:"Neueste Meldungen lesen",befehle:"Alle Befehle nachschlagen"}[s.id]||(s.tab.length?"Alles zum Nachschlagen":"");
  root.innerHTML='<div class="og-bar"><a class="btn" href="#originale">← Alle Sammlungen</a><label><span class="vh" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Andere Sammlung</span><select id="ogSel" aria-label="Andere Sammlung wählen">'+IX.s.map(function(x){ return '<option value="'+x.id+'"'+(x===s?' selected':'')+'>'+esc(x.n)+'</option>'; }).join("")+'</select></label><p class="hint" id="ogNote" role="status"></p></div>'+
    '<section class="og-c"><h2>'+esc(s.n)+'<span><span lang="en">'+esc(s.en)+'</span> · '+esc(s.lf)+'</span></h2><p>'+esc(s.d)+'</p></section>'+
    '<section class="og-c" aria-label="Quiz mit Punkten"><h3>Quiz mit Punkten</h3>'+(s.t.length>1?'<div class="og-t"><div><b>Alle Themen gemischt</b><small data-t="*"></small></div><button type="button" class="btn key" data-q="*">Quiz starten</button></div>':'')+
      s.t.map(function(t,i){ return '<div class="og-t"><div><b>'+esc(t[1])+'</b><small data-t="'+i+'"></small></div><button type="button" class="btn'+(s.t.length>1?'':' key')+'" data-q="'+i+'" aria-label="Quiz starten: '+esc(t[1])+'">Quiz starten</button></div>'; }).join("")+'</section>'+
    '<div class="og-2"><section class="og-c"><h3>'+esc(s.xs)+'</h3>'+rows(s.x,1)+'</section><section class="og-c"><h3>Wichtige Wendungen</h3>'+rows(s.w,1)+'</section></div>'+
    (look?'<details class="og-c og-d" id="ogD"><summary>'+look+'</summary><input type="search" class="og-find" id="ogQ" placeholder="Suchen, auch auf Deutsch …" aria-label="Suchen"><div id="ogL" role="region" aria-live="off"></div></details>':'')+
    '<div class="og-2"><section class="og-c"><h3>Sprich darüber</h3><ul class="og-sp" lang="en">'+s.s.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul></section><section class="og-c"><h3>Zum Original</h3><div class="mat">'+(s.go||[]).map(function(g){ return '<a class="btn" href="'+g[1]+'">'+esc(g[0])+'</a>'; }).join("")+(s.id==="normsprache"&&D.getElementById("page-rfc")?'<a class="btn" href="#rfc">RFC-Index</a>':'')+s.q.map(function(q){ return '<a class="btn" href="'+esc(q[1])+'" target="_blank" rel="noopener">'+esc(q[0])+'</a>'; }).join("")+'</div><p class="og-src">'+esc(s.l)+'</p></section></div>'+(window.GWTick?window.GWTick.html("og-"+s.id,"Ich habe diese Texte durchgearbeitet","Originaltexte durchgearbeitet"):"");
  D.getElementById("ogSel").onchange=function(){ location.hash="#originale?"+this.value; };
  root.querySelectorAll("[data-q]").forEach(function(b){ b.onclick=function(){ quiz(s,b.dataset.q==="*"?null:s.t[+b.dataset.q]); }; });
  var d=D.getElementById("ogD"); if(d){ d.addEventListener("toggle",function(){ if(d.open) list(s); }); var tm; D.getElementById("ogQ").oninput=function(){ clearTimeout(tm); tm=setTimeout(function(){ list(s); },160); }; }
  paint();
}
/* ---------- Nachschlagen ---------- */
function list(s){
  var out=D.getElementById("ogL"), q=norm(D.getElementById("ogQ").value.trim()), n=++seq, CAP=40;
  function hit(a){ return !q||norm(a).indexOf(q)>-1; }
  function show(h,k,all){ if(n!==seq||!out.isConnected) return; out.innerHTML=(h||'<p>Keine Treffer. Versuche ein anderes Wort.</p>')+(k<all?'<p>'+nf(k)+' von '+nf(all)+' gezeigt. Mit der Suche findest du den Rest.</p>':''); }
  if(s.id==="kev") return get("originale/kev.json").then(function(K){
    var A=K.e.filter(function(e){ return hit(e[0]+" "+e[2]+" "+e[3]+" "+e[4]); }).reverse();
    show(A.slice(0,20).map(function(e){ var t=e[1].split("-"); return '<div class="og-k"><b>'+esc(e[3].toLowerCase().indexOf(e[2].toLowerCase())===0?e[3]:e[2]+": "+e[3])+'</b><span lang="en">'+esc(e[4])+'</span><span>'+(+t[2])+'.'+(+t[1])+'.'+t[0]+' · <a href="https://nvd.nist.gov/vuln/detail/'+esc(e[0])+'" target="_blank" rel="noopener">'+esc(e[0])+'</a></span></div>'; }).join(""),Math.min(20,A.length),A.length);
  },fail);
  if(s.id==="befehle") return get("originale/befehle.json").then(function(B){
    var h="", k=0, all=0;
    B.g.forEach(function(g){ var b=""; g[1].forEach(function(c){ var ex=c[2].filter(function(e){ return hit(c[0]+" "+c[1]+" "+e.join(" ")); }); if(!ex.length) return; all++; if(k>=CAP) return; k++;
      b+='<div class="og-k"><b><code>'+esc(c[0])+'</code> '+esc(c[1])+'</b>'+ex.map(function(e){ return '<span><code>'+esc(e[1])+'</code><br><span lang="en">'+esc(e[0])+'</span></span>'; }).join("")+'</div>'; });
      if(b) h+='<h4>'+esc(g[0])+'</h4>'+b; });
    show(h,k,all);
  },fail);
  var h="", k=0;
  s.tab.forEach(function(g){ var R=g[1].filter(function(r){ return hit(r.join(" ")); }); k+=R.length; if(R.length) h+='<h4>'+esc(g[0])+'</h4>'+R.map(function(r){ return '<div class="og-k"><b lang="en">'+esc(r[0])+'</b><span lang="en">'+esc(r[1])+'</span><span>'+esc(r[2])+'</span></div>'; }).join(""); });
  show(h,k,k);
  function fail(){ show('<p>Die Liste konnte nicht geladen werden. Prüfe die Verbindung und öffne sie noch einmal.</p>',0,0); }
}
/* ---------- Stand zeigen ---------- */
function paint(){
  if(!IX) return; var s=IX.s.filter(function(x){ return x.id===cur; })[0];
  root.querySelectorAll("[data-c]").forEach(function(e){ var x=IX.s.filter(function(y){ return y.id===e.dataset.c; })[0], c=cnt(x.t); e.textContent=x.lf+" · "+line(c); root.querySelector('[data-b="'+x.id+'"]').style.width=(c[1]?100*c[0]/c[1]:0)+"%"; });
  if(s) root.querySelectorAll("[data-t]").forEach(function(e){ e.textContent=line(cnt(e.dataset.t==="*"?s.t:[s.t[+e.dataset.t]])); });
}
function go(){
  var h=location.hash.slice(1).split("?"); if(h[0]!=="originale"||!IX) return;
  var s=IX.s.filter(function(x){ return x.id===h[1]; })[0]; cur=s?s.id:""; if(s) one(s); else home();
}
window.addEventListener("hashchange",function(){ var a=cur; go(); if(a!==cur&&location.hash.indexOf("#originale")===0) window.scrollTo(0,0); });
window.addEventListener("focus",paint);
root.innerHTML='<p class="empty" role="status">Die Sammlungen werden geladen …</p>';
Promise.all([get("originale/index.json"),get("../punkte/o.json").catch(function(){ return null; })]).then(function(a){ IX=a[0]; ID=a[1]; go(); if(!root.querySelector(".og-bar")) home(); },function(){ root.innerHTML='<p class="empty">Die Sammlungen konnten nicht geladen werden. Prüfe die Verbindung und lade die Seite neu.</p>'; });
})();
