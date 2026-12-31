(function(){
"use strict";
/* Fachgespräch: mündliche Prüfung zum Projekt allein üben (Teil des Prüfungstrainers, Seite #pruefung).
   prexam.js ruft window.GWTalk.create(api) auf und zeigt html() auf der Startseite; ohne diese Datei läuft der Trainer wie bisher.
   Projekte: fachgespraech/index.json (Liste, n = Fragen-IDs) und fachgespraech/<id>.json. Texte sind Paare [Englisch, Deutsch].
   Frage: q = Frage, k = Punkte, die in die Antwort gehören, a = Beispielantwort, p = Redemittel, g = Abschnitt des Gesprächs.
   own:1 = Fragen zum eigenen Projekt; a ist dann ein Antwortgerüst mit Lücken.
   Ablauf je Frage: ask (Frage) -> talk (sprechen, Uhr läuft, auf Wunsch Aufnahme) -> check (Punkte abhaken) -> nächste Frage.
   Speicher: pxTalk1 = {v:1, q:{Projekt:{Frage: Tag*10+Stufe}}} (wird mit "max" zusammengeführt, der neueste Stand gewinnt),
   pxTalk2 = Einstellungen, pxTalkT = Titel des eigenen Projekts (absichtlich nicht in progress.js: Der Übertragungscode enthält keine persönlichen Angaben). Stufe 0 = nicht alles genannt: morgen wieder; 1, 2, 3 = in 3, 7, 21 Tagen; 4 = fertig.
   Aufnahmen und geschriebene Antworten werden nie gespeichert. */
var KEY="pxTalk1", KEY2="pxTalk2", KEY3="pxTalkT", X="#xExam ", WAIT=[1,3,7,21], MAXREC=180, GOAL=60;
var CSS=""
+X+".fg-opt{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;margin:0 0 14px}"+X+".fg-opt label{display:flex;gap:9px;align-items:center;min-height:44px;font-size:16px;cursor:pointer}"+X+".fg-opt input{flex:none;width:20px;height:20px;accent-color:var(--accent)}"
+X+".fg-title{display:block;margin:0 0 14px;font-size:16px}"+X+".fg-title input{display:block;margin-top:6px;max-width:560px}"
+X+".fg-q{margin:18px 0 14px;padding:18px 20px;border-left:4px solid var(--accent);background:var(--bg);font:600 23px/1.4 var(--display);color:var(--text);overflow-wrap:anywhere}"+X+".fg-q small{display:block;margin-bottom:6px;font:500 14.5px/1.4 var(--body);color:var(--muted)}"+X+".fg-q .fp-de{font:400 17px/1.45 var(--body)}"
+X+".fg-time{display:flex;align-items:center;gap:14px;margin:16px 0}"+X+".fg-time b{font:600 30px/1 var(--mono);min-width:84px}"+X+".fg-bar{flex:1 1 auto;height:12px;border-radius:6px;background:var(--surface2);overflow:hidden}"+X+".fg-bar i{display:block;height:100%;width:0;background:var(--accent)}"
+X+".fg-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}"+X+".fg-row .px-btn{width:auto}"
+X+".fg-rec{color:#B3261E;font-weight:600}"+X+".fg-k{margin:0 0 16px;padding:0;border:0}"+X+".fg-k legend{padding:0;margin:0 0 6px;font:600 18px var(--display);color:var(--text)}"
+X+".fg-k label{display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:center;min-height:48px;padding:6px 0;border-top:1px solid var(--line);font-size:17px;cursor:pointer}"+X+".fg-k input{width:22px;height:22px;accent-color:var(--accent)}"
+X+".fg-phr{margin:0 0 16px;padding:12px 16px;background:#FFF6CF;border-radius:2px;font-size:16.5px;list-style:none}"+X+".fg-phr li{padding:3px 0}"
+X+"audio.fg-au{display:block;width:100%;max-width:520px;margin:0 0 14px}"
+X+".fg-sum{margin:0 0 18px;padding:0;list-style:none}"+X+".fg-sum li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 18px;padding:10px 0;border-top:1px solid var(--line);font-size:16.5px}"+X+".fg-sum small{color:var(--muted);font-size:14.5px;white-space:nowrap}"
+"@media (max-width:640px){"+X+".fg-q{font-size:20px;padding:14px 16px}"+X+".fg-sum li{grid-template-columns:1fr}}";

function create(api){
  var LIST=[], DATA={}, C=null, R=null, P, S, tmr=0, busy=false, msg="", rec=null, stream=null, url="", utt=[], token=0;
  var esc=api.esc, stage=api.stage;
  var TTS=("speechSynthesis" in window)&&typeof window.SpeechSynthesisUtterance==="function";
  var MIC=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&typeof window.MediaRecorder==="function");
  if(!document.getElementById("fgCss")){ var st=document.createElement("style"); st.id="fgCss"; st.textContent=CSS; document.head.appendChild(st); }

  function obj(x){ return !!x&&typeof x==="object"&&!Array.isArray(x); }
  function read(k){ try{ var r=JSON.parse(localStorage.getItem(k)||"null"); return obj(r)?r:{}; }catch(e){ return {}; } }
  function title(){ try{ return String(localStorage.getItem(KEY3)||"").slice(0,120); }catch(e){ return ""; } }
  function set2(){ write(KEY2,{id:S.id,n:S.n,de:S.de,rec:S.rec}); }
  function write(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  /* immer frisch lesen: ein Übertragungscode kann den Stand inzwischen geändert haben */
  function fresh(){ var r=read(KEY), s=read(KEY2); P={v:1,q:obj(r.q)?r.q:{}};
    S={id:typeof s.id==="string"?s.id:"",n:s.n==="all"?"all":"5",de:s.de?1:0,rec:s.rec?1:0,t:title()}; if(!LIST.some(function(c){ return c.id===S.id; })) S.id=LIST.length?LIST[0].id:""; }
  function day(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5); }
  function val(id,q){ var o=P.q[id]; return obj(o)&&typeof o[q]==="number"?o[q]:0; }
  function due(id,q){ var v=val(id,q), s=v%10; return v&&s<4?Math.floor(v/10)+WAIT[s]:0; }
  function info(id){ return LIST.filter(function(c){ return c.id===id; })[0]; }
  function stat(c){ var o={n:c.n.length,seen:0,ok:0,due:0}, t=day(); c.n.forEach(function(q){ var v=val(c.id,q); if(!v) return; o.seen++; if(v%10) o.ok++; var d=due(c.id,q); if(d&&d<=t) o.due++; }); return o; }
  /* erst fällige, dann neue, dann unsichere, dann der Rest; geübt wird in der Reihenfolge des Gesprächs */
  function choose(c,n){ var t=day(), r=c.n.map(function(q,i){ var v=val(c.id,q), d=due(c.id,q); return {q:q,i:i,p:d&&d<=t?0:!v?1:v%10===0?2:3,d:d||1e9}; });
    if(n!=="all") r=r.sort(function(a,b){ return a.p-b.p||a.d-b.d||a.i-b.i; }).slice(0,+n).sort(function(a,b){ return a.i-b.i; }); return r.map(function(x){ return x.q; }); }
  /* zu früh wiederholt und alles genannt: nichts ändern. Sonst neue Stufe mit heutigem Tag */
  function rate(id,q,all){ fresh(); var v=val(id,q), s=v%10, t=day(), d=due(id,q), n; if(!obj(P.q[id])) P.q[id]={};
    if(!all) n=0; else if(!v||!s) n=Math.floor(v/10)===t&&v?0:1; else if(s<4&&t>=d) n=s+1; else return;
    P.q[id][q]=t*10+n; write(KEY,P); }

  function both(t){ return '<span lang="en">'+esc(t[0])+'</span>'+(S.de?'<span class="fp-de" lang="de">'+esc(t[1])+'</span>':''); }
  function btn(a,t,go,dis){ return '<button type="button" class="px-btn'+(go?" px-go":"")+'" data-fg="'+a+'"'+(dis?" disabled":"")+'>'+esc(t)+'</button>'; }
  function q(){ return C.q.filter(function(x){ return x.id===R.l[R.i]; })[0]; }

  /* ---------- Vorlesen (Satz für Satz, sonst bricht Chrome nach etwa 15 Sekunden ab) ---------- */
  function hush(){ token++; utt=[]; if(TTS) try{ window.speechSynthesis.cancel(); }catch(e){} }
  function say(t){ if(!TTS) return; hush(); var my=token, vs=[], v; try{ vs=window.speechSynthesis.getVoices().filter(function(x){ return /^en[-_]US/i.test(x.lang); }); }catch(e){}
    v=vs.filter(function(x){ return /natural|google/i.test(x.name); })[0]||vs[0]; utt=(t.match(/[^.?!]+[.?!]+(?:\s|$)|[^.?!]+$|[^\s]+/g)||[t]).map(function(s){ var u=new window.SpeechSynthesisUtterance(s.trim().replace(/−/g,"minus ")); u.lang="en-US"; if(v) u.voice=v; u.rate=.92; return u; });
    utt.forEach(function(u){ if(my===token) try{ window.speechSynthesis.speak(u); }catch(e){} }); }

  /* ---------- Aufnahme: bleibt im Arbeitsspeicher dieses Geräts ---------- */
  function mute(){ if(stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream=null; } }
  function forget(){ if(url){ try{ URL.revokeObjectURL(url); }catch(e){} url=""; } }
  function kill(){ clearInterval(tmr); tmr=0; if(rec){ rec.onstop=null; rec.ondataavailable=null; try{ if(rec.state!=="inactive") rec.stop(); }catch(e){} rec=null; } mute(); hush(); }
  function talk(){
    if(busy) return; hush(); forget(); msg="";
    if(!S.rec||!MIC){ go(); return; }
    var r=R, i=R.i; busy=true; stage.querySelectorAll('[data-fg="talk"]').forEach(function(b){ b.disabled=true; b.textContent="Mikrofon wird geöffnet …"; });
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){ busy=false; if(R!==r||R.i!==i||R.ph!=="ask"){ s.getTracks().forEach(function(t){ t.stop(); }); return; } stream=s;
      try{ var parts=[], m=new window.MediaRecorder(s); m.ondataavailable=function(e){ if(e.data&&e.data.size) parts.push(e.data); };
        m.onstop=function(){ mute(); rec=null; if(R===r&&R.i===i&&parts.length){ url=URL.createObjectURL(new Blob(parts,{type:m.mimeType||"audio/webm"})); var a=stage.querySelector(".fg-aubox"); if(a) a.innerHTML=player(); } };
        m.start(); rec=m; }catch(e){ mute(); rec=null; msg="Die Aufnahme hat nicht funktioniert. Du kannst trotzdem sprechen."; }
      go();
    },function(){ busy=false; if(R!==r||R.i!==i||R.ph!=="ask") return; msg="Kein Zugriff auf das Mikrofon. Du kannst trotzdem sprechen, nur ohne Aufnahme."; go(); });
  }
  function go(){ R.ph="talk"; R.s=0; R.t0=Date.now(); paint(); clearInterval(tmr); tmr=setInterval(function(){ if(!R||R.ph!=="talk"){ clearInterval(tmr); return; }
    R.s=Math.floor((Date.now()-R.t0)/1000); clock(); if(rec&&R.s>=MAXREC) fin(); },250); }
  function clock(){ var b=stage.querySelector(".fg-time b"), i=stage.querySelector(".fg-bar i"), n=stage.querySelector(".fg-note"); if(!b) return; b.textContent=api.mmss(R.s); i.style.width=Math.min(100,R.s/GOAL*100)+"%"; var t=note(); if(n.textContent!==t) n.textContent=t; }
  function note(){ return R.s<30?"Sprich laut und in kurzen Sätzen. Ziel: 30 bis 90 Sekunden.":R.s<=90?"Gute Länge. Du kannst aufhören, wenn du alles gesagt hast.":"Das ist schon lang. Komm zum Schluss."; }
  function fin(){ clearInterval(tmr); tmr=0; keep(); R.ph="check"; R.k={}; if(rec&&rec.state!=="inactive") try{ rec.stop(); }catch(e){ mute(); rec=null; } paint(); api.toTop(); }
  function player(){ return url?'<audio class="fg-au" controls src="'+url+'" aria-label="Deine Aufnahme"></audio>':''; }
  function keep(){ var t=stage.querySelector(".fg-text"); if(t&&R) R.w=t.value.slice(0,3000); }

  /* ---------- Startseite ---------- */
  function html(){
    if(!LIST.length) return ""; fresh(); var c=info(S.id), s=stat(c), h;
    h='<div class="px-mode px-case fg-box"><h2>Fachgespräch: Fragen zum Projekt beantworten</h2>'
     +'<p>Du hörst oder liest Fragen, die Prüferinnen und Prüfer zu einem Projekt stellen können. Antworte laut auf Englisch. Danach hakst du ab, was du genannt hast, und vergleichst mit einer Beispielantwort. Du brauchst keinen Partner.</p>'
     +'<fieldset class="fp-cases"><legend>Projekt auswählen</legend>'+LIST.map(function(x){ var t=stat(x); return '<button type="button" class="fp-tab" data-fgc="'+esc(x.id)+'" aria-pressed="'+(x.id===c.id?"true":"false")+'">'+(x.own?"Mein eigenes Projekt":esc(x.profile)+" · Beispielprojekt")+'<span'+(x.own?'>Fragen, die zu jedem Projekt passen':' lang="en">'+esc(x.name[0]))+'</span><small>'
       +(t.seen?t.ok+" von "+t.n+" Fragen sicher"+(t.due?", "+t.due+" heute fällig":""):t.n+" Fragen, noch nicht geübt")+'</small></button>'; }).join("")+'</fieldset>';
    if(c.own) h+='<label class="fg-title">Titel deines Projekts (freiwillig, bleibt in diesem Browser)<input class="fp-in" data-fgt maxlength="120" autocomplete="off" value="'+esc(S.t)+'"></label>';
    h+='<div class="px-f"><span class="px-lab" id="fgLen">Umfang</span><div class="px-seg" role="group" aria-labelledby="fgLen">'+[["5","5 Fragen · etwa 15 Min."],["all","Alle "+s.n+" Fragen"]].map(function(o){ return '<button type="button" data-fgn="'+o[0]+'" aria-pressed="'+(S.n===o[0]?"true":"false")+'">'+o[1]+'</button>'; }).join("")+'</div></div>'
     +'<div class="fg-opt">'+(MIC?'<label><input type="checkbox" data-fgr'+(S.rec?" checked":"")+'><span>Meine Antwort aufnehmen und danach anhören. Die Aufnahme bleibt auf deinem Gerät und wird nicht gespeichert.</span></label>':'<span class="px-info">Dieser Browser kann nicht aufnehmen. Üben geht trotzdem.</span>')+'</div>'
     +'<div class="fp-row">'+btn("start",s.due?"Fachgespräch üben ("+s.due+" fällig)":"Fachgespräch üben",1)+'</div>'
     +(window.GWBox?'<div class="fp-row" style="align-items:center;flex-wrap:wrap;gap:8px 14px;margin-top:14px">'+btn("quiz","Redemittel-Quiz mit Punkten")+'<span class="px-info" style="margin:0">Deutsch → Englisch: Sätze für Fachgespräch und Präsentation. 10 Punkte je richtiger Antwort, jede Phrase zählt einmal.</span></div>':'')+'</div>';
    return h;
  }
  function open(id,fn){ if(busy) return; busy=true; api.loading("Das Projekt wird geladen …");
    (DATA[id]?Promise.resolve(DATA[id]):fetch("fachgespraech/"+encodeURIComponent(id)+".json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(id); return r.json(); }))
      .then(function(d){ busy=false; DATA[id]=d; if(!api.onPage()) return; C=d; fn(); },function(){ busy=false; api.fail(); }); }
  function start(ids){ fresh(); var c=info(S.id); open(c.id,function(){ kill(); forget(); msg=""; R={l:ids||choose(c,S.n),i:0,ph:"ask",s:0,k:{},w:"",tip:0,sum:[]}; paint(); api.toTop(); }); }
  function next(){ var x=q(), n=x.k.filter(function(_,j){ return R.k[j]; }).length; rate(C.id,x.id,n===x.k.length); R.sum.push({id:x.id,n:n,m:x.k.length,s:R.s});
    kill(); forget(); msg=""; R.w=""; R.k={}; R.s=0; R.tip=0; if(R.i<R.l.length-1){ R.i++; R.ph="ask"; } else R.ph="end"; paint(); api.toTop(); }
  function leave(){ if(!R) return; kill(); forget(); R=null; C=null; msg=""; }

  /* ---------- Zeichnen ---------- */
  function sheet(open){ if(C.own) return ""; return '<details class="fp-intro"'+(open?" open":"")+'><summary>Projektblatt: Das ist in diesem Gespräch dein Projekt</summary><p><b>'+both(C.name)+'</b></p><div class="fp-scroll"><table class="fp-t"><tbody>'
    +C.facts.map(function(f){ return '<tr><th scope="row">'+both(f[0])+'</th><td>'+both(f[1])+'</td></tr>'; }).join("")+'</tbody></table></div></details>'; }
  function head(){ var n=R.l.length; return '<div class="px-top"><span class="px-badge px-tag">Fachgespräch · '+esc(C.profile)+'</span>'+(R.ph==="end"?"":'<span class="px-badge">Frage '+(R.i+1)+' von '+n+'</span>')
    +'<div class="px-tools"><button type="button" class="px-btn" data-fg="de" aria-pressed="'+(S.de?"true":"false")+'">'+(S.de?"Deutsch ausblenden":"Deutsch einblenden")+'</button>'+api.fullBtn()+'</div></div>'; }
  function phr(x){ return '<ul class="fg-phr">'+x.p.map(function(p){ return '<li><b lang="en">'+esc(p[0])+'</b> = '+esc(p[1])+'</li>'; }).join("")+'</ul>'; }
  function duck(x){
    var p='Du bist Prüfer im Fachgespräch für IT-Berufe und zugleich Englischlehrer. Ich lerne Englisch auf dem Niveau A2–B1.\n\n'+(C.own?(S.t?'Mein Projekt: '+S.t+'\n':''):'Mein Projekt: '+C.name[0]+'\n'+C.facts.map(function(f){ return '- '+f[0][0]+': '+f[1][0]; }).join("\n")+'\n')+'\nFrage: '+x.q[0]+'\n\nMeine Antwort:\n"""\n'+R.w.trim().slice(0,2000)+'\n"""\n\n1. Sag mir auf Deutsch, ob meine Antwort zur Frage passt und was inhaltlich fehlt.\n2. Zeig mir den korrigierten Text auf Englisch, nicht schwieriger als A2–B1.\n3. Erkläre höchstens drei Sprachfehler kurz auf Deutsch.\n4. Stell mir eine passende Nachfrage auf Englisch.';
    return '<p class="fp-duck"><a class="px-btn" target="_blank" rel="noopener noreferrer" href="https://duck.ai/?q='+esc(encodeURIComponent(p))+'">Antwort bei Duck.ai prüfen ↗</a><small>Dein Text'+(C.own&&S.t?" und dein Projekttitel werden":" wird")+' dabei an Duck.ai übergeben. Gib keine vertraulichen Firmendaten ein. Die KI kann sich irren.</small></p>'; }
  function paint(){
    var h, x; if(R.ph==="end"){ end(); return; } x=q();
    h=head()+sheet(R.i===0&&R.ph==="ask")+(C.own&&R.i===0&&R.ph==="ask"?'<div class="fp-intro"><p><b>Denk bei jeder Frage an dein eigenes Projekt'+(S.t?': „'+esc(S.t)+'“':'')+'.</b> Statt einer fertigen Antwort siehst du danach Satzanfänge, die du mit deinen Angaben füllst.</p></div>':'')
     +'<div class="fg-q"><small>'+esc(x.g)+'</small>'+both(x.q)+'</div>';
    if(R.ph==="ask") h+='<div class="fg-row">'+btn("talk",S.rec&&MIC?"Antwort aufnehmen":"Antwort starten",1)+(TTS?btn("sayq","Frage anhören"):"")+(R.tip?"":btn("tip","Redemittel anzeigen"))+'</div>'+(R.tip?phr(x):"")+'<p class="px-keys">Überlege kurz, was du sagen willst. Dann starte und sprich laut, etwa eine Minute.</p>';
    else if(R.ph==="talk") h+='<div class="fg-time"><b>'+api.mmss(R.s)+'</b><span class="fg-bar" aria-hidden="true"><i></i></span>'+(rec?'<span class="fg-rec">● Aufnahme</span>':'')+'</div><p class="px-info fg-note">'+note()+'</p><div class="fg-row">'+btn("fin","Fertig: Antwort prüfen",1)+(R.tip?"":btn("tip","Redemittel anzeigen"))+'</div>'+(R.tip?phr(x):"")
     +'<details class="fp-intro"'+(R.w?" open":"")+'><summary>Du kannst gerade nicht sprechen? Schreib deine Antwort.</summary><textarea class="fp-in fg-text" rows="5" lang="en" spellcheck="false" maxlength="3000" aria-label="Geschriebene Antwort">'+esc(R.w)+'</textarea></details>';
    else h+='<div class="fg-aubox">'+player()+'</div>'+(R.w.trim()?'<div class="fp-ans">'+esc(R.w)+'</div>'+duck(x):'')
     +'<fieldset class="fg-k"><legend>Was hast du genannt?</legend>'+x.k.map(function(k,j){ return '<label><input type="checkbox" data-fgk="'+j+'"'+(R.k[j]?" checked":"")+'><span>'+both(k)+'</span></label>'; }).join("")+'</fieldset>'
     +'<div class="fp-sol"><b>'+(C.own?"Antwortgerüst: Ergänze deine Angaben":"Beispielantwort")+'</b><div>'+both(x.a)+'</div></div>'+(TTS&&!C.own?'<div class="fg-row">'+btn("saya","Beispielantwort anhören")+btn("hush","Stopp")+'</div>':'')+phr(x);
    if(R.ph==="check") h+='<p class="px-keys">Andere gute Antworten sind genauso richtig. Fehlt dir ein Punkt, kommt die Frage morgen wieder dran.</p><div class="px-nav">'+btn("again","Noch einmal antworten")+'<span class="px-sp"></span>'+btn("next",R.i<R.l.length-1?"Nächste Frage →":"Runde beenden",1)+'</div>';
    h+='<p class="fp-msg" role="alert">'+esc(msg)+'</p>'+(R.ph==="check"?"":'<div class="px-nav">'+btn("home","Zur Übersicht")+'</div>');
    stage.innerHTML=h; api.room("train",{title:"Fachgespräch",topic:"Fachgespräch · "+C.profile,i:R.i,n:R.l.length}); if(R.ph==="talk") clock();
  }
  function end(){
    var ok=R.sum.filter(function(s){ return s.n===s.m; }).length, miss=R.sum.length-ok;
    stage.innerHTML=head()+'<h2 class="fp-h">'+(miss?ok+' von '+R.sum.length+' Fragen vollständig beantwortet':'Alle Fragen vollständig beantwortet. Stark!')+'</h2><p class="px-info">'+(miss?'Die unvollständigen Fragen kommen morgen wieder dran, die anderen später.':'Du bekommst die Fragen in ein paar Tagen noch einmal, damit die Antworten sitzen.')+' Das ist deine eigene Einschätzung, keine Note.</p><ul class="fg-sum">'
     +R.sum.map(function(s){ var x=C.q.filter(function(y){ return y.id===s.id; })[0]; return '<li><span>'+both(x.q)+'</span><small>'+s.n+' von '+s.m+' Punkten · '+api.mmss(s.s)+'</small></li>'; }).join("")+'</ul>'
     +'<div class="px-nav">'+btn("home","Zur Übersicht")+'<span class="px-sp"></span>'+(miss?btn("weak","Unvollständige noch einmal üben",1):btn("start","Neue Runde",1))+'</div>';
    api.room("done",{title:"Fachgespräch",ok:ok,n:R.sum.length});
  }

  /* ---------- Bedienung: true = erledigt ---------- */
  function redraw(b,sel){ var o=b.closest(".fg-box"); o.outerHTML=html(); var n=stage.querySelector(sel); if(n) n.focus({preventScroll:true}); }
  function click(e){
    var t=e.target, b=t.closest("[data-fgc]"); if(b&&!R){ S.id=b.getAttribute("data-fgc"); set2(); redraw(b,'[data-fgc="'+S.id+'"]'); return true; }
    b=t.closest("[data-fgn]"); if(b&&!R){ S.n=b.getAttribute("data-fgn"); set2(); redraw(b,'[data-fgn="'+S.n+'"]'); return true; }
    b=t.closest("[data-fg]"); if(!b||b.disabled) return !!t.closest(".fg-opt,.fg-k,.fg-title"); var a=b.getAttribute("data-fg");
    if(a==="start"){ start(); return true; } if(a==="quiz"){ if(!R) quiz(b); return true; } if(!R) return true;
    if(a==="de"){ keep(); S.de=S.de?0:1; set2(); paint(); var d=stage.querySelector('[data-fg="de"]'); if(d) d.focus({preventScroll:true}); }
    else if(a==="tip"){ keep(); R.tip=1; paint(); }
    else if(a==="talk") talk(); else if(a==="fin") fin(); else if(a==="next") next();
    else if(a==="again"){ kill(); forget(); R.ph="ask"; R.k={}; R.s=0; paint(); api.toTop(); }
    else if(a==="sayq") say(q().q[0]); else if(a==="saya") say(q().a[0]); else if(a==="hush") hush();
    else if(a==="weak") start(R.sum.filter(function(s){ return s.n<s.m; }).map(function(s){ return s.id; }));
    else if(a==="home"){ leave(); api.home(); }
    return true;
  }
  function input(e){ var t=e.target; if(!t.hasAttribute) return false;
    if(t.hasAttribute("data-fgr")){ S.rec=t.checked?1:0; set2(); return true; }
    if(t.hasAttribute("data-fgt")){ S.t=t.value.slice(0,120); try{ localStorage.setItem(KEY3,S.t); }catch(x){} return true; }
    if(t.hasAttribute("data-fgk")){ if(R) R.k[t.getAttribute("data-fgk")]=t.checked?1:0; return true; }
    return t.classList.contains("fg-text"); }
  /* Redemittel-Quiz mit Punkten (31.12.2026, quizbox.js): deutsche Wendung -> welche englische? Aus den Redemitteln aller Projekte (Feld p) und der Projektpräsentation (vortrag/inhalt.json).
     Selbst bewertete Antworten im Fachgespräch geben weiterhin keine Punkte. Punkte: mpProg1 (Rangliste: "mp" = Mündliche Prüfung), Kennung je Wendung ("mp|englische Wendung"). */
  var QZ=null;
  function quizLoad(){ return QZ||(QZ=Promise.all(LIST.map(function(x){ return DATA[x.id]||fetch("fachgespraech/"+encodeURIComponent(x.id)+".json").then(function(r){ if(!r.ok) throw 0; return r.json(); }); })
      .concat([fetch("vortrag/inhalt.json").then(function(r){ return r.ok?r.json():{parts:[]}; },function(){ return {parts:[]}; })])).then(function(all){
        var P=[], seen={}, add=function(p,src){ var k=String(p[0]).toLowerCase(); if(p[0]&&p[1]&&!seen[k]){ seen[k]=1; P.push([p[0],p[1],src]); } };
        all.forEach(function(d){ (d.q||[]).forEach(function(x){ (x.p||[]).forEach(function(p){ add(p,"Fachgespräch"); }); }); (d.parts||[]).forEach(function(x){ (x.p||[]).forEach(function(p){ add(p,"Projektpräsentation · "+x.t[1]); }); }); });
        return P; },function(e){ QZ=null; throw e; })); }
  function near(a,b){ var x=a.toLowerCase().split(/[^a-z']+/).filter(Boolean), y=b.toLowerCase().split(/[^a-z']+/).filter(Boolean), n=0; x.forEach(function(w){ if(y.indexOf(w)>=0) n++; }); return n/Math.max(1,Math.min(x.length,y.length))>0.6; }
  function quiz(b){ b.disabled=true; quizLoad().then(function(P){ b.disabled=false; var L=[];
      P.forEach(function(p){ var d=[], pool=P.filter(function(x){ return x!==p&&x[1]!==p[1]&&!near(x[0],p[0]); }), i; while(d.length<3&&pool.length){ i=Math.floor(Math.random()*pool.length); d.push(pool.splice(i,1)[0][0]); }
        if(d.length===3) L.push({h:1,k:"mp|"+p[0],q:'<span lang="de">Wie sagst du das auf Englisch?<br><b>'+esc(p[1])+'</b></span>',o:[esc(p[0])].concat(d.map(esc)),a:0,de:true,e:esc(p[2])}); });
      window.GWBox.open({title:"Redemittel für die mündliche Prüfung",kick:"Mündliche Prüfung · Fachgespräch und Projektpräsentation",list:L,id:"mp-redemittel",pk:"mpProg1"}); },function(){ b.disabled=false; api.fail(); }); }
  var ready=fetch("fachgespraech/index.json",{cache:"no-cache"}).then(function(r){ return r.ok?r.json():null; }).then(function(d){ LIST=d&&Array.isArray(d.list)?d.list:[]; },function(){});
  function dueAll(){ fresh(); var n=LIST.reduce(function(a,c){ return a+stat(c).due; },0); return n?n+" fällig":""; }
  return {ready:ready,html:html,note:dueAll,on:function(){ return !!R; },leave:leave,save:function(){},click:click,input:input};
}
window.GWTalk={create:create};
})();
