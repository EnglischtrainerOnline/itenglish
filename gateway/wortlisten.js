/* Wortlisten (2.1.2027): die 100, 250, 500, 1000 häufigsten Wörter für IT, Business und Alltag, nach Wortart, dazu je Lernfeld (LF1 bis LF12b) und Modul (LF-F, ITSM, BM, ZQ) und sechs Extra-Listen.
   Baut sich in #xWortlisten auf. Daten: wortlisten.json, gebaut von tools/build_wortlisten.py aus tools/wortlisten/*.txt (Wörter dort ändern, nicht im JSON).
   Adresse: #wortlisten?b=lernfeld&lf=LF3&w=alle|nomen|verben|adjektive|abk&n=50|100|250   oder   #wortlisten?b=it|business|allgemein|extra & w=nomen|verben|adjektive|adverbien|alle (bei extra: abk|ff|uv|zb|nv|kern) & n=100|250|500|1000
   Punkte: wlProg1 (Rangliste "wl"), Quiz im Fenster (quizbox.js). Kennung einer Frage: wl|Richtung|Wortart|Wort|Deutsch. Steht ein Wort in zwei Bereichen mit derselben Bedeutung, zählt es einmal.
   Einstellungen: wlSet1. Beispielsätze: ex/xx.json wie im Lesetrainer. Alle Klassen beginnen mit "wl-". */
