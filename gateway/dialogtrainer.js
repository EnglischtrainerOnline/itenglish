/* Dialogtrainer (#dialoge, Container #dlApp): verzweigte Gespräche aus dem IT-Alltag (Support-Anrufe, Kundengespräche, Störungsmeldungen).
   Abspielen: ink.js (window.inkjs). Inhalt: dialoge.json, gebaut aus dialoge/*.ink mit tools/build_dialogs.mjs (dort steht auch, wie man einen neuen Dialog schreibt).
   Adresse: #dialoge = Auswahl, #dialoge?locked-account = dieser Dialog (Link zum Teilen).
   Jede Antwort hat q2 (beste), q1 (geht) oder q0 (ungünstig). Danach richtet sich die Stimmung (Variable mood im Dialog, 0 bis 5), und die Stimmung verändert das Gespräch und das Ende.
   Themen-Dialoge (jedes Themenpool-Thema, jedes Recherche-Thema): #dialoge?lernfelder und #dialoge?recherche = Auswahl, #dialoge?LF3-core-1 und #dialoge?r-machine-learning = Dialog.
   Sie werden bei jedem Start aus dialogthemen/*.json neu zusammengestellt (dialogthemen.js, Daten: tools/build_dialog_topics.py).
   Speicher (nur im Browser): dlProg1 = {Kennung: {s Sterne, p Prozent}}, dlSet1 = {t vorlesen, d Deutsch zeigen, f erst selbst sprechen (Antworten verdeckt), r Rolle Lernfeld-Thema, rr Rolle Recherche-Thema}. Alle Klassen beginnen mit "dl-". */
