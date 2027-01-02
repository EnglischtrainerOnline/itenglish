/* Kali Linux (#kali, Container #xKali), 2.1.2027, Wunsch von Kip: IT-Englisch rund um die Werkzeuge von https://www.kali.org/tools/.
   Drei Ansichten: Themen & Quiz (#kali) · Werkzeuge (#kali?tool, #kali?tool=nmap) · Lesen & Sprechen (#kali?lesen); #kali?t=3 öffnet Thema 3.
   Daten: kali-themen.json + kali-quiz.json (tools/build_kali_fragen.py aus tools/kali-fragen/*.txt).
   Punkte: Quiz-Rubrik y (gleiche Fragen und Kennungen wie quiz/#y-t<nr>, zählt für Meilensteine).
   Inhalt: nur Zweck, Sprache, Recht und Schutz; keine Anleitungen für Angriffe. Alle Klassen beginnen mit "kx-". */
(function(){
"use strict";
var K=window.GWKit; if(!K) return; var esc=K.esc, root, T, Q, V="t", open=-1, st={q:"",t:-1}, dk=null, FI=0, fl="de", F=[];
var css=document.createElement("style"); css.textContent=
 ".kx .kx-seg{margin:0 0 18px;flex-wrap:wrap}.kx .kx-seg button{min-height:42px;font-size:15px}"
+".kx-hd{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;margin:26px 0 10px}.kx-hd h2{margin:0}"
+".kx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:10px}"
+".kx-c{display:flex;flex-direction:column;gap:5px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--text);font:400 14px/1.45 var(--body);text-align:left;cursor:pointer}.kx-c:hover,.kx-c[aria-expanded=true]{border-color:var(--accent)}.kx-c b{font:600 16.5px/1.3 var(--display)}.kx-c span{color:var(--muted)}.kx-c i{display:block;height:5px;margin-top:auto;border-radius:9px;background:var(--surface2);overflow:hidden}.kx-c i u{display:block;height:100%;background:var(--ok)}"
+".kx-d{grid-column:1/-1;padding:20px 22px;border:2px solid var(--accent);border-radius:14px;background:var(--surface);scroll-margin-top:120px}.kx-d h3{margin:0;font:600 23px/1.3 var(--display)}.kx-d h4{margin:22px 0 8px;font:600 13px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}.kx-d p{max-width:78ch}.kx-in{font-size:17px;line-height:1.6}.kx-de{color:var(--muted);font-size:15.5px;line-height:1.55}"
+".kx-x{float:right;width:42px;height:42px;margin:-6px -8px 4px 10px;border:1px solid var(--line);border-radius:50%;background:var(--surface2);color:var(--text);font-size:19px;cursor:pointer}"
+".kx-l{margin:0;padding:0;list-style:none}.kx-l li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:11px 0;border-top:1px solid var(--line)}.kx-l li:first-child{border-top:0}.kx-n{font:600 15px var(--mono);color:var(--accent)}.kx-l b{display:block;font-weight:600;line-height:1.35}.kx-l small{display:block;font-size:14px;line-height:1.45;color:var(--muted)}.kx-l small[lang=en]{color:var(--text)}.kx-a{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}"
+".kx-v{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:6px 18px;margin:0;padding:0;list-style:none}.kx-sp{margin:0;padding-left:22px;line-height:1.6}"
+".kx-tr{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;justify-content:space-between;margin:14px 0;padding:14px 18px;border:1px solid var(--accent);border-radius:12px;background:var(--surface)}.kx-tr p{margin:0;max-width:64ch}"
+".kx-e{white-space:pre-wrap;margin:0 0 12px;padding:16px 18px;border:1px solid var(--line);border-radius:12px;background:var(--bg);font:500 15px/1.75 var(--mono);overflow-wrap:anywhere}.kx-e mark{padding:1px 4px;border-radius:4px;background:color-mix(in srgb,var(--accent) 22%,transparent);color:var(--text)}.kx-e sup{display:inline-block;width:0;line-height:0;color:var(--accent);font-weight:700}.kx pre.kx-e mark{padding:1px 0}.kx h2.sec:not(:first-child){margin-top:30px}.kx-hd h2.sec{margin:0!important}"
+".kx-t{width:100%;border-collapse:collapse}.kx-t td,.kx-t th{padding:10px 12px;border-top:1px solid var(--line);text-align:left;vertical-align:top;line-height:1.45}.kx-t th{font-weight:600}.kx-t .kx-z{text-align:right;font-family:var(--mono);white-space:nowrap}"
+".kx-nb{margin:0 0 18px;padding:13px 18px;border:1px solid var(--line);border-left:5px solid var(--bad,#FF8A80);border-radius:12px;background:var(--surface);line-height:1.5}.kx-nb p{margin:0;max-width:88ch}.kx-f{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:12px 0}.kx-f select{min-height:42px;max-width:100%;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--text);font:400 15px var(--body)}.kx-tp{display:inline-block;margin-top:4px;padding:2px 9px;border:1px solid var(--line);border-radius:999px;background:none;color:var(--muted);font:500 12.5px/1.5 var(--body);cursor:pointer;text-align:left}.kx-tp:hover{border-color:var(--accent);color:var(--text)}"
+".kx button:focus-visible,.kx select:focus-visible,.kx input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}.kx .btn{min-height:38px;cursor:pointer}.kx .btn.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}"
+".kx .ftip .gw{white-space:normal;max-width:100%}"
+"@media(max-width:720px){.kx-l li{grid-template-columns:minmax(0,1fr)}.kx-a{justify-content:flex-start}.kx-d{padding:16px;scroll-margin-top:172px}.kx .kx-seg{display:flex}.kx .kx-seg button{flex:1 1 auto}.kx-t .kx-z{display:none}}";
document.head.appendChild(css);
var YT='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>';
function url(w){ return "https://www.kali.org/tools/"+w[1]+"/"; }
function yt(w){ return "https://www.youtube.com/results?search_query="+encodeURIComponent(w[0]+" tool explained"); }
function ai(w){ return K.duck("Erkläre das Sicherheitswerkzeug "+w[0]+" aus Kali Linux kurz und verständlich auf dem Sprachniveau A2–B1. Zuerst auf Englisch (English), danach auf Deutsch (Deutsch): Wozu ist es da, wer benutzt es bei einem erlaubten Sicherheitstest, und wie hilft das Ergebnis, ein System sicherer zu machen? Nenne fünf englische Fachbegriffe mit deutscher Übersetzung. Keine Anleitung für Angriffe."); }
function acts(w){ var n=esc(w[0]); return '<span class="kx-a"><a class="btn key" href="'+url(w)+'" target="_blank" rel="noopener" title="Seite des Werkzeugs bei kali.org (Englisch)" aria-label="'+n+' bei kali.org">kali.org ↗</a><a class="btn" href="'+esc(ai(w))+'" target="_blank" rel="noopener" title="Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)" aria-label="Erklärung zu '+n+'">Erklärung ↗</a><a class="vid" href="'+esc(yt(w))+'" target="_blank" rel="noopener" title="Videos bei YouTube suchen" aria-label="YouTube-Videos zu '+n+'">'+YT+'</a></span>'; }
function row(w,i){ return '<li><span><b lang="en">'+esc(w[0])+'</b><small lang="en">'+esc(w[0]+" "+w[2])+'.</small><small>'+esc(w[0]+" "+w[3])+'.</small>'+(i==null?"":'<button type="button" class="kx-tp" lang="en" data-t="'+i+'" title="Thema öffnen">'+esc(T[i].t)+'</button>')+'</span>'+acts(w)+'</li>'; }

/* ---------- Themen & Quiz ---------- */
function list(i){ return Q.filter(function(q){ return i<0||q[0]===i; }).map(function(q){ return {q:q[1],o:q.slice(2,6),a:0,e:q[6],de:true,tag:i<0?T[q[0]].t:""}; }); }
function quiz(i){ GWBox.open({title:i<0?"Kali Linux":T[i].t,kick:"Kali Linux · "+(i<0?"alle Themen gemischt":T[i].c),en:true,list:list(i),id:i<0?"y-all":"y-t"+i,done:draw}); }
function feat(){
  var x=F[FI], w=x.w, de=fl==="de";
  return '<section class="ftip" aria-label="Werkzeug im Fokus"><div class="fhd"><div class="fk">⭐ Werkzeug im Fokus</div>'+GWDice.btn()+'<div class="seg" role="group" aria-label="Sprache der Erklärung"><button type="button" data-fl="de" aria-pressed="'+de+'">Deutsch</button><button type="button" data-fl="en" aria-pressed="'+!de+'">English</button></div></div>'
   +'<p class="ft" lang="en">'+esc(w[0])+'</p><p class="fd" style="color:var(--text)"'+(de?'>'+esc(w[0]+" "+w[3]):' lang="en">'+esc(w[0]+" "+w[2]))+'.</p><div class="fact"><button type="button" class="gw" data-t="'+x.i+'">'+(de?"Thema":"Topic")+': '+esc(T[x.i].t)+'</button><a class="gw" style="background:transparent;color:var(--accent);border-color:var(--accent)" href="'+url(w)+'" target="_blank" rel="noopener">'+(de?"Bei kali.org öffnen":"Open at kali.org")+' ↗</a></div></section>';
}
function detail(i){
  var t=T[i], c=GWBox.count(list(i));
  return '<section class="kx-d" id="kxD" tabindex="-1" aria-label="'+esc(t.t)+'"><button type="button" class="kx-x" data-t="'+i+'" aria-label="Thema schließen" title="Schließen">✕</button><h3 lang="en">'+esc(t.t)+'</h3><p class="kx-de" style="margin:4px 0 12px">'+esc(t.lf)+' · '+esc(t.c)+'</p>'
   +'<p class="kx-in" lang="en">'+esc(t.e)+'</p><p class="kx-de">'+esc(t.d)+'</p>'
   +'<div class="nk-row" style="margin-top:16px"><button type="button" class="nk-b key" data-quiz="'+i+'">'+(c.done>=c.n?"Ohne Punkte wiederholen":"Quiz starten")+'</button><span class="nk-mu">'+c.done+" von "+c.n+' Fragen gelöst · 10 Punkte je richtiger Antwort</span></div>'
   +(t.w.length?'<h4>Die Werkzeuge</h4><ul class="kx-l">'+t.w.map(function(w){ return row(w); }).join("")+'</ul>':"")
   +'<h4>Wortschatz</h4><ul class="kx-v">'+t.v.map(function(v){ var p=v.split(" = "); return '<li><span lang="en"><b>'+esc(p[0])+'</b></span> = '+esc(p[1])+'</li>'; }).join("")+'</ul>'
   +'<h4>Sprechen (1–2 Minuten pro Aufgabe)</h4><ol class="kx-sp" lang="en">'+t.s.map(function(s){ return '<li>'+esc(s)+'</li>'; }).join("")+'</ol>'
   +'<div class="nk-row" style="margin-top:20px"><button type="button" class="nk-b" data-t="'+((i+1)%T.length)+'">Nächstes Thema</button><button type="button" class="nk-b" data-a="zu">Schließen</button></div></section>';
}
function topics(){
  var all=GWBox.count(list(-1)), cs=[];
  T.forEach(function(t){ if(cs.indexOf(t.c)<0) cs.push(t.c); });
  return feat()+'<div class="kx-tr"><p><b>Kali-Quiz:</b> '+T.length+" Themen mit je 20 Fragen, "+all.done+" von "+all.n+' gelöst. Wähle unten ein Thema oder spiele alles gemischt.</p><button type="button" class="nk-b key" data-quiz="-1">'+(all.done>=all.n?"Ohne Punkte wiederholen":"Alles gemischt")+'</button></div>'
  +cs.map(function(c){ return '<div class="kx-hd"><h2 class="sec">'+esc(c)+'</h2></div><div class="kx-grid">'+T.map(function(t,i){ if(t.c!==c) return ""; var n=GWBox.count(list(i));
    return '<button type="button" class="kx-c" data-t="'+i+'" aria-expanded="'+(open===i)+'"><b lang="en">'+esc(t.t)+'</b><span>'+esc(t.lf)+" · "+n.done+" von "+n.n+' gelöst</span><i aria-hidden="true"><u style="width:'+Math.round(n.done/n.n*100)+'%"></u></i></button>'+(open===i?detail(i):""); }).join("")+'</div>'; }).join("");
}

/* ---------- Werkzeuge A–Z ---------- */
function search(){ return '<div class="search" style="margin-top:0"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="kxQ" type="search" autocomplete="off" value="'+esc(st.q)+'" placeholder="Name oder Aufgabe, z. B. Nmap, password, Firewall" aria-label="Werkzeuge durchsuchen"></div>'
  +'<div class="kx-f"><label>Thema <select id="kxS"><option value="-1">alle</option>'+T.map(function(t,i){ return t.w.length?'<option value="'+i+'"'+(st.t===i?" selected":"")+'>'+esc(t.t)+'</option>':""; }).join("")+'</select></label></div><div id="kxR"></div>'; }
function results(){
  var o=document.getElementById("kxR"); if(!o) return; var q=st.q.toLowerCase().split(/\s+/).filter(Boolean);
  var A=F.filter(function(x){ var s=(x.w.join(" ")+" "+T[x.i].t).toLowerCase(); return (st.t<0||x.i===st.t)&&q.every(function(y){ return s.indexOf(y)>-1; }); }).sort(function(a,b){ return a.w[0].toLowerCase()<b.w[0].toLowerCase()?-1:1; });
  o.innerHTML='<p class="hint" role="status" style="margin:0 0 10px;font-size:15px">'+A.length+" von "+F.length+' Werkzeugen · eine Auswahl, die ganze Liste steht bei <a href="https://www.kali.org/tools/" target="_blank" rel="noopener">kali.org ↗</a></p>'
  +(A.length?'<ul class="kx-l">'+A.map(function(x){ return row(x.w,x.i); }).join("")+'</ul>':'<p class="empty">Keine Treffer. Versuche ein anderes Wort oder wähle „alle“ Themen.</p>');
}

/* ---------- Lesen & Sprechen ---------- */
function tab(a,c){ return '<div class="list" style="padding:0 6px"><table class="kx-t"><tbody>'+a.map(function(x){ return '<tr><th scope="row" lang="en">'+x[0]+'</th><td'+(c?' lang="en"':'')+'>'+x[1]+'</td></tr>'; }).join("")+'</tbody></table></div>'; }
function read(){
  var m=function(t,n){ return '<mark>'+t+'</mark><sup>'+n+'</sup>'; };
  return '<h2 class="sec" style="margin-top:6px">Ein Scan-Ergebnis lesen</h2><p class="hint" style="font-size:15px">Erfundenes Beispiel: ein eigener Testserver im Labor.</p><pre class="kx-e" lang="en">Nmap scan report for '+m("testserver.example (192.0.2.10)",1)+'\n'+m("Host is up",2)+' (0.0021s latency).\n'+m("Not shown: 996 closed ports",3)+'\nPORT      STATE     SERVICE\n22/tcp    '+m("open",4)+'     ssh\n23/tcp    open     '+m("telnet",5)+'\n80/tcp    open     http\n3306/tcp  '+m("filtered",6)+' mysql</pre>'
   +'<ol class="kx-sp"><li><b>Ziel:</b> Name und IP-Adresse des geprüften Rechners. <span lang="en">“This is the report for our test server.”</span></li><li><b>Erreichbar:</b> Der Rechner antwortet. <span lang="en">“The host is up and answers quickly.”</span></li><li><b>Zusammengefasst:</b> 996 geschlossene Ports stehen nicht einzeln in der Liste. <span lang="en">“Most ports are closed.”</span></li><li><b>Offen:</b> Auf diesem Port antwortet ein Dienst. <span lang="en">“Port 22 is open for SSH.”</span></li><li><b>Auffällig:</b> Telnet überträgt alles unverschlüsselt. <span lang="en">“Telnet should be switched off.”</span></li><li><b>Gefiltert:</b> Wahrscheinlich blockiert eine Firewall. <span lang="en">“The database port is probably behind a firewall.”</span></li></ol>'
   +'<h2 class="sec">Typische Meldungen</h2>'+tab([["Permission denied","Zugriff verweigert: Es fehlen Rechte"],["Command not found","Befehl nicht gefunden: falsch geschrieben oder nicht installiert"],["Connection refused","Verbindung abgelehnt: Der Rechner antwortet, aber auf diesem Port läuft nichts"],["Connection timed out","Zeitüberschreitung: keine Antwort, oft wegen einer Firewall"],["No such file or directory","Datei oder Ordner nicht gefunden"],["You must be root","Administratorrechte nötig"],["Invalid argument","Ungültige Angabe hinter dem Befehl"]])
   +'<h2 class="sec">Einen Befund vorstellen</h2>'+tab([["During the test, we found …","Beim Test haben wir … gefunden."],["The server is running an outdated version of …","Auf dem Server läuft eine veraltete Version von …"],["This means that an attacker could …","Das bedeutet, dass ein Angreifer … könnte."],["The risk is high because …","Das Risiko ist hoch, weil …"],["We recommend updating / disabling / restricting …","Wir empfehlen, … zu aktualisieren / abzuschalten / einzuschränken."],["It is not clear yet whether …","Es ist noch nicht klar, ob …"],["After the fix, we will test again.","Nach der Korrektur testen wir erneut."]])
   +'<h2 class="sec">Musterbefund</h2><div class="kx-e" lang="en" style="font-family:var(--body);white-space:normal"><b>Title:</b> Telnet service enabled on test server<br><b>Severity:</b> High<br><b>Description:</b> During the port scan, an open Telnet service was found on port 23.<br><b>Impact:</b> Telnet is not encrypted. A person in the same network could read user names and passwords.<br><b>Recommendation:</b> We recommend disabling Telnet and using SSH instead.</div><p class="kx-de">Aufgabe: Stelle diesen Befund in einer Minute vor. Erkläre ihn danach jemandem ohne IT-Kenntnisse.</p>'
   +'<div class="kx-tr" style="margin-top:22px"><p><b>Weiter üben:</b> Befunde auf Englisch formulieren und passende Lösungen finden.</p><span class="nk-row"><button type="button" class="nk-b key" data-quiz="'+find("Reporting Findings in English")+'">Quiz: Berichten</button><button type="button" class="nk-b" data-quiz="'+find("From Finding to Fix")+'">Quiz: Beheben</button></span></div>'
   +'<h2 class="sec">Quellen</h2><div class="xlinks"><a class="xlk" href="https://www.kali.org/tools/" target="_blank" rel="noopener"><b>Kali Tools ↗</b><br>Die offizielle Werkzeugliste (Englisch)</a><a class="xlk" href="https://www.gesetze-im-internet.de/stgb/__202c.html" target="_blank" rel="noopener"><b>§ 202c StGB ↗</b><br>Gesetzestext zum Vorbereiten des Ausspähens von Daten</a><a class="xlk" href="https://www.kali.org/tools/juice-shop/" target="_blank" rel="noopener"><b>OWASP Juice Shop ↗</b><br>Übungsanwendung fürs eigene Labor</a></div>';
}
function find(n){ for(var i=0;i<T.length;i++) if(T[i].t===n) return i; return -1; }

/* ---------- Seite ---------- */
function draw(){
  if(!root) return;
  root.innerHTML='<div class="kx-nb" role="note"><p><b>Nur mit Erlaubnis:</b> Teste ausschließlich eigene Systeme im Labor oder Systeme, für die du eine schriftliche Genehmigung hast. Alles andere kann strafbar sein.</p></div><div class="seg kx-seg" role="group" aria-label="Ansicht">'+[["t","Themen & Quiz"],["w","Werkzeuge"],["l","Lesen & Sprechen"]].map(function(x){ return '<button type="button" data-v="'+x[0]+'" aria-pressed="'+(V===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div>'+(V==="t"?topics():V==="w"?search():read());
  if(V==="w") results();
}
function go(v){ if(history.replaceState) history.replaceState(history.state,"",location.pathname+location.search+"#kali"+(v==="w"?"?tool":v==="l"?"?lesen":"")); V=v; draw(); }
function topic(i,focus){ if(V!=="t"){ open=-1; go("t"); } open=open===i?-1:i; draw(); if(open<0){ var c=root.querySelector('.kx-c[data-t="'+i+'"]'); if(c) c.focus(); return; } if(focus){ var d=document.getElementById("kxD"); d.scrollIntoView({block:"start"}); d.focus({preventScroll:true}); } }
function route(){ var m=/^#kali\?(tool|lesen|t)(?:=(.*))?$/.exec(location.hash); if(!m){ V="t"; return; } if(m[1]==="t"){ V="t"; open=T[+m[2]]?+m[2]:-1; } else if(m[1]==="lesen") V="l"; else{ V="w"; if(m[2]!=null) try{ st.q=decodeURIComponent(m[2]); }catch(e){} } }
function click(e){
  var b=e.target.closest("button"); if(!b||!root.contains(b)) return; var d=b.dataset;
  if(d.v){ go(d.v); root.querySelector('[data-v="'+d.v+'"]').focus(); }
  else if(d.dice){ FI=dk.next(); draw(); root.querySelector(".fdice").focus(); }
  else if(d.fl){ fl=d.fl; draw(); root.querySelector('[data-fl="'+fl+'"]').focus(); }
  else if(d.quiz!=null) quiz(+d.quiz);
  else if(d.t!=null) topic(+d.t,1);
  else if(d.a==="zu") topic(open);
}
K.start("kali",function(){
  root=document.getElementById("xKali"); if(!root) return;
  Promise.all([K.json("kali-themen.json"),K.json("kali-quiz.json")]).then(function(a){
    T=a[0].t; Q=a[1].q; T.forEach(function(t,i){ t.w.forEach(function(w){ F.push({i:i,w:w}); }); }); dk=GWDice.deck(F.length); FI=dk.cur();
    route(); draw(); root.addEventListener("click",click);
    root.addEventListener("input",function(e){ if(e.target.id==="kxQ"){ st.q=e.target.value; results(); } });
    root.addEventListener("change",function(e){ if(e.target.id==="kxS"){ st.t=+e.target.value; results(); } });
  },function(){ root.innerHTML='<p class="empty">Die Daten konnten nicht geladen werden. Bitte Seite neu laden.</p>'; });
},function(){ if(T){ route(); draw(); } });
})();