(function(){
"use strict";
var root=document.getElementById("xWortlisten"); if(!root||root.dataset.on) return; root.dataset.on="1";
var KS="wlSet1", D=null, own=function(o,k){ return Object.prototype.hasOwnProperty.call(o,k); };
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function $(i){ return document.getElementById(i); }
var GR=[["Lernfelder",/^LF\d/],["Basismodule",/^LF-F/],["IT-Systemmanagement",/^ITSM/],["Büromanagement",/^BM/],["Zusatzqualifikationen",/^ZQ/]];
var B=[["it","IT","i"],["business","Business","b"],["allgemein","Allgemein","g"],["lernfeld","Lernfelder & Module","f"],["extra","Extra-Listen","x"]],
    W=[["nomen","Nomen","N"],["verben","Verben","V"],["adjektive","Adjektive","A"],["adverbien","Adverbien","D"],["alle","Alle Wortarten","X"]],
    LW=[["alle","Alle Wortarten","X"],["nomen","Nomen","N"],["verben","Verben","V"],["adjektive","Adjektive","A"],["abk","Abkürzungen","K"]],
    N=[100,250,500,1000], LN=[50,100,250], ART={N:"Nomen",V:"Verb",A:"Adjektiv",D:"Adverb"},
    X={abk:["Abkürzungen","IT- und Büro-Abkürzungen mit englischer Langform und deutscher Erklärung."],
       ff:["Falsche Freunde","Englische Wörter, die wie ein deutsches Wort aussehen, aber etwas anderes bedeuten."],
       kern:["Kernwortschatz","Diese Wörter stehen in allen drei Bereichen: IT, Business und Allgemein. Wer hier anfängt, hat überall etwas davon."],
       nv:["Nomen und Verb","Ein Wort, zwei Wortarten: the update und to update. Sortiert nach Häufigkeit in IT-Texten."],
       uv:["Unregelmäßige Verben","Infinitive, Past Simple und Past Participle in der amerikanischen Form."],
       zb:["Zwei Bedeutungen","Im Alltag bedeutet das Wort etwas anderes als in der IT."]}, XK=["abk","ff","kern","nv","uv","zb"];
var S={b:"it",w:"nomen",n:100,x:"kern",f:"LF1",v:"alle",m:50,d:"ed",c:"",o:0};
try{ var o0=JSON.parse(localStorage.getItem(KS)||"{}"); if(o0&&typeof o0==="object") Object.keys(S).forEach(function(k){ if(typeof o0[k]===typeof S[k]) S[k]=o0[k]; }); }catch(e){}
function inl(l,k){ return l.some(function(q){ return q[0]===k; }); }
function fix(){ if(!inl(B,S.b)) S.b="it"; if(!inl(W,S.w)) S.w="nomen"; if(N.indexOf(S.n)<0) S.n=100; if(XK.indexOf(S.x)<0) S.x="kern"; if(!inl(LW,S.v)) S.v="alle"; if(LN.indexOf(S.m)<0) S.m=50; if(D){ var k0=String(S.f).toLowerCase(); S.f=Object.keys(D.f).filter(function(k){ return k.toLowerCase()===k0; })[0]||"LF1"; } if(S.d!=="de") S.d="ed"; if(S.c!=="de"&&S.c!=="en") S.c=""; }
function fromHash(){ var h=location.hash.slice(1).split("?"); if(h[0]!=="wortlisten"||!h[1]) return false; var p=new URLSearchParams(h[1]),b=p.get("b"),w=p.get("w"); if(b) S.b=b; if(w){ if(S.b==="extra") S.x=w; else if(S.b==="lernfeld") S.v=w; else S.w=w; } if(p.get("lf")) S.f=p.get("lf"); if(p.get("n")){ if(S.b==="lernfeld") S.m=+p.get("n"); else S.n=+p.get("n"); } return true; }
fromHash(); fix();
function save(){ try{ localStorage.setItem(KS,JSON.stringify(S)); }catch(e){} }
var q="", lim=250, st=document.createElement("style"); st.textContent=
".wl{color:var(--text)}.wl *{box-sizing:border-box}.wl [hidden]{display:none!important}.wl h2{margin:0;font-size:clamp(21px,2.6vw,27px);line-height:1.25}"+
".wl-pick{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}"+
".wl-r{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.wl-r>b{flex:0 0 86px;font-size:14px;font-weight:500;color:var(--muted)}"+
".wl button,.wl input{font:inherit;color:inherit}.wl-o,.wl-b{min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:999px;background:var(--bg);font-size:15.5px!important;cursor:pointer}"+
".wl select{min-height:44px;flex:1 1 260px;max-width:620px;min-width:0;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:var(--bg);color:inherit;font:inherit;font-size:16px}"+
".wl-o[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)!important;font-weight:700!important}.wl-o:hover,.wl-b:hover{border-color:var(--accent)}.wl-b[aria-pressed=true]{border-color:var(--accent);color:var(--accent)!important}.wl-o:disabled{opacity:.38;cursor:default}"+
".wl-hd{display:grid;gap:8px;margin:22px 0 14px}.wl-hd p{margin:0;color:var(--muted);font-size:15.5px;max-width:78ch}"+
".wl-hd p a{color:var(--accent);white-space:nowrap}.wl-bar{height:8px;border-radius:9px;background:var(--surface);border:1px solid var(--line);overflow:hidden;max-width:560px}.wl-bar i{display:block;height:100%;background:var(--accent)}"+
".wl-quiz{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin-bottom:14px}.wl-quiz .qb-bar{margin:0}"+
".wl-quiz .qb-bar .btn{min-height:46px;padding:8px 20px;border-radius:999px;background:var(--accent);border-color:var(--accent);color:var(--accent-ink)!important;font-weight:700}#wlD .wl-o[aria-pressed=true]{background:var(--bg);color:var(--accent)!important}"+
".wl-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}.wl-tools input{flex:1 1 220px;min-width:0;min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:999px;background:var(--surface);font-size:16px!important}"+
".wl-msg{min-height:24px;margin:0 0 6px;font-size:14.5px;color:var(--muted)}"+
".wl-list{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px}"+
".wl-i{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:6px 8px 6px 12px;min-width:0}.wl-i.ok{border-color:var(--accent)}"+
".wl-l{display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:4px 8px;align-items:center}.wl-no{font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}.ok .wl-no{color:var(--accent)}"+
".wl-t{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:2px 14px;align-items:baseline;min-width:0}.wl-t>*{overflow-wrap:anywhere;min-width:0}.wl-t b{font-size:17.5px;font-weight:600}.wl-t span{font-size:16px}.wl-t small{display:block;font-size:13px;color:var(--muted);font-weight:400}.wl-wide .wl-t{grid-template-columns:minmax(0,1fr)}"+
".wl-cov{border:1px dashed var(--accent)!important;border-radius:8px;background:none;min-height:32px;padding:2px 10px;text-align:left;color:var(--muted)!important;font-size:14px!important;cursor:pointer;justify-self:start}"+
".wl-ac{display:flex;gap:2px}.wl-ac button{width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--accent)!important;display:grid;place-items:center;cursor:pointer}.wl-ac button:hover{background:var(--bg)}.wl-ac svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}"+
".wl-ex{padding:6px 6px 8px 48px;font-size:15.5px;line-height:1.5}.wl-ex p{margin:0 0 4px}.wl-ex small{color:var(--muted)}.wl-ex a{color:var(--accent)}"+
".wl-dice{display:flex;align-items:center;gap:12px;margin-top:12px;min-height:44px}.wl-dice p{margin:0;font-size:16px;min-width:0;overflow-wrap:anywhere}.wl-dice .wl-b{flex:none;display:inline-flex;align-items:center;gap:8px}.wl-dice svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}"+
".wl-more{display:block;margin:16px auto 0}.wl-info{margin-top:22px;border-top:1px solid var(--line);padding-top:12px}.wl-info summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600}.wl-info p{max-width:78ch;margin:0 0 10px;font-size:15.5px;line-height:1.55;color:var(--muted)}.wl :focus-visible{outline:2px solid var(--accent);outline-offset:2px}"+
"@media(max-width:900px){.wl-list{grid-template-columns:minmax(0,1fr)}}@media(max-width:560px){.wl-pick{padding:12px}.wl-r>b{flex-basis:100%}.wl-o,.wl-b{padding:8px 13px}.wl-l{grid-template-columns:32px minmax(0,1fr) auto}.wl-t{grid-template-columns:minmax(0,1fr)}.wl-ex{padding-left:6px}}";
document.head.appendChild(st);
var I={say:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>',ex:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  dice:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="3" stroke-linecap="round"/></svg>'};
var canSay="speechSynthesis" in window&&typeof window.SpeechSynthesisUtterance==="function";
function btn(a,v,t,on,off){ return '<button type="button" class="wl-o" data-'+a+'="'+v+'" aria-pressed="'+!!on+'"'+(off?" disabled":"")+'>'+esc(t)+"</button>"; }
root.className="wl"; root.innerHTML='<p class="wl-msg" role="status">Die Wortlisten werden geladen …</p>';

/* ---------- Einträge: {w englisch, d deutsch, p Wortart, s Zusatz klein, k Kennung, say gesprochener Text} ---------- */
function ix(){ return B.filter(function(b){ return b[0]===S.b; })[0][2]; }
function wa(){ return W.filter(function(w){ return w[0]===S.w; })[0]; }
var memo={};
function abkE(a,e){ e.w=e.say=a[0]; e.s=a[1]; e.d=a[2]; e.p="abk"; }
/* Liste eines Lernfelds: Wortart oder alle zusammen (X: Verweise wie N12) */
function lfList(){ var F=D.f[S.f],t=LW.filter(function(w){ return w[0]===S.v; })[0][2]; return t==="X"?F.X.split(" ").map(function(r){ return [r.charAt(0),F[r.charAt(0)][+r.slice(1)]]; }):F[t].map(function(l){ return [t,l]; }); }
function was(){ return /^LF\d/.test(S.f)?"Lernfeld":"Modul"; }
function lf(){ return S.b==="lernfeld"; }
function sizes(){ var m=max(),l=(lf()?LN:N).filter(function(n){ return n<m; }); return l.concat(m); }
function size(){ return Math.min(lf()?S.m:S.n,max()); }
function full(){ var k=lf()?"f"+S.f+S.v:S.b==="extra"?"x"+S.x:ix()+wa()[2]; if(memo[k]) return memo[k];
  if(lf()) return memo[k]=lfList().map(function(q,i){ var a=q[1].split("|"),e={i:i+1,w:a[0],d:a[1],p:q[0],say:a[0]}; if(q[0]==="K") abkE(a,e); else if(S.v==="alle") e.s=ART[q[0]]; e.k="|"+e.p+"|"+e.w.toLowerCase()+"|"+e.d.toLowerCase(); return e; });
  return memo[k]=(S.b==="extra"?D.x[S.x]:D.l[k]).map(function(l,i){ var a=l.split("|"),e={i:i+1,w:a[0],d:a[1],p:S.b==="extra"?S.x:wa()[2],say:a[0]};
    if(S.b!=="extra"){ if(e.p==="X"){ e.p=a[2]; e.s=ART[a[2]]; } }
    else if(S.x==="kern"){ e.p=a[2]||"kern"; e.s=ART[a[2]]||"Nomen und Verb"; }   /* gleiche Kennung wie in der IT-Liste: zählt nur einmal */
    else if(S.x==="abk"){ e.s=a[1]; e.d=a[2]; }
    else if(S.x==="ff"){ var m=a[1].match(/^(.*) \((.*)\)$/); if(m){ e.d=m[1]; e.ds=m[2].replace(/^(.*); nicht: /,function(x,u){ e.d+=" ("+u+")"; return "nicht: "; }); } }
    else if(S.x==="uv") e.say=a[0].replace(/ – /g,", ").replace(/\//g," or ");
    else if(S.x==="nv"){ e.d="Nomen: "+a[1]; e.ds="Verb: "+a[2]; }
    else if(S.x==="zb"){ e.s=a[0].replace(/^.*\((.*)\)$/,"$1"); e.w=e.say=a[0].replace(/ \(.*$/,""); e.d="in der IT: "+a[2]; e.ds="im Alltag: "+a[1]; e.a=a[2]; e.b=a[1]; }
    e.k="|"+e.p+"|"+e.w.toLowerCase()+"|"+e.d.toLowerCase(); return e; }); }
function max(){ return full().length; }
function part(){ return S.b==="extra"?full():full().slice(0,size()); }
function name(){ return S.b==="extra"?X[S.x][0]:lf()?S.f+": "+size()+" wichtige "+(S.v==="alle"?"Wörter":LW.filter(function(w){ return w[0]===S.v; })[0][1]):"Die "+size().toLocaleString("de-DE")+" häufigsten "+({i:"IT-",b:"Business-",g:"allgemeinen "}[ix()])+(S.w==="alle"?(S.b==="allgemein"?"Wörter":"Wörter"):wa()[1]); }

/* ---------- Quizfragen ---------- */
function parts(d){ return d.replace(/\([^)]*\)/g,"").toLowerCase().split(/[,;]/).map(function(x){ return x.trim(); }).filter(Boolean); }
function clash(a,b){ return a.some(function(x){ return b.indexOf(x)>=0; }); }
/* feste Auswahl falscher Antworten: dieselbe Wortart, möglichst ähnliche Häufigkeit; nie eine, die auch stimmt */
function wrong(l,i,f,n){ var out=[],e=l[i],mine=e._p||(e._p=parts(e.d)),used=[f(e)];
  for(var s=1;s<l.length&&out.length<n;s++){ var c=l[(i+s*7+((i*13)%5))%l.length]; if(c===e||c.p!==e.p||c.w===e.w||used.indexOf(f(c))>=0||clash(mine,c._p||(c._p=parts(c.d)))) continue; if(out.some(function(y){ return clash(y._p,c._p); })) continue; used.push(f(c)); out.push(c); }
  return out.map(f); }
var UVX={get:[1],show:[1],forget:[1],shrink:[5],sink:[5],wake:[0],cost:[0],hang:[0],lie:[0]};
function uvWrong(w){ var a=w.split(" – "),b=a[0],p=a[1],r=a[2],ed=/e$/.test(b)?b+"d":/^(.*[^aeiou])?[^aeiou][aeiou][bdgmnpt]$/.test(b)&&!/begin/.test(b)?b+b.slice(-1)+"ed":/[^aeiou]y$/.test(b)?b.slice(0,-1)+"ied":b+"ed";
  return [[ed,ed],[p,p],[r,p],[p,ed],[ed,r],[r,r]].map(function(x,i){ return (UVX[b]||[]).indexOf(i)>=0?null:b+" – "+x[0]+" – "+x[1]; }).filter(function(x,i,l){ return x&&x!==w&&l.indexOf(x)===i; }).slice(0,3); }
function ask(t,w,s){ return '<span lang="de">'+t+'</span><br><b lang="en">'+esc(w)+"</b>"+(s?' <small>('+esc(s)+")</small>":""); }
/* Abkürzungen in einer Lernfeld-Liste: falsche Antworten aus der ganzen Abkürzungsliste */
var AP=null; function abkPool(){ return AP||(AP=D.x.abk.map(function(l){ var e={}; abkE(l.split("|"),e); return e; })); }
/* gemischte Lernfeld-Liste: falsche Antworten aus der ganzen Liste derselben Wortart */
var PP={}; function posPool(p){ var k=S.f+p; return PP[k]||(PP[k]=D.f[S.f][p].map(function(l){ var a=l.split("|"); return {w:a[0],d:a[1],p:p}; })); }
function questions(){ var l=part(), all=lf()||l.length<12?full():l, out=[];
  l.forEach(function(e,i){ var o,r,qq,de=true,dir=S.d,x=S.b==="extra"?S.x:e.p==="abk"?"abk":"",pool=all,at=i; if(x==="abk"&&lf()){ pool=abkPool(); at=pool.map(function(c){ return c.w; }).indexOf(e.w); } else if(lf()){ pool=posPool(e.p); at=pool.map(function(c){ return c.w; }).indexOf(e.w); }
    if(x==="uv"){ dir="ed"; r=e.w; o=uvWrong(e.w); qq='<span lang="de">Welche Formen sind richtig? ('+esc(e.d)+')</span><br><b lang="en">to '+esc(e.w.split(" – ")[0])+"</b>"; }
    else if(x==="abk"){ r=S.d==="de"?e.w:e.s; o=wrong(pool,at,function(c){ return S.d==="de"?c.w:c.s; },3); qq=S.d==="de"?'<span lang="de">Welche Abkürzung passt?</span><br><b lang="de">'+esc(e.d)+"</b>":ask("Wofür steht die Abkürzung?",e.w); }
    else if(x==="ff"){ dir="ed"; var no=String(e.ds).replace(/^nicht: /,"").replace(/ = .*$/,""); r=e.d; o=[no].concat(wrong(all,i,function(c){ return c.d; },2)); qq=ask("Was bedeutet das wirklich?",e.w); }
    else if(x==="zb"){ dir="ed"; r=e.a; o=[e.b].concat(wrong(all,i,function(c){ return c.a; },2)); qq=ask("Was bedeutet das in der IT?",e.w,e.s); }
    else if(x==="nv"){ dir="ed"; var f=function(c){ return c.d+" · "+c.ds; }; r=f(e); o=wrong(all,i,f,3); qq=ask("Was bedeutet das als Nomen und als Verb?",e.w); }
    else if(S.d==="de"){ r=e.w; o=wrong(pool,at,function(c){ return c.w; },3); qq='<span lang="de">Wie heißt das auf Englisch?'+(ART[e.p]?" ("+ART[e.p]+")":"")+'</span><br><b lang="de">'+esc(e.d)+"</b>"; }
    else { r=e.d; o=wrong(pool,at,function(c){ return c.d; },3); qq=ask("Was bedeutet das auf Deutsch?",e.w,ART[e.p]); }
    if(!r||o.length<3) return; out.push({h:1,k:"wl|"+dir+e.k,q:qq,o:[r].concat(o).map(esc),a:0,de:de,e:esc(e.w+(x==="abk"?" = "+e.s:"")+" = "+e.d+(e.ds?" · "+e.ds:""))}); });
  return out; }
var QL=null; function ql(){ var k=[S.b,S.b==="extra"?S.x:lf()?S.f+S.v+S.m:S.w,S.n,S.d].join(); if(!QL||QL.k!==k) QL={k:k,l:questions()}; return QL.l; }
function done(e){ var d=window.GWDone; return !!d&&(d.has(d.id("wl|ed"+e.k,""))||d.has(d.id("wl|de"+e.k,""))); }

/* ---------- Anzeige ---------- */
function build(){
  root.innerHTML='<div class="wl-pick"><div class="wl-r" role="group" aria-label="Bereich" id="wlB"></div><div class="wl-r" id="wlF"><b>Auswahl</b><select id="wlFs" aria-label="Lernfeld oder Modul wählen"></select></div><div class="wl-r" role="group" aria-label="Wortart" id="wlW"></div><div class="wl-r" role="group" aria-label="Umfang" id="wlN"></div></div>'+
    '<div class="wl-hd"><h2 id="wlT" tabindex="-1"></h2><p id="wlC"></p><div class="wl-bar" id="wlP" role="img"><i></i></div></div>'+
    '<div class="wl-quiz"><div id="wlQ"></div><div class="wl-r" role="group" aria-label="Richtung im Quiz" id="wlD"></div></div>'+
    '<div class="wl-tools"><input type="search" id="wlS" placeholder="Wort suchen, Englisch oder Deutsch" aria-label="In dieser Liste suchen" autocomplete="off" spellcheck="false"><button type="button" class="wl-b" data-c="de">Deutsch verdecken</button><button type="button" class="wl-b" data-c="en">Englisch verdecken</button><button type="button" class="wl-b" data-open="1">Nur offene</button></div>'+
    '<div class="wl-tools" style="margin:0 0 4px"><b style="font-weight:600">Liste speichern:</b><button type="button" class="wl-b" data-sv="docx">Word</button><button type="button" class="wl-b" data-sv="pdf">PDF</button><button type="button" class="wl-b" data-sv="csv">Excel (CSV)</button><button type="button" class="wl-b" data-sv="copy">Für Quizlet kopieren</button><button type="button" class="wl-b" data-sv="link">Link kopieren</button></div><p class="wl-msg" id="wlMsg" role="status"></p>'+
    '<ol class="wl-list" id="wlL"></ol><button type="button" class="wl-b wl-more" id="wlM"></button>'+
    '<div class="wl-dice"><button type="button" class="wl-b" data-dice="1">'+I.dice+'Zufallswort</button><p id="wlZ" aria-live="polite"></p></div>'+
    '<details class="wl-info"><summary>Woher kommen diese Listen?</summary><p><b>IT und Business:</b> gezählt in den englischen Texten dieses Gateways (rund '+num(D.n.it)+" Wörter zu IT-Themen und "+num(D.n.bu)+' Wörter zu Büro und Wirtschaft). Aufgenommen sind Wörter, die dort im Vergleich zum allgemeinen Englisch oft genug vorkommen. Andere Textsammlungen würden eine etwas andere Reihenfolge ergeben.</p><p><b>Lernfelder und Module:</b> gezählt in den Fragen und Erklärungen zu diesem Lernfeld oder Modul. Die Texte zu den Modulen sind kürzer, deshalb auch die Listen. Weit oben stehen Wörter, die dort oft vorkommen und deutlich häufiger sind als in den anderen. Wörter wie data oder system, die überall vorkommen, findest du unter IT.</p><p><b>Allgemein:</b> Häufigkeiten aus der freien Sammlung wordfreq (Robyn Speer, CC BY-SA 4.0), nach Wortarten aufgeteilt mit dem Brown-Korpus. Unpassende Wörter sind ausgelassen.</p><p>Die Übersetzung nennt die üblichste Bedeutung im gewählten Bereich: table ist in der IT eine Tabelle, im Alltag ein Tisch. Manche Beispielsätze stammen von Tatoeba.org (CC BY 2.0 FR).</p></details>';
  draw(); rnd(); }
function num(n){ return (Math.round(n/10000)*10000).toLocaleString("de-DE"); }
function draw(){ var ex=S.b==="extra"; fix(); lim=250;
  $("wlB").innerHTML="<b>Bereich</b>"+B.map(function(b){ return btn("b",b[0],b[1],S.b===b[0]); }).join("");
  $("wlW").innerHTML="<b>"+(ex?"Liste":"Wortart")+"</b>"+(ex?XK.map(function(k){ return btn("x",k,X[k][0],S.x===k); }):lf()?LW.map(function(w){ return btn("v",w[0],w[1],S.v===w[0]); }):W.map(function(w){ return btn("w",w[0],w[1],S.w===w[0]); })).join("");
  $("wlF").hidden=!lf(); if(lf()) $("wlFs").innerHTML=GR.map(function(g){ return '<optgroup label="'+g[0]+'">'+Object.keys(D.f).filter(function(k){ return g[1].test(k); }).map(function(k){ return '<option value="'+k+'"'+(k===S.f?" selected":"")+">"+k+" · "+esc(D.f[k].n)+"</option>"; }).join("")+"</optgroup>"; }).join("");
  $("wlN").hidden=ex; if(!ex){ var z=size(); $("wlN").innerHTML="<b>Umfang</b>"+sizes().map(function(n){ return btn("n",n,n.toLocaleString("de-DE"),z===n); }).join(""); }
  $("wlD").hidden=ex&&S.x!=="kern"&&S.x!=="abk"; $("wlD").innerHTML=btn("d","ed","Englisch → Deutsch",S.d==="ed")+btn("d","de","Deutsch → Englisch",S.d==="de");
  $("wlT").textContent=name(); var c=ex||lf()?null:D.c[ix()+wa()[2]], v=c&&c[N.indexOf(size())];
  $("wlC").textContent=ex?X[S.x][1]:lf()?D.f[S.f].n+". Oben stehen die Wörter, die in diesem "+was()+" besonders oft vorkommen und typisch dafür sind.":v?"Mit diesen "+size().toLocaleString("de-DE")+" Wörtern kennst du etwa "+v+" % aller "+(S.w==="alle"?"Nomen, Verben, Adjektive und Adverbien":wa()[1])+" in den "+(S.b==="it"?"IT":"Business")+"-Texten des Gateways.":"Das häufigste Wort steht oben.";
  if(lf()) $("wlC").insertAdjacentHTML("beforeend",' <a href="#'+S.f.toLowerCase()+'">Themen in '+S.f+" ansehen →</a>");
  bar=window.GWBox?window.GWBox.bar($("wlQ"),"Quiz mit Punkten starten",function(){ return {title:name(),kick:"Wortlisten",list:ql(),id:"wl-"+(ex?S.x:lf()?S.f+"-"+S.v+"-"+size():S.b+"-"+S.w+"-"+size()),pk:"wlProg1",done:prog}; },"Wörter"):null;
  list(); save(); }
var bar=null;
function prog(){ var l=ql(),c=window.GWBox?window.GWBox.count(l):{n:1,done:0},p=$("wlP"); p.firstChild.style.width=(c.n?100*c.done/c.n:0)+"%"; p.setAttribute("aria-label",c.done+" von "+c.n+" gelöst"); rows(); }
function shown(){ var t=q.toLowerCase().trim(); return part().filter(function(e){ return (!S.o||!done(e))&&(!t||(e.w+" "+e.d+" "+(e.s||"")+" "+(e.ds||"")).toLowerCase().indexOf(t)>=0); }); }
function list(){ [].forEach.call(root.querySelectorAll("[data-c]"),function(b){ b.setAttribute("aria-pressed",String(S.c===b.dataset.c)); }); root.querySelector("[data-open]").setAttribute("aria-pressed",String(!!S.o)); prog(); }
function rows(){ var l=shown(),L=$("wlL"); L.classList.toggle("wl-wide",S.b==="extra"&&(S.x==="nv"||S.x==="zb"||S.x==="ff"||S.x==="uv"));
  L.innerHTML=l.slice(0,lim).map(function(e){ var en='<b lang="en">'+esc(e.w)+(e.s?"<small>"+esc(e.s)+"</small>":"")+"</b>",de='<span lang="de">'+esc(e.d)+(e.ds?"<small>"+esc(e.ds)+"</small>":"")+"</span>",cov='<button type="button" class="wl-cov">zeigen</button>',ok=done(e);
    return '<li class="wl-i'+(ok?" ok":"")+'" data-i="'+(e.i-1)+'"><div class="wl-l"><span class="wl-no">'+(ok?'✓<span style="position:absolute;clip-path:inset(50%)"> gelöst,</span> ':"")+e.i+'</span><div class="wl-t">'+(S.c==="en"?cov:en)+(S.c==="de"?cov:de)+'</div><div class="wl-ac">'+(canSay?'<button type="button" data-say="1" aria-label="'+esc(e.w)+' anhören" title="Anhören">'+I.say+"</button>":"")+((S.b==="extra"&&S.x!=="kern")||e.p==="abk"?"":'<button type="button" data-ex="1" aria-expanded="false" aria-label="Beispielsatz zu '+esc(e.w)+'" title="Beispielsatz">'+I.ex+"</button>")+"</div></div></li>"; }).join("")||'<li class="wl-i">'+(q?"Kein Treffer in dieser Liste.":"Alles gelöst! Wähle den nächsten Umfang oder einen anderen Bereich.")+"</li>";
  var m=$("wlM"); m.hidden=l.length<=lim; m.textContent="Weitere Wörter zeigen ("+(l.length-lim)+")"; }
function rnd(){ var l=part(),e=l[Math.floor(Math.random()*l.length)]; $("wlZ").innerHTML='<b lang="en">'+esc(e.w)+"</b>"+(e.s?" ("+esc(e.s)+")":"")+" = "+esc(e.d)+(e.ds?" · "+esc(e.ds):""); }

/* ---------- Beispielsätze (Daten des Lesetrainers) ---------- */
function bucket(w){ var h=0; for(var i=0;i<w.length;i++) h=(Math.imul(h,31)+w.charCodeAt(i))>>>0; return ("0"+((h^(h>>>8)^(h>>>16))&255).toString(16)).slice(-2); }
function fold(s){ return s.toLowerCase().replace(/ä/g,"a").replace(/ö/g,"o").replace(/ü/g,"u"); }
function stem(d){ d=fold(d).replace(/^(sich|etw\.|zu) /,"").split(" ")[0]; var x=d.replace(/(ieren|en|ern|eln|n|e|er|es)$/,""); return x.length>2?x:d.length>2?d:""; }
var XB={};
function example(e){ var w=e.w.toLowerCase(),b=bucket(w.split(" ")[0]); if(!XB[b]) XB[b]=fetch("ex/"+b+".json").then(function(r){ if(!r.ok) throw 0; return r.json(); }).catch(function(x){ delete XB[b]; throw x; });
  return XB[b].then(function(o){ var l=own(o,w)?o[w]:[],s=e.d.replace(/\([^)]*\)/g,"").split(/[,;]/).map(function(x){ return stem(x.trim()); }).filter(Boolean); return l.filter(function(x){ var t=" "+fold(x[1]); return s.some(function(y){ return t.indexOf((y.length<5?" ":"")+y)>=0; }); })[0]||null; }); }
function duck(e){ return "https://duck.ai/?q="+encodeURIComponent("Erkläre das englische Wort \""+e.w+"\""+(ART[e.p]?" ("+ART[e.p]+")":"")+" in der Bedeutung \""+e.d+"\""+(lf()?" im "+was()+" „"+D.f[S.f].n+"“ der IT-Ausbildung":S.b==="it"?" im IT-Kontext":S.b==="business"?" im Business-Kontext":"")+" kurz auf dem Sprachniveau A2–B1, zuerst auf Englisch, dann auf Deutsch. Nenne drei typische Kollokationen und zwei Beispielsätze mit Übersetzung."); }

/* ---------- Speichern ---------- */
function msg(t){ $("wlMsg").textContent=t; }
function clip(t){ var a=document.createElement("textarea"),f=document.activeElement,ok=false; a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try{ ok=document.execCommand("copy"); }catch(e){} a.remove(); if(f&&f.focus) f.focus({preventScroll:true}); if(ok||!navigator.clipboard) return Promise.resolve(ok); return navigator.clipboard.writeText(t).then(function(){ return true; },function(){ return false; }); }
function enT(e){ return e.w+(e.s?" ("+e.s+")":""); } function deT(e){ return e.d+(e.ds?" · "+e.ds:""); }
function link(){ return location.href.split("#")[0]+"#wortlisten?b="+S.b+(lf()?"&lf="+S.f+"&w="+S.v+"&n="+size():"&w="+(S.b==="extra"?S.x:S.w+"&n="+size())); }
function act(){ try{ if(window.GWAkt) window.GWAkt.add("wl-"+window.GWAkt.day(),20,"Wortliste gespeichert"); }catch(e){} }   /* einmal am Tag */
function sv(k){ var l=part(),t=name(),fn="Wortliste-"+(S.b==="extra"?S.x:lf()?S.f+"-"+S.v+"-"+size():S.b+"-"+S.w+"-"+size());
  if(k==="link") return void clip(link()).then(function(ok){ msg(ok?"Link kopiert. Er öffnet genau diese Liste.":link()); });
  act(); if(k==="copy") return void clip(l.map(function(e){ return enT(e)+"\t"+deT(e); }).join("\n")).then(function(ok){ msg(ok?"Kopiert. Füge die Liste bei Quizlet unter „Importieren“ ein.":"Kopieren ist hier nicht möglich. Nutze Excel (CSV)."); });
  if(k==="csv"){ var c="\uFEFF"+[["Nr.","Englisch","Deutsch"]].concat(l.map(function(e){ return [e.i,enT(e),deT(e)]; })).map(function(r){ return r.map(function(x){ return '"'+String(x).replace(/"/g,'""')+'"'; }).join(";"); }).join("\r\n"),a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([c],{type:"text/csv"})); a.download=fn+".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },1500); return msg("Gespeichert: "+fn+".csv"); }
  msg("Die Datei wird erstellt …"); var bl=[{k:"h1",r:[t]},{k:"p",r:[l.length+" Einträge, Englisch = Deutsch"]}].concat(l.map(function(e){ return {k:"small",r:[e.i+". ",{t:enT(e),b:1}," = "+deT(e)]}; }),[{k:"foot",r:["IT English Learning Gateway, www.englischtraineronline.com, CC BY-NC 4.0"+(S.b==="allgemein"?". Häufigkeiten: wordfreq (CC BY-SA 4.0)":"")]}]);
  (window.GWWorksheet?Promise.resolve():window.GWLazy.need("arbeitsblatt")).then(function(){ window.GWWorksheet.save(k,fn,bl,function(x){ msg(x); }); }).catch(function(){ msg("Die Datei konnte nicht erstellt werden. Prüfe deine Internetverbindung."); }); }

/* ---------- Bedienung ---------- */
function again(sel){ var b=root.querySelector(sel); if(b) b.focus({preventScroll:true}); }
root.addEventListener("click",function(ev){ var b=ev.target.closest("button"); if(!b||!D) return; var d=b.dataset;
  if(d.b){ S.b=d.b; draw(); rnd(); return again('[data-b="'+d.b+'"]'); } if(d.w){ S.w=d.w; draw(); rnd(); return again('[data-w="'+d.w+'"]'); } if(d.v){ S.v=d.v; draw(); rnd(); return again('[data-v="'+d.v+'"]'); } if(d.x){ S.x=d.x; draw(); rnd(); return again('[data-x="'+d.x+'"]'); }
  if(d.n){ var z=+d.n, l=lf()?LN:N; if(l.indexOf(z)<0) z=l[l.length-1]; if(lf()) S.m=z; else S.n=z; draw(); return again('[data-n="'+d.n+'"]'); } if(d.d){ S.d=d.d; draw(); return again('[data-d="'+d.d+'"]'); }
  if(d.c){ S.c=S.c===d.c?"":d.c; save(); return list(); } if(d.open){ S.o=S.o?0:1; save(); return list(); } if(d.dice) return rnd(); if(d.sv) return sv(d.sv);
  if(b.id==="wlM"){ var k=lim; lim+=500; rows(); var nx=$("wlL").children[k]; if(nx){ nx.tabIndex=-1; nx.focus({preventScroll:true}); } return; }
  var li=b.closest("[data-i]"); if(!li) return; var e=full()[+li.dataset.i];
  if(b.classList.contains("wl-cov")){ var en=S.c==="en",n=document.createElement(en?"b":"span"); n.lang=en?"en":"de"; n.tabIndex=-1; n.innerHTML=en?esc(e.w)+(e.s?"<small>"+esc(e.s)+"</small>":""):esc(e.d)+(e.ds?"<small>"+esc(e.ds)+"</small>":""); b.replaceWith(n); n.focus({preventScroll:true}); return; }
  if(d.say){ var Y=window.speechSynthesis,u=new SpeechSynthesisUtterance(e.say),v=Y.getVoices().filter(function(x){ return /^en[-_]US/i.test(x.lang); }); u.lang="en-US"; u.rate=.9; if(v.length) u.voice=v.filter(function(x){ return /natural|google/i.test(x.name); })[0]||v[0]; Y.cancel(); Y.speak(u); return; }
  if(d.ex){ var old=li.querySelector(".wl-ex"); if(old){ old.remove(); b.setAttribute("aria-expanded","false"); return; } b.setAttribute("aria-expanded","true"); var x=document.createElement("div"); x.className="wl-ex"; x.innerHTML="<p>…</p>"; li.appendChild(x);
    var foot='<p><a href="'+esc(duck(e))+'" target="_blank" rel="noopener">Mehr Infos bei Duck.ai ↗</a></p>';
    example(e).then(function(r){ x.innerHTML=(r?'<p lang="en"><b>'+esc(r[0])+'</b></p><p lang="de"><i>'+esc(r[1])+"</i></p>"+(r[2]?"<p><small>Tatoeba.org "+esc(r[2])+", CC BY 2.0 FR</small></p>":""):"<p>Zu dieser Bedeutung gibt es noch keinen Beispielsatz.</p>")+foot; },function(){ x.innerHTML="<p>Der Beispielsatz konnte nicht geladen werden.</p>"+foot; }); } });
root.addEventListener("change",function(ev){ if(ev.target.id==="wlFs"){ S.f=ev.target.value; draw(); rnd(); } });
var t0=0; root.addEventListener("input",function(ev){ if(ev.target.id!=="wlS") return; clearTimeout(t0); t0=setTimeout(function(){ q=ev.target.value; lim=250; rows(); },140); });
window.addEventListener("hashchange",function(){ if(D&&fromHash()){ draw(); rnd(); } });
function load(){ fetch("wortlisten.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){ D=j; build(); }).catch(function(){ root.innerHTML='<p class="wl-msg" role="status">Die Wortlisten konnten nicht geladen werden. Prüfe die Verbindung.</p><button type="button" class="wl-b">Nochmal versuchen</button>'; root.querySelector("button").onclick=load; }); }
load();
})();