(function(){
"use strict";
var root=document.getElementById("dlApp"); if(!root) return;
var KP="dlProg1",KS="dlSet1",DATA=null,cur=null,story=null,LOG=[],ANS=[],isFull=false,open=false,shown="",IDX=null,FILES={},LF="",FIND="",NEAR="",TH=window.GWDialogThemen;
var CAT=[["help","Support-Anrufe","Kollegen haben ein Problem und rufen dich an."],["meet","Kundengespräche","Du berätst Kunden und klärst Anforderungen und Termine."],["inc","Störungsmeldungen","Du meldest einen Vorfall und schreibst den ersten Satz des Berichts."]];
var Q={2:["Sehr gut","M5 12.5l4.5 4.5L19 7.5"],1:["Geht, aber …","M12 6v7M12 17.5v.1"],0:["Ungünstig","M7 7l10 10M17 7L7 17"]};
var MOOD=["verärgert","verärgert","unzufrieden","neutral","zufrieden","sehr zufrieden"];
function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function svg(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; }
var I={say:svg("M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"),x:svg("M6 6l12 12M18 6L6 18"),full:svg("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5")};
function load(k){ try{ var v=JSON.parse(localStorage.getItem(k)||"null"); return v&&typeof v==="object"&&!Array.isArray(v)?v:{}; }catch(e){ return {}; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
var set=load(KS);
function stars(n){ return '<span class="dl-st" role="img" aria-label="'+n+' von 3 Sternen">'+[1,2,3].map(function(i){ return '<svg viewBox="0 0 24 24" class="'+(i<=n?"on":"")+'" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/></svg>'; }).join("")+'</span>'; }
function mark(q){ return '<span class="dl-q dl-q'+q+'">'+svg(Q[q][1])+'<b>'+Q[q][0]+'</b></span>'; }
function sp(t){ return TTS?'<button type="button" class="dl-say" data-say="'+esc(t)+'" aria-label="Satz anhören">'+I.say+'</button>':""; }
function face(n){ return '<span class="dl-av" aria-hidden="true">'+esc(n.replace(/^M[rs]s?\. /,"").charAt(0))+'</span>'; }

/* ---------- Stimme (Browser) ---------- */
var SS=window.speechSynthesis,TTS=!!SS&&typeof window.SpeechSynthesisUtterance==="function";
function voice(){ var v=SS.getVoices().filter(function(x){ return /^en[-_]US/i.test(x.lang); }); return v.filter(function(x){ return /natural|google/i.test(x.name); })[0]||v[0]; }
function say(list){ if(!TTS) return; SS.cancel(); list.forEach(function(t){ var u=new SpeechSynthesisUtterance(t),v=voice(); u.lang="en-US"; if(v) u.voice=v; u.rate=.92; SS.speak(u); }); }
function hush(){ if(TTS) SS.cancel(); }

/* ---------- Aussehen ---------- */
var st=document.createElement("style"); st.textContent=
"#dlApp{margin-top:22px;scroll-margin-top:84px}#dlApp [hidden]{display:none!important}:where(#dlApp) :where(h2,h3,p){margin:0}.dl-mut{color:var(--muted);font-size:15px;line-height:1.5}"
+".dl-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--text);font:600 15px/1.2 var(--body);cursor:pointer;touch-action:manipulation;text-decoration:none}.dl-b:hover{border-color:var(--accent)}.dl-b svg{width:20px;height:20px;flex:none}.dl-b[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--surface2))}.dl-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.dl-go:hover{filter:brightness(1.1)}.dl-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}"
/* Auswahl */
+".dl-cat{margin-top:30px}.dl-cat:first-child{margin-top:0}.dl-cat h2{font:600 23px/1.25 var(--display)}.dl-cat>.dl-mut{margin:3px 0 12px}.dl-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}"
+".dl-t{display:flex;flex-direction:column;gap:6px;padding:16px 18px 14px;border:1px solid var(--line);border-radius:16px 16px 16px 4px;background:var(--surface);color:var(--text);text-decoration:none}.dl-t:hover{border-color:var(--accent);background:var(--surface2)}.dl-t h3{font:600 19px/1.25 var(--display)}.dl-t p{color:var(--muted);font-size:15px;line-height:1.45}.dl-t .dl-ft{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;padding-top:8px;font-size:14px;color:var(--muted)}"
+".dl-near{margin:16px 0 0!important;padding:10px 14px;border:1px solid var(--accent);border-radius:12px;font-size:16px;line-height:1.45}.dl-tabs{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:26px}.dl-tabs a[aria-current]{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 14%,var(--surface2))}.dl-pick{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:14px;margin-bottom:8px}.dl-pick label{display:grid;gap:5px;font-size:15px;color:var(--muted)}.dl-pick select,.dl-pick input{width:100%;min-width:0;min-height:48px;padding:8px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--text);font:500 16.5px/1.3 var(--body)}.dl-tl{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:0 26px}.dl-tl a{display:flex;gap:12px;align-items:center;justify-content:space-between;min-height:48px;padding:8px 6px;border-bottom:1px solid var(--line);color:var(--text);text-decoration:none;font-size:16.5px;line-height:1.35}.dl-tl a:hover{color:var(--accent);background:var(--surface)}.dl-tl a>span:first-child{min-width:0}.dl-tl small{display:block;color:var(--muted);font-size:13.5px}.dl-tl .dl-st{flex:none}.dl-tl .dl-st svg{width:16px;height:16px}.dl-sub{font:600 19px/1.3 var(--display);margin:24px 0 6px!important}.dl-who3{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 0}.dl-fb .dl-x,.dl-rv .dl-x{color:var(--muted)}"
+".dl-st{display:inline-flex;gap:2px}.dl-st svg{width:19px;height:19px;fill:none;stroke:var(--muted);stroke-width:1.6;stroke-linejoin:round}.dl-st svg.on{fill:#FFC857;stroke:#FFC857}"
/* Vorbereitung */
+".dl-c{border:1px solid var(--line);border-radius:18px;background:var(--surface);padding:22px}.dl-hd{display:flex;gap:14px;align-items:center}.dl-hd h2{font:600 clamp(22px,3vw,28px)/1.2 var(--display)}.dl-av{flex:none;display:inline-flex;align-items:center;justify-content:center;width:50px;height:50px;border-radius:50%;background:var(--w2,var(--surface2));color:#fff;font:700 22px/1 var(--display)}"
+".dl-brief{display:grid;grid-template-columns:1.1fr 1fr;gap:18px 30px;margin:18px 0 20px}.dl-brief h3{font:600 16px/1.3 var(--display);color:var(--wl,var(--accent));margin:0 0 4px}.dl-brief p{font-size:17px;line-height:1.5}.dl-brief p+h3{margin-top:14px}.dl-ph{list-style:none;margin:0;padding:0;display:grid;gap:2px}.dl-ph li{display:flex;align-items:center;gap:6px;font-size:16px;line-height:1.4;border-bottom:1px solid var(--line);padding:3px 0}.dl-ph li:last-child{border:0}.dl-ph span{flex:1;min-width:0}.dl-ph i{font-style:normal;color:var(--muted)}"
/* Gespräch */
+".dl-top{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;margin-bottom:12px}.dl-who{display:flex;gap:12px;align-items:center;flex:1 1 240px;min-width:0}.dl-who b{display:block;font:600 19px/1.25 var(--display)}.dl-who small{color:var(--muted);font-size:14px}"
+".dl-mood{flex:0 1 210px}.dl-mood span{display:flex;justify-content:space-between;font-size:14px;color:var(--muted)}.dl-mood span b{color:var(--text);font-weight:600}.dl-mood div{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:5px}.dl-mood i{height:8px;border-radius:4px;background:var(--line);transition:background .3s}.dl-m0 i.on,.dl-m1 i.on{background:#FF7B6E}.dl-m2 i.on{background:#FFB454}.dl-m3 i.on{background:#E9D66B}.dl-m4 i.on,.dl-m5 i.on{background:var(--ok)}"
+".dl-play{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start}.dl-log{height:min(62vh,600px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:16px;background:var(--bg);padding:16px;display:flex;flex-direction:column;gap:10px}.dl-log>:first-child{margin-top:auto}.dl-log>:last-child{margin-bottom:auto}.dl-log:focus-visible{outline-offset:-2px}"
+".dl-l{display:flex;gap:4px;align-items:flex-start;max-width:90%;animation:dlIn .35s both}.dl-l>div{padding:10px 14px;border-radius:4px 16px 16px 16px;background:var(--surface2);font-size:17.5px;line-height:1.45;overflow-wrap:anywhere}.dl-l small{display:block;font-size:13.5px;color:var(--muted);margin-bottom:1px}.dl-me{align-self:flex-end;flex-direction:row-reverse}.dl-me>div{border-radius:16px 4px 16px 16px;background:color-mix(in srgb,var(--accent) 26%,var(--bg))}.dl-n{align-self:center;max-width:94%;text-align:center;color:var(--muted);font-size:15.5px;line-height:1.45;padding:4px 12px;animation:dlIn .35s both}.dl-de{display:block;margin-top:4px;color:var(--muted);font-size:.89em}.dl-log:not(.de) .dl-de{display:none}@keyframes dlIn{from{opacity:0;transform:translateY(8px)}}"
+".dl-say{flex:none;width:36px;height:36px;padding:8px;border:0;border-radius:50%;background:none;color:var(--muted);cursor:pointer}.dl-say:hover{color:var(--accent);background:var(--surface2)}.dl-say svg{display:block;width:20px;height:20px}"
+".dl-side{display:grid;gap:14px;align-self:center}.dl-side h3{font:600 18px/1.3 var(--display)}.dl-side h3:focus{outline:none}.dl-fb{border:1px solid var(--line);border-radius:14px;background:var(--surface2);padding:12px 16px;font-size:16px;line-height:1.5}.dl-fb p{margin-top:4px!important}.dl-best{border-top:1px solid var(--line);padding-top:7px;margin-top:8px!important}.dl-best b{color:var(--ok)}"
+".dl-q{display:inline-flex;align-items:center;gap:7px;font-size:16px}.dl-q svg{width:22px;height:22px;padding:3px;border-radius:50%;color:#071016;stroke-width:3;flex:none}.dl-q2{color:var(--ok)}.dl-q2 svg{background:var(--ok)}.dl-q1{color:#FFC857}.dl-q1 svg{background:#FFC857}.dl-q0{color:#FF9A8F}.dl-q0 svg{background:#FF9A8F}"
+".dl-ch{display:grid;gap:10px}.dl-ch button{display:flex;gap:12px;align-items:flex-start;width:100%;min-height:54px;padding:12px 15px;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--text);font:500 17.5px/1.4 var(--body);cursor:pointer;touch-action:manipulation}.dl-ch button:hover{border-color:var(--accent);background:var(--surface2)}.dl-ch kbd{flex:none;width:26px;height:26px;border-radius:8px;border:1px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font:600 14px/1 var(--body);color:var(--muted)}"
+".dl-self{border:1px dashed var(--accent);border-radius:14px;padding:18px;font-size:17px;line-height:1.5}.dl-self .dl-b{margin-top:14px}"
/* Auswertung */
+".dl-res{display:flex;flex-wrap:wrap;gap:12px 26px;align-items:center;margin:4px 0 6px}.dl-res .dl-st svg{width:44px;height:44px}.dl-res p{font-size:18px;line-height:1.45;flex:1 1 260px}.dl-c>h3{font:600 19px/1.3 var(--display);margin:24px 0 8px}.dl-rv{list-style:none;margin:0;padding:0}.dl-rv li{padding:12px 0;border-top:1px solid var(--line);font-size:16.5px;line-height:1.5}.dl-rv .dl-s{display:flex;align-items:center;gap:6px;font-weight:600}.dl-rv p{color:var(--muted)}.dl-rv .dl-good{color:var(--text);display:flex;align-items:center;gap:6px}.dl-good span{min-width:0}.dl-good b{color:var(--ok);font-weight:600}.dl-c>.dl-row{margin-top:22px}"
/* Vollbild: gut lesbar am Beamer oder beim Bildschirmteilen */
+"#dlApp.full{position:fixed;inset:0;z-index:7000;margin:0;overflow:auto;background:var(--bg);padding:18px clamp(14px,3vw,44px) 24px}#dlApp.full .dl-log{height:calc(100vh - 130px);height:calc(100dvh - 130px)}#dlApp.full .dl-l>div,#dlApp.full .dl-ch button{font-size:clamp(17.5px,1.5vw,25px)}#dlApp.full .dl-n,#dlApp.full .dl-fb,#dlApp.full .dl-self{font-size:clamp(16px,1.25vw,21px)}#dlApp.full>.dl-c{max-width:1100px;margin:0 auto}"
+"@media(max-width:900px){.dl-grid{grid-template-columns:1fr 1fr}.dl-play{grid-template-columns:minmax(0,1fr)}.dl-log,#dlApp.full .dl-log{height:auto;max-height:46vh;max-height:46dvh;min-height:170px}}@media(max-width:620px){.dl-grid,.dl-brief,.dl-pick,.dl-tl{grid-template-columns:minmax(0,1fr)}.dl-c{padding:18px 16px}.dl-tabs{flex-wrap:nowrap;gap:6px}.dl-tabs .dl-b{flex:1 1 auto;padding:6px 8px;font-size:14.5px}.dl-tools{width:100%;gap:6px;flex-wrap:nowrap}.dl-tools .dl-b{flex:1 1 auto;padding:6px 4px;font-size:14px}.dl-tools svg{display:none}.dl-mood{flex:1 1 100%}.dl-log{padding:12px}}"
+"@media(max-width:720px){#dlApp{scroll-margin-top:146px}}@media(prefers-reduced-motion:reduce){.dl-l,.dl-n{animation:none}}";
document.head.appendChild(st);

/* ---------- Auswahl ---------- */
function tabs(v){ return '<nav class="dl-tabs" aria-label="Art der Dialoge">'+[["","Geschichten"],["lernfelder","Lernfelder"],["recherche","IT-Recherche"]].map(function(t){ return '<a class="dl-b" href="#dialoge'+(t[0]?"?"+t[0]:"")+'"'+(t[0]===v?' aria-current="page"':"")+'>'+t[1]+'</a>'; }).join("")+'</nav>'; }
function row(id,t,sub,P){ return '<li><a href="#dialoge?'+esc(id)+'"><span><span lang="en">'+esc(t)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':"")+'</span>'+(P[id]?stars(P[id].s||0):"")+'</a></li>'; }
function hit(t){ var w=FIND.toLowerCase().split(/\s+/).filter(Boolean); t=t.toLowerCase(); return w.every(function(x){ return t.indexOf(x)>=0; }); }
var SEC=[["core","Kernthemen"],["extra","Verwandte Zusatzthemen"],["history","Computergeschichte"]];
/* Themen-Auswahl: v = lernfelder oder recherche */
function topics(v){
  var g="",o="";
  if(v==="lernfelder"){ IDX.l.forEach(function(l){ if(l[2]!==g){ o+=(g?"</optgroup>":"")+'<optgroup label="'+esc(l[2])+'">'; g=l[2]; } o+='<option value="'+l[0]+'"'+(l[0]===LF?" selected":"")+'>'+esc(l[0]+": "+l[1])+'</option>'; }); o+="</optgroup>"; }
  root.innerHTML=tabs(v)+(NEAR===v?'<p class="dl-near" style="margin:0 0 18px!important">Zu deinem Thema gibt es noch kein eigenes Gespräch. Wähle hier ein anderes Thema.</p>':"")+'<p class="dl-mut" style="margin-bottom:14px">'+(v==="lernfelder"?"Zu jedem Thema im Themenpool gibt es ein Gespräch.":"Zu jedem Thema der Recherche-Seite gibt es ein Gespräch.")+' Du erklärst Begriffe und beantwortest Fragen. Die Fragen wechseln bei jedem Start.</p><div class="dl-pick">'
    +(o?'<label>Lernfeld<select id="dlLF"><option value="">Bitte wählen</option>'+o+'</select></label>':"")+'<label>'+(o?"Oder alle Themen durchsuchen":"Thema suchen")+'<input type="search" id="dlFind" autocomplete="off" placeholder="'+(o?"z. B. DHCP oder contract":"z. B. cloud oder Linux")+'" value="'+esc(FIND)+'"></label></div><div id="dlHits" aria-live="polite"></div><div style="margin-top:26px" data-gwp="dl"></div>';
  hits(v);
}
function hits(v){
  var P=load(KP),h="",e=document.getElementById("dlHits"); if(!e) return;
  if(v==="recherche"){ var c={},ks=[]; IDX.r.forEach(function(t){ if(FIND&&!hit(t[0]+" "+t[1])) return; if(!c[t[1]]){ c[t[1]]=[]; ks.push(t[1]); } c[t[1]].push(t); });
    h=ks.map(function(k){ return '<h2 class="dl-sub">'+esc(k)+'</h2><ul class="dl-tl">'+c[k].map(function(t){ return row("r-"+t[2],t[0],"",P); }).join("")+'</ul>'; }).join(""); }
  else if(FIND.trim()){ var a=[]; IDX.l.forEach(function(l){ l[3].forEach(function(t){ if(hit(t[2]+" "+l[0])) a.push([l[0]+"-"+t[0]+"-"+t[1],t[2],l[0]]); }); });
    if(a.length) h='<h2 class="dl-sub">'+a.length+(a.length===1?" Thema":" Themen")+' gefunden'+(a.length>60?", die ersten 60":"")+'</h2><ul class="dl-tl">'+a.slice(0,60).map(function(t){ return row(t[0],t[1],t[2],P); }).join("")+'</ul>'; }
  else { var l=IDX.l.filter(function(x){ return x[0]===LF; })[0]; if(!l) h='<p class="dl-mut" style="margin-top:14px">Wähle ein Lernfeld oder gib ein Stichwort ein.</p>';
    else h=SEC.map(function(s){ var t=l[3].filter(function(x){ return x[0]===s[0]; }); return t.length?'<h2 class="dl-sub">'+s[1]+'</h2><ul class="dl-tl">'+t.map(function(x){ return row(LF+"-"+x[0]+"-"+x[1],x[2],"",P); }).join("")+'</ul>':""; }).join(""); }
  e.innerHTML=h||'<p class="dl-mut" style="margin-top:14px">Kein Thema gefunden. Versuche ein kürzeres oder ein englisches Stichwort.</p>';
}
/* Dialog zu einem Thema: null, wenn es das Thema nicht gibt */
function theme(id){
  var m,l,t,d;
  if(id.indexOf("r-")===0){ t=IDX.r.filter(function(x){ return "r-"+x[2]===id; })[0]; if(!t) return null; d={file:"research",key:t[2],title:t[0],de:"IT-Recherche: "+t[1],lf:"IT-Recherche",roles:["team","lead","talk"],mem:"rr",back:"recherche"}; }
  else { m=/^(.+)-(core|extra|history)-(\d+)$/.exec(id); l=m&&IDX.l.filter(function(x){ return x[0]===m[1]; })[0]; t=l&&l[3].filter(function(x){ return x[0]===m[2]&&x[1]===+m[3]; })[0]; if(!t) return null; LF=l[0];
    d={file:l[0],key:m[2]+"-"+m[3],title:t[2],de:l[1],lf:l[0],roles:["team","lead","exam"],mem:"r",back:"lernfelder"}; }
  d.id=id; d.level="A2–B1"; return cast(d);
}
function cast(d){ var k=d.roles.indexOf(set[d.mem])>=0?set[d.mem]:d.roles[0],R=TH.ROLES[k]; d.who=k; d.partner=R.n; d.job=R.job; d.role=R.role; d.goal=R.goal; return d; }
function need(d){ var f=FILES[d.file]; d.p=f.t[d.key].w.map(function(i){ return [f.w[i][0],f.w[i][1]]; }); }
function list(){
  var P=load(KP);
  root.innerHTML=tabs("")+CAT.map(function(c){ return '<section class="dl-cat"><h2>'+c[1]+'</h2><p class="dl-mut">'+c[2]+'</p><div class="dl-grid">'+DATA.filter(function(d){ return d.cat===c[0]; }).map(function(d){
    return '<a class="dl-t" href="#dialoge?'+d.id+'"><h3 lang="en">'+esc(d.title)+'</h3><p>'+esc(d.de)+'</p><span class="dl-ft"><span>'+esc(d.level)+' · '+esc(d.lf)+'</span>'+stars(P[d.id]&&P[d.id].s||0)+'</span></a>'; }).join("")+'</div></section>'; }).join("")
    +'<div style="margin-top:26px" data-gwp="dl"></div>';
}
/* ---------- Vorbereitung ---------- */
function phrases(d){ return '<ul class="dl-ph">'+d.p.map(function(p){ return '<li><span><b lang="en">'+esc(p[0])+'</b> <i>= '+esc(p[1])+'</i></span>'+sp(p[0])+'</li>'; }).join("")+'</ul>'; }
function words(d){ return d.p.length?'<h3>'+(d.roles?"Wichtige Fachbegriffe":"Nützliche Ausdrücke")+'</h3>'+phrases(d):""; }
function all(d){ return '<a class="dl-b" href="#dialoge'+(d.back?"?"+d.back:"")+'">'+(d.back?"Alle Themen":"Alle Dialoge")+'</a>'; }
function brief(){
  open=false; story=null; hush(); var d=cur,b=load(KP)[d.id];
  var who=d.roles?'<h3 class="dl-sub" style="font-size:16px;margin-top:18px!important">Mit wem möchtest du sprechen?</h3><div class="dl-who3" style="margin-top:0">'+d.roles.map(function(k){ return '<button type="button" class="dl-b" data-r="'+k+'" aria-pressed="'+(k===d.who)+'">'+TH.ROLES[k].label+'</button>'; }).join("")+'</div>':"";
  root.innerHTML='<div class="dl-c"><div class="dl-hd">'+face(d.partner)+'<div><h2 lang="en" tabindex="-1">'+esc(d.title)+'</h2><p class="dl-mut">'+esc(d.de)+' · '+esc(d.level)+' · '+esc(d.lf)+(b?' · dein bestes Ergebnis: '+b.p+' %':'')+'</p></div></div>'
+(NEAR===d.id?'<p class="dl-near">Zu deinem Thema gibt es noch kein eigenes Gespräch. Dieses Gespräch ist verwandt.</p>':"")+who+'<div class="dl-brief"><div><h3>Situation</h3><p>'+esc(d.role)+'</p><h3>Dein Ziel</h3><p>'+esc(d.goal)+'</p><h3>So geht es</h3><p>Wähle, was du sagst. '+esc(d.partner)+' reagiert darauf, und das Gespräch verändert sich.</p></div><div>'+words(d)+'</div></div>'
   +'<div class="dl-row"><button type="button" class="dl-b dl-go" data-a="open">Gespräch starten</button><button type="button" class="dl-b" data-a="self">Erst selbst sprechen</button>'+all(d)+'</div>'
   +'<p class="dl-mut" style="margin-top:12px">„Gespräch starten“: Du siehst sofort drei Antworten und wählst eine aus. „Erst selbst sprechen“: Das Gespräch startet mit verdeckten Antworten. Du sagst zuerst deine eigene Antwort laut und deckst die drei Vorschläge dann auf.'+(d.roles?" Die Fragen werden bei jedem Start neu gemischt. Fachfragen erscheinen nur auf Englisch, auch wenn „Deutsch“ eingeschaltet ist.":"")+'</p></div>';
}
/* ---------- Gespräch ---------- */
function tag(t,k){ t=(t||[]).filter(function(x){ return x.indexOf(k+": ")===0; }).pop(); /* letzter Treffer: an der ersten Zeile hängen auch die Angaben aus dem Kopf der Datei */ return t?t.slice(k.length+2):""; }
function start(){
  story=cur.file?TH.make(FILES[cur.file],cur.key,cur.title,cur.who):new window.inkjs.Story(JSON.stringify(cur.ink)); LOG=[]; ANS=[]; open=true;
  root.innerHTML='<div class="dl-top"><div class="dl-who">'+face(cur.partner)+'<div><b>'+esc(cur.partner)+'</b><small>'+esc(cur.job)+'</small></div></div><div class="dl-mood" id="dlMood"></div>'
   +'<div class="dl-row dl-tools">'+(TTS?'<button type="button" class="dl-b" data-a="tts" aria-pressed="'+!!set.t+'">'+I.say+'Vorlesen</button>':"")+'<button type="button" class="dl-b" data-a="de" aria-pressed="'+!!set.d+'">Deutsch</button><button type="button" class="dl-b" data-a="full" id="dlFull"></button><button type="button" class="dl-b" data-a="quit">'+I.x+'Beenden</button></div></div>'
   +'<div class="dl-play"><div class="dl-log'+(set.d?" de":"")+'" id="dlLog" role="log" tabindex="0" aria-label="Gespräch"></div><div class="dl-side" id="dlSide"></div></div>';
  fullB(); go();
}
/* bis zur nächsten Entscheidung weiterlesen */
function go(){
  var box=document.getElementById("dlLog"),said=[],n=0,first=null;
  while(story.canContinue){ var t=story.Continue().trim(); if(!t) continue; var i=t.indexOf(": "),w=t.slice(0,i),x=t.slice(i+2),de=tag(story.currentTags,"de"),note=w==="NOTE"; LOG.push([note?"":w,x]);
    var g='<span class="dl-de" lang="de">'+esc(de)+'</span>',dl=' style="animation-delay:'+(n++*.35).toFixed(2)+'s"';
    box.insertAdjacentHTML("beforeend",note?'<p class="dl-n" lang="en"'+dl+'>'+esc(x)+g+'</p>':'<div class="dl-l"'+dl+'><div lang="en"><small>'+esc(w)+'</small>'+esc(x)+(de?g:"")+'</div>'+sp(x)+'</div>'); first=first||box.lastElementChild; if(!note) said.push(x); }
  box.scrollTop=box.scrollHeight; if(first&&first.offsetTop-box.offsetTop<box.scrollTop) box.scrollTop=first.offsetTop-box.offsetTop-8;
  if(set.t&&said.length) say(said); mood(); side();
}
function mood(){ var m=story.variablesState.mood,h=""; for(var i=1;i<=5;i++) h+='<i class="'+(i<=Math.max(1,m)?"on":"")+'"></i>'; var e=document.getElementById("dlMood"); e.className="dl-mood dl-m"+m; e.innerHTML='<span>Stimmung <b>'+MOOD[m]+'</b></span><div aria-hidden="true">'+h+'</div>'; }
function choices(){ return story.currentChoices.map(function(c){ return {i:c.index,t:c.text,q:+((c.tags||[]).filter(function(x){ return /^q[012]$/.test(x); })[0]||"q1").charAt(1),f:tag(c.tags,"f"),x:tag(c.tags,"x")}; }); }
function hint(a){ return a.x?'<p class="dl-x" lang="'+(cur.file==="research"?"de":"en")+'">'+esc(a.x)+'</p>':""; }
function fb(a){ return '<div class="dl-fb">'+mark(a.q)+'<p>'+esc(a.f)+'</p>'+(a.q<2?"":hint(a))+(a.q<2?'<p class="dl-best"><b>Besser:</b> <span lang="en">'+esc(a.b)+'</span></p>'+hint(a):"")+'</div>'; }
var CH=[],free=false;
function side(){
  var s=document.getElementById("dlSide"),l=ANS[ANS.length-1]; CH=choices();
  for(var i=CH.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),x=CH[i]; CH[i]=CH[j]; CH[j]=x; }
  free=CH.length>0&&!!set.f;
  s.innerHTML=(l?fb(l):"")+(!CH.length?'<h3 tabindex="-1">Das Gespräch ist zu Ende.</h3><button type="button" class="dl-b dl-go" data-a="end">Auswertung ansehen</button>':'<h3 tabindex="-1">'+(l?"Und jetzt?":"Was sagst du?")+'</h3>'+(free?'<div class="dl-self">Was würdest du sagen? Sprich deine Antwort laut auf Englisch. Vergleiche sie danach mit den drei Vorschlägen.<br><button type="button" class="dl-b dl-go" data-a="show">Antworten zeigen</button></div>':opts()));
}
function opts(){ return '<div class="dl-ch" lang="en">'+CH.map(function(c,i){ return '<button type="button" data-c="'+i+'"><kbd aria-hidden="true">'+(i+1)+'</kbd><span>'+esc(c.t)+'</span></button>'; }).join("")+'</div>'; }
function pick(n){
  var c=CH[n]; if(!c||free) return; c.b=CH.filter(function(x){ return x.q===2; })[0].t; ANS.push(c); LOG.push(["You",c.t]);
  var v=story.variablesState; v.mood=Math.max(0,Math.min(5,v.mood+(c.q===2?1:c.q===0?-1:0)));
  document.getElementById("dlLog").insertAdjacentHTML("beforeend",'<div class="dl-l dl-me"><div lang="en">'+esc(c.t)+'</div>'+sp(c.t)+'</div>');
  story.ChooseChoiceIndex(c.i); go(); focus("#dlSide h3");
  /* am Handy steht der Verlauf über den Antworten: zurück zum Anfang des Gesprächs, damit die Reaktion zu sehen ist */
  if(window.innerWidth<=900) top();
}
function focus(s){ var e=root.querySelector(s); if(e) e.focus({preventScroll:true}); }
function top(){ if(isFull) root.scrollTop=0; else root.scrollIntoView({block:"start"}); }

/* ---------- Auswertung ---------- */
function duck(d){ return "https://duck.ai/?q="+encodeURIComponent("Let's do a role-play in English for my IT English course (level "+d.level.replace("–","-")+"). You are "+d.partner+"."+(d.file?" Topic: \""+d.title+"\". Ask me questions about this topic.":"")+" Situation (in German): "+d.role+" My goal (in German): "+d.goal+" Rules: Write only one or two short sentences at a time and wait for my answer. React realistically: be friendly when I am polite and clear, and be annoyed when I am rude or too technical. After about eight of my answers, end the conversation. Then explain my most important mistakes in German and show me better English sentences. Start now with your first sentence."); }
function end(){
  var d=cur,sum=ANS.reduce(function(a,x){ return a+x.q; },0),p=Math.round(100*sum/(2*ANS.length)),s=p>=85?3:p>=55?2:1,P=load(KP),o=P[d.id]||{s:0,p:0}; open=false; hush();
  P[d.id]={s:Math.max(o.s||0,s),p:Math.max(o.p||0,p)}; put(KP,P);
  root.innerHTML='<div class="dl-c"><div class="dl-hd">'+face(d.partner)+'<div><h2 tabindex="-1">Auswertung</h2><p class="dl-mut" lang="en">'+esc(d.title)+'</p></div></div>'
   +'<div class="dl-res">'+stars(s)+'<p><b>'+p+' %.</b> '+(s===3?"Höflich, klar und professionell. Starkes Gespräch!":s===2?(d.file?"Gut gemacht. Lies die besseren Antworten laut und starte eine neue Runde.":"Du hast das Ziel erreicht. Mit ein paar anderen Antworten läuft das Gespräch noch besser."):"Das Gespräch war schwierig. Lies die besseren Antworten laut und versuche es noch einmal.")+'</p></div>'
   +'<h3>Deine Antworten</h3><ol class="dl-rv">'+ANS.map(function(a){ return '<li>'+mark(a.q)+'<div class="dl-s"><span lang="en">'+esc(a.t)+'</span>'+(a.q===2?sp(a.t):"")+'</div><p>'+esc(a.f)+'</p>'+(a.q<2?'<div class="dl-good"><span><b>Besser:</b> <span lang="en">'+esc(a.b)+'</span></span>'+sp(a.b)+'</div>':"")+hint(a)+'</li>'; }).join("")+'</ol>'
   +words(d)
   +'<div class="dl-row"><button type="button" class="dl-b dl-go" data-a="start">'+(d.roles?"Neue Runde mit neuen Fragen":"Noch einmal spielen")+'</button>'+all(d)+'<button type="button" class="dl-b" data-a="copy">Gespräch kopieren</button><a class="dl-b" href="'+esc(duck(d))+'" target="_blank" rel="noopener">Frei weiterüben mit Duck.ai ↗</a>'+(isFull?'<button type="button" class="dl-b" data-a="full">'+I.x+'Vollbild schließen</button>':"")+'</div>'
   +'<p class="dl-mut" style="margin-top:12px">Bei Duck.ai spielt die KI '+esc(d.partner)+', und du schreibst deine Antworten selbst. Kostenlos und ohne Konto.</p></div>';
  top(); focus("h2");
}
function copy(b){ var t=cur.title+"\n\n"+LOG.map(function(l){ return l[0]?l[0]+": "+l[1]:"("+l[1]+")"; }).join("\n"),ok=function(){ b.textContent="Kopiert ✓"; },no=function(){ b.textContent="Kopieren nicht möglich"; }; if(navigator.clipboard) navigator.clipboard.writeText(t).then(ok,no); else no(); }

/* ---------- Bedienung ---------- */
function fullB(){ var b=document.getElementById("dlFull"); if(b) b.innerHTML=(isFull?I.x:I.full)+(isFull?"Vollbild aus":"Vollbild"); }
function full(v){ if(v===isFull) return; isFull=v; root.classList.toggle("full",v); document.documentElement.style.overflow=v?"hidden":""; if(v){ if(root.requestFullscreen) root.requestFullscreen().catch(function(){}); } else if(document.fullscreenElement===root) document.exitFullscreen().catch(function(){}); fullB(); }
document.addEventListener("fullscreenchange",function(){ if(!document.fullscreenElement&&isFull) full(false); });
root.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return; if(b.dataset.say) return say([b.dataset.say]); if(b.dataset.c) return pick(+b.dataset.c);
  if(b.dataset.r){ set[cur.mem]=b.dataset.r; put(KS,set); cast(cur); brief(); focus('[data-r="'+cur.who+'"]'); return; }
  switch(b.dataset.a){
    case "open": case "self": set.f=b.dataset.a==="self"?1:0; put(KS,set);   /* weiter wie "start"; "Noch einmal spielen" behält die Art bei */
    case "start": start(); top(); focus("#dlSide h3"); break; case "end": end(); break; case "copy": copy(b); break; case "full": full(!isFull); if(!open&&!isFull) b.remove(); break;
    case "quit": full(false); brief(); top(); focus("h2"); break;
    case "show": free=false; b.closest(".dl-self").outerHTML=opts(); focus(".dl-ch button"); break;
    case "tts": set.t=set.t?0:1; put(KS,set); b.setAttribute("aria-pressed",!!set.t); if(set.t){ var l=LOG.filter(function(x){ return x[0]&&x[0]!=="You"; }).pop(); if(l) say([l[1]]); } else hush(); break;
    case "de": set.d=set.d?0:1; put(KS,set); b.setAttribute("aria-pressed",!!set.d); var g=document.getElementById("dlLog"); g.classList.toggle("de",!!set.d); g.scrollTop=g.scrollHeight; break;
    case "again": boot(); break; } });
root.addEventListener("change",function(e){ if(e.target.id==="dlLF"){ LF=e.target.value; FIND=""; document.getElementById("dlFind").value=""; hits(shown); } });
root.addEventListener("input",function(e){ if(e.target.id==="dlFind"){ FIND=e.target.value; hits(shown); } });
document.addEventListener("keydown",function(e){
  if(location.hash.slice(1).split("?")[0]!=="dialoge") return;
  if(e.key==="Escape"&&isFull){ full(false); return; }
  if(open&&/^[123]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) pick(+e.key-1); });
/* Adresse -> Auswahl oder Dialog */
function sync(){
  var h=location.hash.slice(1).split("?"); if(h[0]!=="dialoge"){ if(shown!=="weg"){ hush(); full(false); shown="weg"; } return; }
  if(!DATA) return; var v=h[1]||"",d=DATA.filter(function(x){ return x.id===v; })[0]||null,pg=v==="lernfelder"||v==="recherche";
  if(!d&&v&&(pg||/^r-|-(core|extra|history)-\d+$/.test(v))){ if(!IDX) return get("index",function(x){ IDX=x; sync(); }); if(!pg) d=cur&&cur.id===v?cur:theme(v);
    if(!d&&v.indexOf("r-")===0){ NEAR=(IDX.near||{})[v.slice(2)]||"recherche"; /* neues Recherche-Thema ohne eigenes Gespräch: verwandtes öffnen */ history.replaceState(null,"","#dialoge?"+NEAR); return sync(); } }
  var k=d?d.id:pg?v:""; if(k===shown) return;
  if(shown==="weg"&&d&&d===cur&&(open||root.firstElementChild)){ shown=k; return; }   /* zurück aus einer anderen Seite: Gespräch geht weiter */
  if(d&&d.file&&!FILES[d.file]) return get(d.file,function(x){ FILES[d.file]=x; sync(); });
  shown=k; cur=d; if(k!==NEAR) NEAR=""; if(d){ if(d.file) need(d); brief(); setTimeout(function(){ top(); focus("h2"); },0); } else { open=false; full(false); hush(); if(pg) topics(k); else list(); }
}
/* Themen-Datei holen; done nur, wenn die Adresse inzwischen dieselbe ist */
function get(n,done){ var at=location.hash; open=false; hush(); shown="?"; root.innerHTML='<p class="dl-mut" role="status">Das Thema wird geladen …</p>';
  fetch("dialogthemen/"+n+".json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(x){ if(location.hash===at) done(x); },function(){ if(location.hash===at) fail(); }); }
function fail(){ root.innerHTML='<div class="dl-c"><p>Die Dialoge konnten nicht geladen werden. Prüfe deine Internetverbindung.</p><div class="dl-row"><button type="button" class="dl-b dl-go" data-a="again">Nochmal versuchen</button></div></div>'; }
function boot(){ root.innerHTML='<p class="dl-mut" role="status">Die Dialoge werden geladen …</p>';
  fetch("dialoge.json").then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }).then(function(d){ DATA=d.list; shown="?"; sync(); }).catch(fail); }
window.addEventListener("hashchange",sync);
boot();
})();
