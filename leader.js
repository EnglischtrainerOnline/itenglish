/* Gateway-Leader auf der Startseite (31.12.2026): die Besten der Rangliste am Ende der Seite (zuerst direkt unter dem Titelbild, am selben Tag nach unten verschoben).
   Der Aufbau greift das Titelbild auf: drei Kapuzenfiguren (Platz 1 bis 3, das Gesicht ist der Pixel-Roboter aus dem Namen)
   und darunter fünf runde Scheiben (Platz 4 bis 8; freie Plätze zeigen die fünf IT-Symbole des Bildes).
   Daten und Mitmachen: rangliste.js (window.GWRang). Ohne Rangliste (kein Server eingetragen) bleibt alles unsichtbar.
   Wer nicht mitmacht, lädt die Rangliste erst nach einem Klick (Verbindung zu Google), wie in der Ehrenhalle (tech-arcade/halle.js).
   Farben kommen nur aus --cyan, --bg, --surface, --line, --text, --muted, folgen also jedem Farbschema. Klassen beginnen mit "ld-". */
(function(){
"use strict";
var D=document, hero=D.querySelector("section.clouds")||D.querySelector("section.hero"); if(!hero||D.getElementById("leader")) return;   /* Platz: ganz unten, nach den Lernfeld-Wolken und vor Hinweis und Feedback (Kips Wunsch, 31.12.2026) */
var CSS=
"#leader{--a:var(--cyan,#00b2ca);--p1:color-mix(in srgb,var(--a) 62%,var(--bg));--p2:color-mix(in srgb,var(--a) 40%,var(--bg));--p3:color-mix(in srgb,var(--a) 22%,var(--bg));--p4:color-mix(in srgb,var(--a) 11%,var(--bg));"+
"position:relative;isolation:isolate;overflow:hidden;margin-top:64px;padding:30px 34px 28px;border:1px solid color-mix(in srgb,var(--a) 55%,transparent);border-radius:22px;background:var(--surface);box-shadow:0 24px 60px rgba(0,0,0,.45),0 0 50px color-mix(in srgb,var(--a) 14%,transparent);scroll-margin-top:90px}"+
".ld-hd{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px 28px}"+
".ld-hd .eyebrow{margin:0}.ld-hd h2{margin:8px 0 0;font-weight:800;font-size:clamp(1.7rem,3.4vw,2.5rem);line-height:1.05;letter-spacing:-.02em;color:var(--text)}.ld-hd h2 span{font-weight:300;color:var(--a)}"+
".ld-sub{margin:10px 0 0;max-width:34em;color:var(--muted);font-size:1rem;text-wrap:pretty}"+
".ld-k{display:inline-flex;padding:3px;border:1px solid var(--line);border-radius:999px;background:var(--bg)}"+
"#leader button{font:600 .92rem/1.2 var(--display,system-ui,sans-serif);cursor:pointer}"+
".ld-k button{min-height:40px;padding:0 16px;border:0;border-radius:999px;background:none;color:var(--muted)}.ld-k button[aria-pressed=true]{background:var(--a);color:#04141a}"+
"#leader :focus-visible{outline:2px solid var(--text);outline-offset:3px}"+
/* Bühne: drei Kapuzen auf Papierhügeln */
".ld-top{position:relative;display:grid;grid-template-columns:1fr 1.18fr 1fr;align-items:end;gap:0 18px;list-style:none;margin:26px 0 0;padding:0}"+
".ld-top::before,.ld-top::after{content:'';position:absolute;z-index:-1;left:-8%;right:-8%;pointer-events:none}"+
".ld-top::before{bottom:86px;height:150px;border-radius:50% 50% 0 0/100% 100% 0 0;background:var(--p4)}"+
".ld-top::after{bottom:0;height:150px;border-radius:60% 40% 0 0/46% 34% 0 0;background:linear-gradient(var(--p3),var(--surface) 92%)}"+
".ld-p{position:relative;display:grid;justify-items:center;min-width:0;text-align:center}"+
".ld-fig{position:relative;width:min(100%,150px);aspect-ratio:120/132}.p1 .ld-fig{width:min(100%,188px)}"+
/* Kreise hinter Platz 1, wie im Titelbild */
".p1 .ld-fig::before{content:'';position:absolute;z-index:-1;left:50%;top:44%;width:215%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(closest-side,var(--p1) 0 27%,var(--p2) 27.5% 45%,var(--p3) 45.5% 64%,var(--p4) 64.5% 83%,color-mix(in srgb,var(--a) 6%,var(--bg)) 83.5% 99.5%,#0000 100%)}"+
".ld-fig svg.ld-h{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 5px 5px rgba(0,0,0,.45))}"+
".ld-h .a{fill:var(--p2)}.ld-h .b{fill:var(--p1)}.ld-h .c{fill:color-mix(in srgb,var(--a) 9%,#04080d)}.p1 .ld-h .a{fill:var(--p1)}.p1 .ld-h .b{fill:color-mix(in srgb,var(--a) 82%,var(--text))}"+
".ld-fig .rl-bot,.ld-q{position:absolute;left:50%;top:47%;translate:-50% -50%;width:36%}.ld-fig .rl-bot{height:auto}"+
".ld-q{font:500 clamp(1.1rem,2.6vw,1.7rem)/1 var(--mono,monospace);color:var(--a);text-align:center;white-space:nowrap}"+
".ld-n{position:absolute;left:50%;bottom:-3%;translate:-50% 0;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--text);color:#04141a;font:700 1rem/1 var(--display,system-ui,sans-serif);box-shadow:0 3px 0 rgba(0,0,0,.35)}"+
".p1 .ld-n{width:42px;height:42px;font-size:1.25rem;background:var(--a)}"+
".ld-t{width:100%;margin-top:22px;padding:0 2px 4px}"+
".ld-nm{display:block;font-weight:700;font-size:clamp(1rem,1.9vw,1.3rem);line-height:1.15;color:var(--text);overflow-wrap:anywhere}.p1 .ld-nm{font-size:clamp(1.1rem,2.3vw,1.6rem)}"+
".ld-me .ld-nm::after,.ld-r .ld-me b::after{content:'Du';margin-left:8px;padding:2px 7px;border-radius:999px;background:var(--a);color:#04141a;font:700 .72rem/1.4 var(--display,system-ui,sans-serif);vertical-align:.15em}"+
".ld-pt{display:block;margin-top:5px;font:500 clamp(.95rem,1.6vw,1.1rem)/1.2 var(--mono,monospace);font-variant-numeric:tabular-nums;color:var(--a)}"+
".ld-bar{display:block;height:6px;margin:10px auto 0;width:min(100%,190px);border-radius:999px;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden}.ld-bar i{display:block;height:100%;width:var(--w,0%);border-radius:999px;background:var(--a)}"+
".ld-st{display:block;margin-top:9px;font-size:.88rem;line-height:1.3;color:var(--muted)}.ld-st b{color:var(--text);font-weight:600}"+
/* Platz 4 bis 8: fünf Scheiben */
".ld-r{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;list-style:none;margin:26px 0 0;padding:22px 0 0;border-top:1px solid var(--line)}"+
".ld-r li{display:grid;justify-items:center;align-content:start;gap:3px;min-width:0;text-align:center}"+
".ld-d{position:relative;display:grid;place-items:center;width:62px;height:62px;margin-bottom:6px;border-radius:50%;background:color-mix(in srgb,var(--a) 9%,#04080d);box-shadow:0 0 0 2px var(--p2),0 4px 0 2px rgba(0,0,0,.3)}"+
".ld-d .rl-bot{width:58%;height:auto}.ld-d svg.ld-i{width:46%;height:46%;fill:none;stroke:var(--p1);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"+
".ld-d em{position:absolute;right:-6px;top:-6px;display:grid;place-items:center;min-width:24px;height:24px;border-radius:999px;background:var(--surface);box-shadow:0 0 0 1px var(--p1);color:var(--text);font:600 .8rem/1 var(--mono,monospace);font-style:normal}"+
".ld-r b{font-weight:600;font-size:.95rem;line-height:1.2;color:var(--text);overflow-wrap:anywhere}.ld-r span{font:500 .88rem/1.2 var(--mono,monospace);font-variant-numeric:tabular-nums;color:var(--a)}.ld-r .free b{font-weight:500;color:var(--muted)}"+
".ld-me .ld-d{box-shadow:0 0 0 2px var(--a),0 0 18px color-mix(in srgb,var(--a) 60%,transparent)}.ld-me .ld-h .a{stroke:var(--text);stroke-width:2}"+
/* Fuß */
".ld-f{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin-top:24px}"+
".ld-you{flex:1 1 280px;margin:0;color:var(--text);font-size:1rem;text-wrap:pretty}.ld-you b{color:var(--a)}.ld-you small{display:block;margin-top:4px;font-size:.88rem;color:var(--muted)}"+
".ld-b{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px}"+
".ld-b button{min-height:44px;padding:0 22px;border-radius:999px;border:1.5px solid var(--a);background:color-mix(in srgb,var(--a) 10%,transparent);color:var(--text)}.ld-b button.k,.ld-b button:hover{background:var(--a);color:#04141a}.ld-b button[disabled]{opacity:.6;cursor:default}"+
".ld-b a{color:var(--a);font-weight:600;text-decoration:underline;text-underline-offset:4px}"+
"@media(prefers-reduced-motion:no-preference){#leader.ld-in .ld-bar i{animation:ldGrow .9s cubic-bezier(.2,.7,.2,1) backwards}#leader.ld-in .ld-p{animation:ldUp .6s cubic-bezier(.2,.7,.2,1) backwards}#leader.ld-in .p1{animation-delay:.12s}#leader.ld-in .p3{animation-delay:.24s}"+
".p1 .ld-fig .rl-bot{animation:ldHop 1.2s steps(2) infinite}.ld-q{animation:ldBl 2.4s steps(1) infinite}"+
"@keyframes ldGrow{from{width:0}}@keyframes ldUp{from{opacity:0;transform:translateY(18px)}}@keyframes ldHop{50%{translate:-50% -56%}}@keyframes ldBl{70%{opacity:.4}}}"+
"@media(max-width:720px){#leader{margin-top:44px;padding:22px 14px 20px;border-radius:18px}.ld-top{gap:0 6px;margin-top:20px}.ld-top::before{bottom:110px;height:110px}.ld-n{width:28px;height:28px;font-size:.88rem}.p1 .ld-n{width:34px;height:34px;font-size:1rem}.ld-t{margin-top:16px}.ld-st{font-size:.82rem}"+
".ld-r{grid-template-columns:minmax(0,1fr);gap:0;padding-top:8px}.ld-r li{grid-template-columns:auto minmax(0,1fr) auto;justify-items:start;align-items:center;gap:0 14px;padding:9px 4px 9px 8px;text-align:left}.ld-r li+li{border-top:1px solid var(--line)}.ld-d{width:44px;height:44px;margin:0}.ld-r .free~.free{display:none}.ld-d em{min-width:21px;height:21px;font-size:.74rem}.ld-f{margin-top:18px}}"+
"@media print{#leader{box-shadow:none}}";

/* Die fünf Symbole aus dem Titelbild: Datenbank, Prozessor, Laptop, Schloss, Globus */
var ICON=[
 '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
 '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
 '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 19h19"/>',
 '<rect x="5.5" y="11" width="13" height="9.5" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 15v2"/>',
 '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>'];
var HOOD='<svg class="ld-h" viewBox="0 0 120 132" aria-hidden="true"><path class="a" d="M60 4c33 0 52 26 52 58 0 31-26 52-52 66C34 114 8 93 8 62 8 30 27 4 60 4z"/><path class="b" d="M60 16c25 0 40 20 40 45 0 24-20 41-40 52-20-11-40-28-40-52 0-25 15-45 40-45z"/><path class="c" d="M60 30c17 0 28 14 28 31 0 17-14 29-28 37-14-8-28-20-28-37 0-17 11-31 28-31z"/></svg>';
var FACE=["{ }",">_","^^"];   /* Gesichter der leeren Kapuzen, wie im Titelbild */

var box=null, kind="", first=true, tm=0;
function G(){ return window.GWRang; }
function own(){ try{ return JSON.parse(localStorage.getItem("gwRangM")||"{}")||{}; }catch(e){ return {}; } }
function days(){ var d=(8-(new Date().getDay()||7))%7||7; return d===1?"Die Woche endet heute um Mitternacht.":d===2?"Die Woche endet morgen um Mitternacht.":"Die Woche läuft noch "+d+" Tage."; }
function split(g,n){ return g.esc(n).replace(/([a-zäöüß])([A-ZÄÖÜ])/,"$1<wbr>$2"); }

function hood(g,p,i,may,max,r){
  var t;
  if(p){ var tool=g.names&&g.names[p[2]];
    t='<span class="ld-nm">'+split(g,p[0])+'</span><span class="ld-pt">'+g.nf(p[1])+' Punkte</span><span class="ld-bar" aria-hidden="true"><i style="--w:'+Math.max(6,Math.round(p[1]/max*100))+'%"></i></span>'+(tool?'<span class="ld-st">Stark in: <b>'+g.esc(tool)+'</b></span>':''); }
  else t='<span class="ld-nm">'+(may?"Noch frei":"Wer führt?")+'</span><span class="ld-st">'+(may?"Dein Platz?":"Platz "+(i+1))+'</span>';
  return '<li class="ld-p p'+(i+1)+(r===i+1?" ld-me":"")+'"><div class="ld-fig">'+HOOD+(p?g.robot(p[0]):'<span class="ld-q" aria-hidden="true">'+(may?FACE[i===0?1:i===1?0:2]:"?")+'</span>')+'<span class="ld-n"><span class="sr" style="position:absolute;clip-path:inset(50%)">Platz </span>'+(i+1)+'</span></div><div class="ld-t">'+t+'</div></li>';
}
function disc(g,p,i,r){
  var n=i+4;
  return '<li class="'+(p?"":"free")+(r===n?" ld-me":"")+'"><span class="ld-d">'+(p?g.robot(p[0]):'<svg class="ld-i" viewBox="0 0 24 24" aria-hidden="true">'+ICON[i]+'</svg>')+'<em><span style="position:absolute;clip-path:inset(50%)">Platz </span>'+n+'</em></span><b>'+(p?split(g,p[0]):"Noch frei")+'</b>'+(p?'<span>'+g.nf(p[1])+'</span>':'')+'</li>';
}
/* Der eigene Stand: Platz und Abstand zum nächsten Platz */
function you(g,l,r){
  var m=g.me(), o=own(), mine=kind==="week"?+o.week||0:+o.sum||0, w=kind==="week"?"diese Woche":"insgesamt";
  if(!m) return "<b>Mach mit:</b> Such dir einen Fantasienamen aus und sammle Punkte in allen Quiz, Trainern und Spielen."+"<small>Mitmachen ist freiwillig. Dein echter Name wird nie gezeigt.</small>";
  if(r===1) return "<b>Du führst "+w+".</b> "+(l[1]?"Dein Vorsprung: "+g.nf(l[0][1]-l[1][1])+" Punkte.":"Halte den Platz!");
  if(r>1) return "<b>Du bist "+w+" auf Platz "+r+".</b> Noch "+g.nf(l[r-2][1]-l[r-1][1]+1)+" Punkte bis Platz "+(r-1)+".";
  if(!l.length) return "<b>"+g.esc(m.n)+", die Plätze sind frei.</b> Die ersten Punkte bringen dich ganz nach vorn.";
  var need=l.length<8?0:l[7][1]-mine+1;
  return "<b>"+g.esc(m.n)+", du hast "+w+" "+g.nf(mine)+" Punkte.</b> "+(l.length<8?"Hier sind noch Plätze frei: Die nächsten Punkte bringen dich hierher.":need>0?"Noch "+g.nf(need)+" bis in die ersten acht.":"Gleich bist du hier zu sehen.");
}
function draw(){
  var g=G(); if(!g||!g.robot) return;
  if(!box){
    var st=D.createElement("style"); st.textContent=CSS; D.head.appendChild(st);
    box=D.createElement("section"); box.id="leader"; box.lang="de"; box.setAttribute("aria-labelledby","ldH"); hero.insertAdjacentElement("afterend",box);
    box.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return;
      if(b.dataset.k){ kind=b.dataset.k; draw(); var n=box.querySelector('[data-k="'+kind+'"]'); if(n) n.focus(); }
      else if(b.dataset.a==="see"){ b.disabled=true; g.see(); }
      else g.open(); });
    if(g.may()) g.load();
    clearInterval(tm); tm=setInterval(function(){ if(!D.hidden&&G().may()) G().load(); },60000);
  }
  var may=g.may(), wk=may?g.list("week"):[], all=may?g.list("all"):[];
  if(!kind&&may&&g.top().at) kind=wk.length||!all.length?"week":"all";   /* neue Woche, noch niemand: Gesamtstand zeigen */
  var k=kind||"week", l=k==="week"?wk:all, r=g.rank(l), T=g.top(), last=may&&T.last&&T.last.l||[], max=l[0]?l[0][1]:1, e=g.err(), i, s="";
  s+='<div class="ld-hd"><div><p class="eyebrow">Rangliste</p><h2 id="ldH">Gateway-<span>Leader</span></h2><p class="ld-sub">'+
    (may?(k==="week"?"Die meisten Punkte in dieser Woche. "+days():"Alle Punkte seit dem Start der Rangliste."):"Wer im ganzen Gateway die meisten Punkte sammelt, steht hier im Licht.")+'</p></div>'+
    (may?'<div class="ld-k" role="group" aria-label="Zeitraum"><button type="button" data-k="week" aria-pressed="'+(k==="week")+'">Diese Woche</button><button type="button" data-k="all" aria-pressed="'+(k==="all")+'">Gesamt</button></div>':'')+'</div>';
  s+='<ol class="ld-top">'; [1,0,2].forEach(function(i){ s+=hood(g,l[i],i,may,max,r); }); s+='</ol>';
  if(may){ s+='<ol class="ld-r" start="4">'; for(i=0;i<5;i++) s+=disc(g,l[i+3],i,r); s+='</ol>'; }
  s+='<div class="ld-f"><p class="ld-you">'+(may?(e?g.esc(e)+" ":"")+you(g,l,r)+(last.length&&k==="week"?"<small>Letzte Woche vorn: "+last.map(function(p){ return g.esc(p[0]); }).join(", ")+"</small>":""):
    "Punkte gibt es für richtige Antworten in allen Quiz, Trainern und Spielen.<small>Die Rangliste liegt bei Google. Sie wird erst geladen, wenn du auf einen der Knöpfe tippst.</small>")+'</p>'+
    '<div class="ld-b">'+(may?'':'<button type="button" class="k" data-a="see">Leader zeigen</button>')+'<button type="button" data-a="open"'+(may&&!g.me()?' class="k"':'')+'>'+(g.me()?"Meine Punkte":"Mitmachen")+'</button><a href="tech-arcade/#rangliste" target="_top">Zur Ehrenhalle</a></div></div>';
  var a=D.activeElement, fk=box.contains(a)&&a.dataset?(a.dataset.k?'[data-k="'+a.dataset.k+'"]':a.dataset.a?'[data-a="'+a.dataset.a+'"]':""):"";
  box.innerHTML=s;
  if(fk){ var b=box.querySelector(fk); if(b) b.focus({preventScroll:true}); }
  if(first&&may&&l.length){ first=false; box.classList.add("ld-in"); setTimeout(function(){ box.classList.remove("ld-in"); },1800); }
}
window.addEventListener("gwrang",draw);
/* rangliste.js wird von suche.js nachgeladen: kurz warten, bis es da ist. Ohne Server kommt es nie, dann bleibt die Seite wie sie ist. */
var n=0; (function wait(){ if(G()) draw(); else if(n++<60) setTimeout(wait,250); })();
})();
