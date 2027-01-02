/* RFC-Index (#rfc, Container #xRfc), 2.1.2027, Wunsch von Kip: das Verzeichnis https://www.rfc-editor.org/rfc-index/ verstehen, durchsuchen und mit Punkten abgefragt werden.
   Drei Ansichten: Themen & Quiz (#rfc) · Index durchsuchen (#rfc?suche, #rfc?suche=DNS) · Einträge lesen (#rfc?lesen); #rfc?t=5 öffnet Thema 5.
   Daten: rfc-themen.json + rfc-quiz.json (tools/build_rfc_fragen.py)    rfc-index.json (alle RFCs, tools/build_rfc.py, jede Woche neu durch .github/workflows/rfc.yml; erst geladen, wenn gebraucht)
   Punkte: Themenquiz = Quiz-Rubrik x (gleiche Fragen und Kennungen wie quiz/#x-t<nr>, zählt für Meilensteine). Index-Training = Fragen zu echten Einträgen; damit niemand mit 9.888 ähnlichen
   Fragen endlos Punkte sammelt, gibt es je Fragetyp nur 40 Kennungen (k = rfcidx-<Typ>-<Nummer mod 40>), zusammen höchstens 120 Fragen mit Punkten. Alle Klassen beginnen mit "rx-". */
