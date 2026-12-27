/* IT English Learning Gateway – Info-Block (gleiche Erklär-Box wie im Tipptrainer)
   window.GWInfo:
     show(el, w)            w = {t: englischer Begriff, d: deutsch, lf: Lernfeld-ID, c: Thema}
     showFor(el, q, lfId)   sucht zu einer Testfrage {q, o, a, e} den passenden Begriff aus dem Vokabeltrainer
     clear(el), warm(lfId), ready()
     w.inf = [englisch, deutsch, beispiel] gibt die Erklärung direkt mit (Recherche-Quiz: Recherche-Themen); w.topic = true: Thema statt Fachbegriff
   Daten: lexicon.json (Begriffe), lexplus-<LF>.json (lange Erklärungen), lexinfo.json (kurze Erklärungen als Reserve). */
(function(){
"use strict";
if(window.GWInfo) return;
var PLUS_LFS=["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10a","LF11a","LF12a","LF10b","LF11b","LF12b","BM","ZQ"];
var PLUS=Object.create(null), WAIT=Object.create(null), INFO=null, INFOP=null, LEX=null, LEXP=null, IDX=null, MAXW=1, SEQ=0;

var CSS=""
+".gwi{margin:14px 0 0;padding:12px 16px;border-radius:12px;background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--accent);text-align:left}"
+".gwi:empty{display:none}"
+".gwi-head{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;margin-bottom:6px}"
+".gwi-term{margin-right:auto;font:600 clamp(16px,2.4vh,20px) var(--display);color:var(--accent);overflow-wrap:anywhere}"
+".gwi-term span{color:var(--text);font-weight:500}"
+".gwi-meta{font:500 12px var(--mono);color:var(--muted)}"
+".gwi-links{display:flex;align-items:center;gap:8px;flex:0 0 auto}"
+".gwi a.gwi-yt{display:inline-flex;align-items:center;justify-content:center;min-width:36px;min-height:32px;border-radius:8px;text-decoration:none}"
+".gwi a.gwi-yt:hover{background:var(--surface2)}"
+".gwi a.gwi-more{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--accent);color:var(--accent);font:600 13px var(--body);text-decoration:none;white-space:nowrap}"
+".gwi a.gwi-more:hover{background:var(--accent);color:var(--accent-ink)}"
+".gwi-cols{display:grid;grid-template-columns:1fr 1fr;gap:8px 28px}"
+".gwi-en{margin:0;font:400 clamp(17px,2.35vh,21px)/1.4 var(--body);color:var(--text)}"
+".gwi-de{margin:0;font:400 clamp(16px,2.2vh,19px)/1.4 var(--body);color:#B9C9D6}"
+".gwi-en .gwi-lab,.gwi-de .gwi-lab{display:block;margin:0 0 2px}"
+".gwi-ex{margin:6px 0 0;font:400 clamp(15px,2.2vh,18px)/1.4 var(--body);color:var(--muted)}"
+".gwi-ex b{color:var(--text);font-weight:600}"
+".gwi-lab{font:600 11px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-right:8px}"
+".gwi-de a{color:var(--accent);text-decoration:underline;font-size:14px;white-space:nowrap}"
+"@media (max-width:720px){.gwi-cols{grid-template-columns:1fr}.gwi{padding:10px 12px}}"
+".gsf>.gsf-in>.gwi{margin-top:12px}"
+".gsf.gsf-fs.gsf-tight .gsf-task,.gsf.gsf-fs.gsf-tight .gsf-keys{display:none}"
+".gsf.gsf-fs.gsf-tight .gsf-q{margin-top:12px;padding:12px 14px 10px}.gsf.gsf-fs.gsf-tight .gsf-qt{font-size:clamp(19px,2.4vw,26px)}"
+".gsf.gsf-fs.gsf-tight .gsf-opts{margin-top:10px;gap:8px}.gsf.gsf-fs.gsf-tight .gsf-opt{min-height:44px;font-size:clamp(16px,1.9vw,19px)}"
+".gsf.gsf-fs.gsf-tight .gsf-ex{margin-top:10px;padding:9px 14px;font-size:clamp(14px,1.7vw,16px)}"
+"@media print{.gwi{display:none}}";
function css(){ if(document.getElementById("gwiCss")) return; var s=document.createElement("style"); s.id="gwiCss"; s.textContent=CSS; document.head.appendChild(s); }

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function getJson(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }); }
function plainTerm(t){ return String(t).replace(/\s*\([^)]*\)\s*$/,"")||String(t); }
function topicHint(w){
  var q=(String(w.t).match(/\(([^)]*)\)\s*$/)||[])[1]||"";
  if(q) return q;
  if(plainTerm(w.t).split(/\s+/).length>2) return "";
  return String(w.c||"").replace(/\s+in depth$/i,"").split(/,| and /)[0].trim();
}
function ytOk(w){
  var t=plainTerm(w.t);
  return !/[?!]/.test(t)&&t.split(/\s+/).length<=5&&!/^(how|what|why|when|where|who|which|can|could|would|please|you|we|i|let|do|did|is|are)\b/i.test(t);
}
function ytLink(w){
  var h=topicHint(w), t=plainTerm(w.t);
  if(w.topic) h="";
  if(h&&t.toLowerCase().indexOf(h.toLowerCase())>-1) h="";
  return "https://www.youtube.com/results?hl=en&gl=US&search_query="+encodeURIComponent(t+(h?" "+h:"")+" explained");
}
function duck(t){ return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+t+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu."); }
function duckMore(w){
  var h=topicHint(w)||String(w.c||"");
  if(w.topic) return "https://duck.ai/?q="+encodeURIComponent("Erkläre das IT-Thema \""+String(w.t)+"\" ausführlich und verständlich auf dem Sprachniveau A2–B1. Gib die gesamte Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Gehe in jeder Sprache auf diese Punkte ein: 1. Worum geht es bei diesem Thema? 2. Die wichtigsten Begriffe und wie sie zusammenhängen. 3. Wofür wird es in der Praxis verwendet? 4. Ein konkretes Beispiel aus dem IT-Arbeitsalltag. 5. Vorteile, Nachteile oder Risiken. 6. Fünf nützliche englische Fachbegriffe zu diesem Thema mit deutscher Übersetzung und je einem englischen Beispielsatz. Verwende einfache Sätze und bleibe fachlich korrekt.");
  return "https://duck.ai/?q="+encodeURIComponent("Erkläre den IT-Fachbegriff \""+plainTerm(w.t)+"\""+(h?" (Themenbereich: "+h+")":"")+" ausführlich und verständlich auf dem Sprachniveau A2–B1. Gib die gesamte Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Gehe in jeder Sprache auf diese Punkte ein: 1. Was ist das? 2. Wie funktioniert es? 3. Wofür wird es in der Praxis verwendet? 4. Ein konkretes Beispiel aus dem IT-Arbeitsalltag. 5. Verwandte oder leicht zu verwechselnde Begriffe und der Unterschied. 6. Drei nützliche englische Beispielsätze mit dem Begriff, jeweils mit deutscher Übersetzung. Verwende einfache Sätze und bleibe fachlich korrekt.");
}
var YT_ICON='<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false"><path fill="#FF4E45" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';

/* ---------- Daten ---------- */
function loadInfo(){ if(!INFOP) INFOP=getJson("lexinfo.json").then(function(x){ INFO=(x&&x.d)||{}; }).catch(function(){ INFO={}; }); return INFOP; }
function loadPlus(id){
  if(PLUS_LFS.indexOf(id)<0){ PLUS[id]={}; return Promise.resolve(); }
  if(!WAIT[id]) WAIT[id]=getJson("lexplus-"+id+".json").then(function(x){ PLUS[id]=(x&&x.d)||{}; }).catch(function(){ PLUS[id]={}; });
  return WAIT[id];
}
function norm(s){ return String(s).toLowerCase().replace(/[’`]/g,"'").replace(/[^a-z0-9+#äöüß]+/g," ").trim(); }
function loadLex(){
  if(!LEXP) LEXP=getJson("lexicon.json").then(function(d){
    IDX=Object.create(null);
    ((d&&d.lfs)||[]).forEach(function(l){ (l.cats||[]).forEach(function(c){ (c.t||[]).forEach(function(x){
      var t=String(x[0]||"").replace(/\s+/g," ").trim(), k=norm(plainTerm(t)); if(!k) return;
      var n=k.split(" ").length; if(n>MAXW) MAXW=n;
      (IDX[k]=IDX[k]||[]).push({t:t,d:String(x[1]||"").trim(),lf:l.id,c:c.c});
    }); }); });
    LEX=true;
  }).catch(function(e){ try{ console.warn("GWInfo",e); }catch(x){} IDX=Object.create(null); LEX=true; });
  return LEXP;
}
function explain(w){
  if(w.inf) return w.inf;
  var pl=PLUS[w.lf], k=String(w.t), lk=k.toLowerCase();
  return (pl&&(pl[k]||pl[lk]))||(INFO?(INFO[lk]||INFO[k]):null)||null;
}

/* ---------- Box ---------- */
function html(w,state){
  var inf=explain(w), h='<div class="gwi-head"><div class="gwi-term">'+esc(w.t)+(w.d?' <span>= '+esc(w.d)+'</span>':'')+'</div>'
    +((w.lf||w.c)?'<div class="gwi-meta">'+esc(w.lf||"")+(w.lf&&w.c?' · ':'')+esc(w.c||"")+'</div>':'')
    +'<div class="gwi-links">'
    +(ytOk(w)?'<a class="gwi-yt" href="'+esc(ytLink(w))+'" target="_blank" rel="noopener" title="YouTube-Videos zu diesem '+(w.topic?"Thema":"Begriff")+' suchen" aria-label="YouTube-Videos zu '+esc(plainTerm(w.t))+' suchen (neuer Tab)">'+YT_ICON+'</a>':'')
    +'<a class="gwi-more" href="'+esc(duckMore(w))+'" target="_blank" rel="noopener" title="Ausführliche Erklärung auf Englisch und Deutsch bei Duck.ai" aria-label="Mehr Infos zu '+esc(plainTerm(w.t))+' bei Duck.ai (neuer Tab)">Mehr Infos ↗</a>'
    +'</div></div>';
  if(inf&&inf[0]){
    h+='<div class="gwi-cols"><p class="gwi-en" lang="en"><span class="gwi-lab">English</span>'+esc(inf[0])+'</p><p class="gwi-de" lang="de"><span class="gwi-lab">Deutsch</span>'+esc(inf[1]||"")+'</p></div>';
    if(inf[2]){ h+='<p class="gwi-ex" lang="en"><span class="gwi-lab" lang="de">Beispiel</span>'+esc(inf[2]).split("{}").join('<b>'+esc(plainTerm(w.t))+'</b>')+'</p>'; }
  } else {
    h+='<p class="gwi-de">'+(state==="done"?'Für diesen Begriff gibt es hier noch keine Erklärung. <a href="'+esc(duck(plainTerm(w.t)))+'" target="_blank" rel="noopener">Erklärung bei Duck.ai ↗</a>':'Erklärung wird geladen …')+'</p>';
  }
  return h;
}
function prep(el){ css(); el.classList.add("gwi"); el.setAttribute("role","note"); el.setAttribute("aria-label","Erklärung zum Begriff"); var k=String(++SEQ); el.setAttribute("data-gwi",k); return k; }
function live(el,k){ return el&&el.getAttribute("data-gwi")===k; }
function done(el,cb){ if(typeof cb==="function"){ try{ cb(el); }catch(e){} } }
function show(el,w,cb){
  if(!el||!w||!w.t) return;
  var k=prep(el), have=w.inf||(PLUS[w.lf]!==undefined&&INFO);
  el.innerHTML=html(w,have?"done":"wait"); done(el,cb);
  if(have) return;
  Promise.all([loadPlus(w.lf),loadInfo()]).then(function(){ if(live(el,k)){ el.innerHTML=html(w,"done"); done(el,cb); } });
}
function clear(el){ if(el){ el.setAttribute("data-gwi","0"); el.innerHTML=""; } }

/* ---------- passenden Begriff zu einer Testfrage finden ---------- */
function lfOf(id){ id=String(id||""); return id.indexOf("BM")===0?"BM":id.indexOf("ZQ")===0?"ZQ":id; }
function pickEnt(list,lf){ for(var i=0;i<list.length;i++) if(list[i].lf===lf) return list[i]; return list[0]; }
function sing(k){ return /[^s]s$/.test(k)&&k.length>4?k.slice(0,-1):""; }
function exact(s,lf){
  var k=norm(s).replace(/^(a|an|the)\s+/,""); if(!k) return null;
  var e=IDX[k]||(sing(k)&&IDX[sing(k)])||null;
  if(!e){ var p=norm(String(s).replace(/\s*\([^)]*\)/g,"")).replace(/^(a|an|the)\s+/,""); if(p&&p!==k) e=IDX[p]||(sing(p)&&IDX[sing(p)])||null; }
  return e?pickEnt(e,lf):null;
}
var EDGE={a:1,an:1,the:1,of:1,to:1,in:1,on:1,"for":1,and:1,or:1,is:1,are:1,it:1,as:1,at:1,by:1,with:1,from:1,be:1,not:1,no:1,you:1,your:1,i:1,we:1};
function multi(s,lf){          /* längster Begriff aus mindestens zwei Wörtern im Text */
  var w=norm(s).split(" "), best=null, bn=0, i, n, k, e;
  for(i=0;i<w.length;i++){
    for(n=Math.min(MAXW,w.length-i);n>=2;n--){
      if(EDGE[w[i]]||EDGE[w[i+n-1]]) continue;
      k=w.slice(i,i+n).join(" "); e=IDX[k]||(sing(k)&&IDX[sing(k)]);
      if(e){ var ent=pickEnt(e,lf), sc=n*2+(ent.lf===lf?1:0); if(sc>bn){ bn=sc; best=ent; } break; }
    }
  }
  return best;
}
function answerTerm(ans,lf,quotes,text){     /* die richtige Antwort ist selbst ein Begriff */
  var k=norm(ans).replace(/^(a|an|the)\s+/,""), e=IDX[k]||(sing(k)&&IDX[sing(k)])||null, i, j;
  if(!e) return null;
  for(i=0;i<quotes.length;i++){               /* Frage nennt das deutsche Wort: gleiche Bedeutung bevorzugen */
    var g=norm(quotes[i]); if(!g) continue;
    for(j=0;j<e.length;j++){ var d=norm(e[j].d); if(d&&(d===g||d.indexOf(g)>-1||g.indexOf(d)>-1)) return e[j]; }
  }
  var r=pickEnt(e,lf);
  if(k.indexOf(" ")>-1) return r;
  if(k.length<4||/\boutput\b|result of|↵/i.test(text)) return null;
  if(r.lf===lf||k.length>=9||/[a-z][A-Z]|\d/.test(plainTerm(r.t))) return r;
  return null;                                 /* kurzes Einzelwort aus einem anderen Lernfeld: Bedeutung unsicher */
}
function tag(r,t){ if(r) r=Object.assign({},r,{tier:t}); return r; }
function forQuestion(q,lfId){
  if(!IDX||!q||!q.q) return null;
  var lf=lfOf(lfId), text=String(q.q), ans=String((q.o||[])[q.a]||""), m, r, i;
  var quotes=[], rx=/["“„]([^"”“„]{2,60})["”“]/g;
  var sq=/(^|[\s(])['‘]([^'‘’]{2,60})['’](?=[\s?.,!)]|$)/g;
  while((m=sq.exec(text))) quotes.push(m[2].trim());
  while((m=rx.exec(text))){            /* Anführungszeichen in Code (print("x")) zählen nicht */
    var pre=text.slice(0,m.index).replace(/\s+$/,"").slice(-1), post=text.slice(m.index+m[0].length).replace(/^\s+/,"").charAt(0);
    if("(=[{,+:".indexOf(pre)>-1&&pre!==""||(")]},+".indexOf(post)>-1&&post!=="")) continue;
    quotes.push(m[1].trim());
  }
  if(/print\(|↵|\w\([^)]*\)|==|\boutput\b/.test(text)) quotes=[];      /* Code-Fragen: Anführungszeichen gehören zum Code */
  var gloss=norm((/["”“]\s*\(([^)]{2,50})\)/.exec(text)||[])[1]||"");
  for(i=0;i<quotes.length;i++){
    r=exact(quotes[i],lf); if(!r) continue;
    if(gloss&&r.lf!==lf&&norm(quotes[i]).indexOf(" ")<0){ var dd=norm(r.d); if(!(dd&&(dd===gloss||dd.indexOf(gloss)>-1||gloss.indexOf(dd)>-1))) break; }   /* andere Bedeutung als in der Frage */
    return tag(r,"quote");
  }
  if(!quotes.length){
    m=/^(?:what|who)\s+(?:is|are|was|were)\s+(?:(?:a|an|the)\s+)?(.{2,60}?)\s*\??$/i.exec(text)
      ||/^what\s+(?:does|do)\s+(?:(?:a|an|the)\s+)?(.{2,60}?)\s+(?:mean|stand for|do|describe|show|measure)\s*\??$/i.exec(text);
    if(m){ r=exact(m[1],lf); if(r) return tag(r,"subject"); }
  }
  r=answerTerm(ans,lf,quotes,text); if(r) return tag(r,"answer");
  if(quotes.length){
    if(/^(?:what|who)\s+(?:is|are|was|were)\s+(?:(?:a|an|the)\s+)?["“„'‘]/i.test(text)&&quotes[0].split(/\s+/).length<=4&&/[a-zA-Z]{3}/.test(quotes[0])&&!/[.!?=]$/.test(quotes[0])) return {t:quotes[0],d:"",lf:"",c:"",loose:true,tier:"loose"};
    return null;
  }
  r=multi(text,lf); if(r) return tag(r,"multi-q");
  r=multi(ans,lf); if(r) return tag(r,"multi-a");
  var ac=text.match(/\b[A-Z][A-Z0-9]{1,7}\b/g)||[];
  for(i=0;i<ac.length;i++){ var e=IDX[norm(ac[i])]; if(e){ e=e.filter(function(x){ return plainTerm(x.t)===ac[i]; }); if(e.length) return tag(pickEnt(e,lf),"acronym"); } }
  return null;
}
function showFor(el,q,lfId,meta,cb){
  if(!el) return;
  var k=prep(el); el.innerHTML="";
  loadLex().then(function(){
    if(!live(el,k)) return;
    var w=forQuestion(q,lfId);
    if(!w){ clear(el); return; }
    if(w.loose){ w={t:w.t,d:"",lf:lfOf(lfId),c:meta||""}; }
    show(el,w,cb);
  });
}
/* Sofa-Modus (sofa.js): Platzhalter in der Auflösung. ex-Text der Karte + sofaSlot(); danach sofaFill(host, ...) aufrufen. */
function sofaSlot(){ return '<div data-gwi-slot></div>'; }
function sofaFill(host,q,lfId,meta){
  var w=host&&host.querySelector(".gsf"), slot=w&&w.querySelector("[data-gwi-slot]"); if(!slot) return;
  var box=slot.parentNode; if(box&&box.classList.contains("gsf-ex")){ box.insertAdjacentElement("afterend",slot); if(!box.textContent.trim()) box.parentNode.removeChild(box); }
  showFor(slot,q,lfId,meta,function(){ if(w.classList.contains("gsf-fs")&&w.scrollHeight>w.clientHeight+1) w.classList.add("gsf-tight"); });
}
function sofaLoose(host){ var w=host&&host.querySelector(".gsf"); if(w) w.classList.remove("gsf-tight"); }
function warm(lfId){ css(); loadLex(); loadInfo(); if(lfId) loadPlus(lfOf(lfId)); }

window.GWInfo={sofaSlot:sofaSlot,sofaFill:sofaFill,sofaLoose:sofaLoose,show:show,showFor:showFor,clear:clear,warm:warm,ready:function(){ return Promise.all([loadLex(),loadInfo()]); },find:forQuestion,_lf:lfOf};
})();