(function(){
"use strict";
var K=window.GWKit; if(!K) return; var esc=K.esc, root, T, Q, IX=null, MAP={}, V="t", open=-1, st={q:"",s:"*",cur:true,n:25}, dk=null, FI=0, fl="de", F=[];
var css=document.createElement("style"); css.textContent=
 ".rx .rx-seg{margin:0 0 18px;flex-wrap:wrap}.rx .rx-seg button{min-height:42px;font-size:15px}"
+".rx-hd{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:26px 0 10px}.rx-hd h2{margin:0}"
+".rx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:10px}"
+".rx-c{display:flex;flex-direction:column;gap:5px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--text);font:400 14px/1.45 var(--body);text-align:left;cursor:pointer}.rx-c:hover,.rx-c[aria-expanded=true]{border-color:var(--accent)}.rx-c b{font:600 16.5px/1.3 var(--display)}.rx-c span{color:var(--muted)}.rx-c i{display:block;height:5px;margin-top:auto;border-radius:9px;background:var(--surface2);overflow:hidden}.rx-c i u{display:block;height:100%;background:var(--ok)}"
+".rx-d{grid-column:1/-1;padding:20px 22px;border:2px solid var(--accent);border-radius:14px;background:var(--surface);scroll-margin-top:120px}.rx-d h3{margin:0;font:600 23px/1.3 var(--display)}.rx-d h4{margin:22px 0 8px;font:600 13px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}.rx-d p{max-width:78ch}.rx-in{font-size:17px;line-height:1.6}.rx-de{color:var(--muted);font-size:15.5px;line-height:1.55}"
+".rx-x{float:right;width:42px;height:42px;margin:-6px -8px 4px 10px;border:1px solid var(--line);border-radius:50%;background:var(--surface2);color:var(--text);font-size:19px;cursor:pointer}"
+".rx-l{margin:0;padding:0;list-style:none}.rx-l li{display:grid;grid-template-columns:86px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}.rx-l li:first-child{border-top:0}.rx-n{font:600 15px var(--mono);color:var(--accent)}.rx-l b{display:block;font-weight:600;line-height:1.35}.rx-l small{display:block;font-size:14px;line-height:1.45;color:var(--muted)}.rx-l small[lang=en]{color:var(--text)}.rx-a{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}"
+".rx-s{display:inline-block;margin:3px 6px 0 0;padding:2px 9px;border:1px solid var(--line);border-radius:999px;font:500 12.5px/1.5 var(--body);color:var(--muted)}.rx-s.ok{border-color:var(--ok);color:var(--ok)}.rx-s.no{border-color:var(--bad,#FF8A80);color:var(--bad,#FF8A80)}.rx-r{padding:2px 8px;border:1px solid var(--line);border-radius:8px;background:var(--surface2);color:var(--accent);font:600 13px/1.5 var(--mono);cursor:pointer}.rx-r:hover{border-color:var(--accent)}"
+".rx-v{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:6px 18px;margin:0;padding:0;list-style:none}.rx-sp{margin:0;padding-left:22px;line-height:1.6}"
+".rx-f{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:12px 0}.rx-f select{min-height:40px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--text);font:400 15px var(--body)}.rx-f label{display:flex;gap:8px;align-items:center;font-size:15px}.rx-f input{width:19px;height:19px;accent-color:var(--accent)}"
+".rx-tr{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;justify-content:space-between;margin:14px 0;padding:14px 18px;border:1px solid var(--accent);border-radius:12px;background:var(--surface)}.rx-tr p{margin:0;max-width:64ch}"
+".rx-e{margin:0 0 12px;padding:16px 18px;border:1px solid var(--line);border-radius:12px;background:var(--bg);font:500 15px/1.75 var(--mono);overflow-wrap:anywhere}.rx-e mark{padding:1px 4px;border-radius:4px;background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--text)}.rx-e sup{color:var(--accent);font-weight:700}"
+".rx-t{width:100%;border-collapse:collapse}.rx-t td,.rx-t th{padding:10px 12px;border-top:1px solid var(--line);text-align:left;vertical-align:top;line-height:1.45}.rx-t th{font-weight:600}.rx-t .rx-z{text-align:right;font-family:var(--mono);white-space:nowrap}"
+".rx button:focus-visible,.rx select:focus-visible,.rx input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.rx .btn{min-height:38px;cursor:pointer}.rx .btn.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}"
+".rx .ftip .gw{white-space:normal;max-width:100%}"
+"@media(max-width:720px){.rx-l li{grid-template-columns:minmax(0,1fr)}.rx-a{justify-content:flex-start}.rx-d{padding:16px;scroll-margin-top:172px}.rx .rx-seg{display:flex}.rx .rx-seg button{flex:1 1 auto}.rx-t .rx-z{display:none}}";
document.head.appendChild(css);
var MO="Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split(" "), ME="January February March April May June July August September October November December".split(" ");
var ST={I:["Internet Standard","Höchste Stufe: ausgereift und bewährt","It is a mature standard at the highest level"],
 D:["Draft Standard","Frühere mittlere Stufe, wird seit 2011 nicht mehr neu vergeben","It is on an older middle level between Proposed and Internet Standard"],
 P:["Proposed Standard","Stabiler Standard; viele wichtige Protokolle haben diesen Status","It is a stable standard on the first level"],
 B:["Best Current Practice","Empfohlenes Verfahren, zum Beispiel für den Betrieb von Netzen","It describes a recommended way of doing something"],
 N:["Informational","Nur Information, kein Standard","It gives information but is not a standard"],
 E:["Experimental","Idee zum Ausprobieren, noch kein Standard","It describes an idea that people should test first"],
 H:["Historic","Überholt oder nicht mehr empfohlen","It describes outdated or no longer recommended technology"],
 U:["Unknown","Status nie festgelegt, meist sehr alte Dokumente","Its status was never decided, which is common for very old documents"]};
var YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
function num(n){ return String(n).replace(/\B(?=(\d{3})+$)/g,"."); }
function day(d){ return MO[d%100-1]+" "+Math.floor(d/100); }
function yt(t){ return "https://www.youtube.com/results?search_query="+encodeURIComponent(t+" explained"); }
function info(n){ return "https://www.rfc-editor.org/info/rfc"+n+"/"; }
function text(n){ return "https://www.rfc-editor.org/rfc/rfc"+n+".html"; }
function ai(n,t){ return K.duck("Erkläre RFC "+n+" („"+t+"“) kurz und verständlich auf dem Sprachniveau A2–B1. Zuerst auf Englisch (English), danach auf Deutsch (Deutsch): Worum geht es, wofür braucht man es in der IT, und ist das Dokument noch aktuell? Nenne ein Beispiel aus dem IT-Alltag und fünf englische Fachbegriffe mit deutscher Übersetzung."); }
function acts(n,t){ return '<span class="rx-a"><a class="btn key" href="'+info(n)+'" target="_blank" rel="noopener" title="Übersicht beim RFC Editor: Zusammenfassung, Status, Fehlerliste (Englisch)" aria-label="Übersicht zu RFC '+n+'">Übersicht ↗</a><a class="btn" href="'+text(n)+'" target="_blank" rel="noopener" title="Ganzer Text auf Englisch" aria-label="Text von RFC '+n+'">Text ↗</a><a class="btn" href="'+esc(ai(n,t))+'" target="_blank" rel="noopener" title="Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)" aria-label="Erklärung zu RFC '+n+'">Erklärung ↗</a><a class="vid" href="'+esc(yt(t))+'" target="_blank" rel="noopener" title="Videos zum Thema bei YouTube suchen" aria-label="YouTube-Videos zu RFC '+n+'">'+YT+'</a></span>'; }
function links(a,w){ return a&&a.length?'<small>'+w+" "+a.slice(0,8).map(function(n){ return '<button type="button" class="rx-r" data-rfc="'+n+'" title="RFC '+n+' im Index zeigen">'+n+'</button>'; }).join(" ")+(a.length>8?" und "+(a.length-8)+" weitere":"")+'</small>':""; }
function badges(r){ var o=r[4]&&r[4].length; return '<span class="rx-s '+(o||r[3]==="H"?"no":r[3]==="I"?"ok":"")+'" title="'+esc(ST[r[3]][1])+'">'+ST[r[3]][0]+(r[7]?" · "+esc(r[7]):"")+'</span>'+(o?'<span class="rx-s no">ersetzt</span>':""); }
function index(){ return IX?Promise.resolve(IX):K.json("rfc-index.json").then(function(d){ IX=d; d.e.forEach(function(r){ MAP[r[0]]=r; }); return d; }); }

/* ---------- Themen & Quiz ---------- */
function list(i){ return Q.filter(function(q){ return i<0||q[0]===i; }).map(function(q){ return {q:q[1],o:q.slice(2,6),a:0,e:q[6],de:true,tag:i<0?T[q[0]].t:""}; }); }
function quiz(i){ GWBox.open({title:i<0?"RFC-Index":T[i].t,kick:"RFC-Index · "+(i<0?"alle Themen gemischt":T[i].c),en:true,list:list(i),id:i<0?"x-c0":"x-t"+i,done:draw}); }
function feat(){
  var x=F[FI], r=MAP[x.k[0]], de=fl==="de", t=T[x.i];
  return '<section class="ftip" aria-label="RFC im Fokus"><div class="fhd"><div class="fk">⭐ RFC im Fokus</div>'+GWDice.btn()+'<div class="seg" role="group" aria-label="Sprache der Erklärung"><button type="button" data-fl="de" aria-pressed="'+de+'">Deutsch</button><button type="button" data-fl="en" aria-pressed="'+!de+'">English</button></div></div>'
   +'<p class="ft" lang="en">RFC '+x.k[0]+": "+esc(x.k[1])+'</p><p class="fd" style="color:var(--text)"'+(de?'>Hier liest du, '+esc(x.k[3]):' lang="en">Here you can read '+esc(x.k[2]))+'.</p><div class="fact"><button type="button" class="gw" data-t="'+x.i+'">'+(de?"Thema":"Topic")+': '+esc(t.t)+'</button><a class="gw" style="background:transparent;color:var(--accent);border-color:var(--accent)" href="'+info(x.k[0])+'" target="_blank" rel="noopener">'+(de?"Beim RFC Editor öffnen":"Open at the RFC Editor")+' ↗</a></div></section>';
}
function detail(i){
  var t=T[i], c=GWBox.count(list(i));
  return '<section class="rx-d" id="rxD" tabindex="-1" aria-label="'+esc(t.t)+'"><button type="button" class="rx-x" data-t="'+i+'" aria-label="Thema schließen" title="Schließen">✕</button><h3 lang="en">'+esc(t.t)+'</h3><p class="rx-de" style="margin:4px 0 12px">'+esc(t.lf)+' · '+esc(t.c)+'</p>'
   +'<p class="rx-in" lang="en">'+esc(t.e)+'</p><p class="rx-de">'+esc(t.d)+'</p>'
   +'<div class="nk-row" style="margin-top:16px"><button type="button" class="nk-b key" data-quiz="'+i+'">'+(c.done>=c.n?"Ohne Punkte wiederholen":"Quiz starten")+'</button><span class="nk-mu">'+c.done+" von "+c.n+' Fragen gelöst · 10 Punkte je richtiger Antwort</span></div>'
   +'<h4>Die wichtigsten RFCs</h4><ul class="rx-l">'+t.k.map(function(k){ var r=MAP[k[0]]; return '<li><span class="rx-n">RFC '+k[0]+'</span><span><b lang="en">'+esc(k[1])+'</b><small lang="en">Read here '+esc(k[2])+'.</small><small>Hier liest du, '+esc(k[3])+'.</small>'+(r?badges(r)+links(r[4],"Ersetzt durch"):"")+'</span>'+acts(k[0],k[1])+'</li>'; }).join("")+'</ul>'
   +'<h4>Wortschatz</h4><ul class="rx-v">'+t.v.map(function(v){ var p=v.split(" = "); return '<li><span lang="en"><b>'+esc(p[0])+'</b></span> = '+esc(p[1])+'</li>'; }).join("")+'</ul>'
   +'<h4>Sprechen (1–2 Minuten pro Aufgabe)</h4><ol class="rx-sp" lang="en">'+t.s.map(function(s){ return '<li>'+esc(s)+'</li>'; }).join("")+'</ol>'
   +'<div class="nk-row" style="margin-top:20px"><button type="button" class="nk-b" data-t="'+((i+1)%T.length)+'">Nächstes Thema</button><button type="button" class="nk-b" data-a="zu">Schließen</button></div></section>';
}
function topics(){
  var all=GWBox.count(list(-1)), cs=[], h;
  T.forEach(function(t){ if(cs.indexOf(t.c)<0) cs.push(t.c); });
  h=(F.length?feat():"")+'<div class="rx-tr"><p><b>RFC-Quiz:</b> '+T.length+" Themen mit je 20 Fragen, "+all.done+" von "+all.n+' gelöst. Wähle unten ein Thema oder spiele alles gemischt.</p><button type="button" class="nk-b key" data-quiz="-1">'+(all.done>=all.n?"Ohne Punkte wiederholen":"Alles gemischt")+'</button></div>';
  return h+cs.map(function(c){ return '<div class="rx-hd"><h2 class="sec">'+esc(c)+'</h2></div><div class="rx-grid">'+T.map(function(t,i){ if(t.c!==c) return ""; var n=GWBox.count(list(i));
    return '<button type="button" class="rx-c" data-t="'+i+'" aria-expanded="'+(open===i)+'"><b lang="en">'+esc(t.t)+'</b><span>'+esc(t.lf)+" · "+n.done+" von "+n.n+' gelöst</span><i aria-hidden="true"><u style="width:'+Math.round(n.done/n.n*100)+'%"></u></i></button>'+(open===i?detail(i):""); }).join("")+'</div>'; }).join("");
}

/* ---------- Index durchsuchen ---------- */
function low(s){ return String(s).toLowerCase(); }
function hits(){
  var q=low(st.q).replace(/\brfc\s*0*(\d)/g,"$1").trim(), w=q.split(/\s+/).filter(Boolean), nr=/^\d+$/.test(q)?+q:0;
  if(nr&&MAP[nr]) return [MAP[nr]];
  var A=IX.e.filter(function(r){ if(st.s!=="*"&&r[3]!==st.s) return false; if(st.cur&&(r[4]&&r[4].length||r[3]==="H")) return false; var t=" "+low(r[1]); return w.every(function(x){ return t.indexOf(x)>-1; }); });
  return A.reverse();
}
function row(r){ return '<li><span class="rx-n">RFC '+r[0]+'</span><span><b lang="en">'+esc(r[1])+'</b><small>'+day(r[2])+'</small>'+badges(r)+links(r[4],"Ersetzt durch")+links(r[5],"Ergänzt durch")+links(r[6],"Ersetzt selbst")+'</span>'+acts(r[0],r[1])+'</li>'; }
function search(){ return '<div class="search" style="margin-top:0"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="rxQ" type="search" autocomplete="off" value="'+esc(st.q)+'" placeholder="Nummer oder englisches Wort, z. B. 9110, DNS, mail, security" aria-label="RFC-Index durchsuchen"></div>'
  +'<div class="rx-f"><label>Status <select id="rxS"><option value="*">alle</option>'+Object.keys(ST).map(function(k){ return '<option value="'+k+'"'+(st.s===k?" selected":"")+'>'+ST[k][0]+'</option>'; }).join("")+'</select></label><label><input type="checkbox" id="rxC"'+(st.cur?" checked":"")+'> nur aktuelle (nicht ersetzt, nicht Historic)</label></div><div id="rxR"></div>'; }
function results(){
  var o=document.getElementById("rxR"); if(!o) return; var A=hits(), nr=/^\s*(rfc\s*)?\d+\s*$/i.test(st.q);
  o.innerHTML='<p class="hint" role="status" style="margin:0 0 10px;font-size:15px">'+(A.length===1?"1 RFC":num(A.length)+" RFCs")+" von "+num(IX.e.length)+" · neueste zuerst · Stand: "+IX.d.split("-").reverse().map(Number).join(".")+'</p>'
  +(A.length?'<div class="rx-tr"><p><b>Index-Training:</b> Beantworte Fragen zu diesen Einträgen. Du übst, Status und Hinweise richtig zu lesen.</p><button type="button" class="nk-b key" data-a="train">Training starten</button></div><ul class="rx-l">'+A.slice(0,st.n).map(row).join("")+'</ul>'+(A.length>st.n?'<p style="margin:16px 0"><button type="button" class="nk-b" data-a="mehr">Mehr anzeigen</button></p>':"")
   :'<p class="empty">'+(nr?"Diese Nummer gibt es im Index nicht. Einige Nummern wurden nie vergeben.":'Keine Treffer. Suche mit einem englischen Wort aus dem Titel'+(st.cur?' oder nimm den Haken bei „nur aktuelle“ heraus':'')+'.')+'</p>');
}

/* ---------- Index-Training: Fragen zu echten Einträgen ---------- */
function en(a){ a=a.map(function(n){ return "RFC "+n; }); return a.length>4?a.slice(0,4).join(", ")+" and "+(a.length-4)+" more":a.length>1?a.slice(0,-1).join(", ")+" and "+a[a.length-1]:a[0]; }
function last(n){ var s={}; while(MAP[n]&&MAP[n][4]&&MAP[n][4].length&&!s[n]){ s[n]=1; n=Math.max.apply(0,MAP[n][4]); } return n; }
function ask(r){
  var n=r[0], head="RFC "+n+": "+r[1].replace(/[.\s]+$/,"")+". "+ME[r[2]%100-1]+" "+Math.floor(r[2]/100)+". ", ob=r[4]||[], up=r[5]||[], s=ST[r[3]];
  if(ob.length){ var x=Math.max.apply(0,ob), z=last(x), b=en(ob), y=(r[6]&&r[6][0])||Math.max(1,n-1);
    return {k:"rfcidx-o-"+n%40,q:head+"Obsoleted by: "+b+". What should a technician do who needs the current rules?",o:["Continue with RFC "+x+", because this document was replaced","Use RFC "+n+", because published documents never change","Go back to RFC "+y+", because older documents are safer","Read RFC "+n+" only, because the new number is a comment"],a:0,
     e:"„Obsoleted by“ heißt: ersetzt durch "+(ob.length>1?"mehrere neuere RFCs":"RFC "+x)+"."+(z!==x?" Achtung: Auch RFC "+x+" ist inzwischen ersetzt. Am Ende der Kette steht RFC "+z+".":"")}; }
  if(up.length&&r[3]!=="H"&&r[3]!=="U"){ var u=Math.max.apply(0,up);
    return {k:"rfcidx-u-"+n%40,q:head+"Updated by: "+en(up)+". Is the document still valid?",o:["Yes, but RFC "+u+" must be read as well","No, RFC "+u+" has replaced it completely","No, only documents without notes are valid","Yes, and RFC "+u+" can safely be ignored"],a:0,e:"„Updated by“ heißt: Das RFC gilt weiter, aber ein neueres ändert oder ergänzt etwas. Lies beide zusammen."}; }
  var w=K.shuffle(Object.keys(ST).filter(function(k){ return k!==r[3]&&!(k==="D"&&"PI".indexOf(r[3])>-1)&&!(r[3]==="D"&&"PI".indexOf(k)>-1)&&k!=="U"; })).slice(0,3);
  return {k:"rfcidx-s-"+n%40,q:head+"Status: "+s[0]+". What does this status say about the document?",o:[s[2]].concat(w.map(function(k){ return ST[k][2]; })),a:0,e:s[0]+": "+s[1]+"."};
}
function train(A){
  var B={o:[],u:[],s:[]}, seen={}, L=[], D=window.GWDone;
  /* mischen; für jede Kennung eine Frage */
  K.shuffle(A).forEach(function(r){ var t=r[4]&&r[4].length?"o":r[5]&&r[5].length&&r[3]!=="H"&&r[3]!=="U"?"u":"s", k=t+r[0]%40; if(seen[k]) return; seen[k]=1; B[t].push(ask(r)); });
  while(B.o.length+B.u.length+B.s.length) ["o","u","s"].forEach(function(t){ if(B[t].length) L.push(B[t].pop()); });
  L.forEach(function(q){ q.de=true; });
  GWBox.open({title:"Index entries: status and notes",kick:"RFC-Index · Index-Training",en:true,list:L,id:"x-index",done:draw});
}

/* ---------- Einträge lesen ---------- */
function read(){
  var n={}, tot=IX.e.length, gone=0, r=MAP[7230]; IX.e.forEach(function(x){ n[x[3]]=(n[x[3]]||0)+1; if(x[4]&&x[4].length) gone++; });
  return '<h2 class="sec" style="margin-top:6px">So liest du einen Eintrag</h2><p class="rx-e" lang="en"><mark>7230</mark><sup>1</sup> <mark>'+esc(r[1])+'</mark><sup>2</sup> <mark>'+ME[r[2]%100-1]+" "+Math.floor(r[2]/100)+'</mark><sup>3</sup> (<mark>Obsoletes RFC '+r[6].join(", RFC ")+'</mark><sup>4</sup>) (<mark>Obsoleted by RFC '+r[4].join(", RFC ")+'</mark><sup>5</sup>) (<mark>Status: '+ST[r[3]][0]+'</mark><sup>6</sup>)</p>'
   +'<ol class="rx-sp"><li><b>Nummer:</b> Jedes RFC behält seine Nummer für immer.</li><li><b>Titel:</b> Hier suchst du nach englischen Fachwörtern.</li><li><b>Datum:</b> Alt heißt nicht automatisch ungültig.</li><li><b lang="en">Obsoletes</b> = ersetzt: Dieses RFC hat ältere Dokumente abgelöst.</li><li><b lang="en">Obsoleted by</b> = ersetzt durch: Lies das neuere RFC. Steht dort <b lang="en">Updated by</b>, gilt das alte weiter, und du liest beide.</li><li><b>Status:</b> Wie verbindlich ist das Dokument?</li></ol>'
   +'<p class="hint" style="font-size:15px;margin-top:14px">Auf der Seite des RFC Editor zeigt die Liste nur Nummer, Titel und Datum. Status und Hinweise findest du dort, wenn du ein RFC öffnest, oder hier unter „Index durchsuchen“.</p>'
   +'<h2 class="sec">Was der Status bedeutet</h2><div class="list" style="padding:0 6px"><table class="rx-t"><tbody>'+["I","P","D","B","N","E","H","U"].map(function(k){ return '<tr><th scope="row" lang="en">'+ST[k][0]+'</th><td>'+ST[k][1]+'</td><td class="rx-z" title="Anzahl im Index">'+num(n[k]||0)+'</td></tr>'; }).join("")+'</tbody></table></div><p class="hint" style="font-size:15px">Im Index stehen '+num(tot)+" RFCs. "+num(gone)+' davon sind durch neuere ersetzt.</p>'
   +'<h2 class="sec">MUST, SHOULD, MAY</h2><div class="list" style="padding:0 6px"><table class="rx-t"><tbody><tr><th lang="en">MUST / REQUIRED / SHALL</th><td>unbedingte Anforderung</td></tr><tr><th lang="en">MUST NOT / SHALL NOT</th><td>verboten („nicht dürfen“, nicht „nicht müssen“)</td></tr><tr><th lang="en">SHOULD / RECOMMENDED</th><td>starke Empfehlung, Ausnahme nur mit gutem Grund</td></tr><tr><th lang="en">MAY / OPTIONAL</th><td>freigestellt</td></tr></tbody></table></div>'
   +'<div class="rx-tr" style="margin-top:22px"><p><b>Index-Training:</b> Echte Einträge aus dem ganzen Index, gemischt. Bis zu 120 Fragen geben Punkte.</p><button type="button" class="nk-b key" data-a="trainall">Training starten</button></div>'
   +'<h2 class="sec">Quellen</h2><div class="xlinks"><a class="xlk" href="https://www.rfc-editor.org/rfc-index/" target="_blank" rel="noopener"><b>RFC Index ↗</b><br>Das offizielle Verzeichnis (Englisch)</a><a class="xlk" href="'+info(8700)+'" target="_blank" rel="noopener"><b>Fifty Years of RFCs ↗</b><br>RFC 8700: die Geschichte der Reihe</a><a class="xlk" href="'+info(2119)+'" target="_blank" rel="noopener"><b>MUST, SHOULD, MAY ↗</b><br>RFC 2119: die genaue Bedeutung</a></div>';
}

/* ---------- Seite ---------- */
function draw(){
  if(!root) return; var b='<div class="seg rx-seg" role="group" aria-label="Ansicht">'+[["t","Themen & Quiz"],["s","Index durchsuchen"],["l","Einträge lesen"]].map(function(x){ return '<button type="button" data-v="'+x[0]+'" aria-pressed="'+(V===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div>';
  if(V==="t"){ root.innerHTML=b+topics(); return; }
  if(!IX){ root.innerHTML=b+'<p class="hint" role="status">Der Index wird geladen …</p>'; index().then(draw,function(){ root.innerHTML=b+'<p class="empty">Der Index konnte nicht geladen werden. Bitte Seite neu laden.</p>'; }); return; }
  root.innerHTML=b+(V==="s"?search():read()); if(V==="s") results();
}
function go(v,q){ if(history.replaceState) history.replaceState(history.state,"",location.pathname+location.search+"#rfc"+(v==="s"?"?suche"+(q?"="+encodeURIComponent(q):""):v==="l"?"?lesen":"")); V=v; draw(); }
function topic(i,focus){ V="t"; open=open===i?-1:i; draw(); if(open<0){ var c=root.querySelector('.rx-c[data-t="'+i+'"]'); if(c) c.focus(); return; } if(focus){ var d=document.getElementById("rxD"); d.scrollIntoView({block:"start"}); d.focus({preventScroll:true}); } }
function route(){ var m=/^#rfc\?(suche|lesen|t)(?:=(.*))?$/.exec(location.hash); if(!m){ V="t"; return; } if(m[1]==="t"){ V="t"; open=T[+m[2]]?+m[2]:-1; } else if(m[1]==="lesen") V="l"; else{ V="s"; if(m[2]!=null) try{ st.q=decodeURIComponent(m[2]); }catch(e){} } }
function click(e){
  var b=e.target.closest("button"); if(!b||!root.contains(b)) return; var d=b.dataset;
  if(d.v){ go(d.v); var x=root.querySelector('[data-v="'+d.v+'"]'); if(x) x.focus(); }
  else if(d.dice){ FI=dk.next(); draw(); root.querySelector(".fdice").focus(); }
  else if(d.fl){ fl=d.fl; draw(); root.querySelector('[data-fl="'+fl+'"]').focus(); }
  else if(d.quiz!=null) quiz(+d.quiz);
  else if(d.t!=null) topic(+d.t,1);
  else if(d.rfc){ st={q:d.rfc,s:"*",cur:true,n:25}; go("s",d.rfc); root.scrollIntoView&&window.scrollTo({top:Math.max(0,root.getBoundingClientRect().top+scrollY-110)}); document.getElementById("rxQ").focus({preventScroll:true}); }
  else if(d.a==="zu") topic(open);
  else if(d.a==="mehr"){ var k=st.n; st.n+=50; results(); var li=root.querySelectorAll("#rxR .rx-l li")[k]; if(li){ var a=li.querySelector("a"); if(a) a.focus({preventScroll:true}); } }
  else if(d.a==="train") train(hits());
  else if(d.a==="trainall") train(IX.e);
}
K.start("rfc",function(){
  root=document.getElementById("xRfc"); if(!root) return;
  Promise.all([K.json("rfc-themen.json"),K.json("rfc-quiz.json")]).then(function(a){
    T=a[0].t; Q=a[1].q; T.forEach(function(t,i){ t.k.forEach(function(k){ F.push({i:i,k:k}); }); }); dk=GWDice.deck(F.length); FI=dk.cur();
    route(); draw(); root.addEventListener("click",click);
    root.addEventListener("input",function(e){ if(e.target.id==="rxQ"){ st.q=e.target.value; st.n=25; results(); } });
    root.addEventListener("change",function(e){ if(e.target.id==="rxS") st.s=e.target.value; else if(e.target.id==="rxC") st.cur=e.target.checked; else return; st.n=25; results(); });
    index().then(function(){ if(V==="t"&&open>=0) draw(); },function(){});   /* Status und „ersetzt durch“ in den Themen */
  },function(){ root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>'; });
},function(){ if(T){ route(); draw(); } });
})();
