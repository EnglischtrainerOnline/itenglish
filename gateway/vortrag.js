(function(){
"use strict";
/* Projektpräsentation: den 15-Minuten-Vortrag der AP2 allein üben (Teil des Prüfungstrainers, Seite #pruefung).
   prexam.js ruft window.GWVortrag.create(api) auf und zeigt html() auf der Startseite. Aussehen: nutzt auch die Klassen fp-… und fg-…
   aus fallpruefung.js und fachgespraech.js, deshalb werden die drei Dateien zusammen geladen (lazy.js).
   Inhalt: vortrag/index.json (Liste) und vortrag/inhalt.json. Texte sind Paare [Englisch, Deutsch].
   parts = 8 Teile für alle Projekte: t Name, s Zielzeit in Sekunden (zusammen 14 Minuten), k Punkte zum Abhaken, p Redemittel.
   projects[].s = 8 Folien: h Überschrift, b Stichpunkte, a kurzer Beispieltext (own:1 = Gerüst mit Lücken), m mögliche Ergänzungen.
   Das Projektblatt kommt aus fachgespraech/<id>.json.
   Ablauf: plan (Gliederung) -> ask -> talk -> check (ein Teil) oder run (ganzer Vortrag, Uhr läuft durch) -> end.
   Speicher: pxVor1 = {v:1, p:{Projekt:{Teil: 1 geübt, 2 vollständig}}, r:{Projekt:{Zeitpunkt: Sekunden}}} ("max"), pxVor2 = Einstellungen,
   pxVorN = eigene Stichworte, pxTalkT = Projekttitel, gemeinsam mit fachgespraech.js (absichtlich nicht in progress.js: Der Übertragungscode enthält keine eigenen Texte). Aufnahmen werden nie gespeichert. */
var KEY="pxVor1", KEY2="pxVor2", KEYN="pxVorN", KEYT="pxTalkT", X="#xExam ", LIMIT=900, MAXREC=1500;
var CSS=""
+X+".vt-pl{margin:0 0 18px;padding:0;list-style:none}"+X+".vt-pl>li{padding:12px 0;border-top:1px solid var(--line)}"+X+".vt-row{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}"+X+".vt-row>span{flex:1 1 240px;font-size:17px;min-width:0;overflow-wrap:anywhere}"+X+".vt-row small{display:block;color:var(--muted);font-size:14.5px}"+X+".vt-row .px-btn{width:auto}"
+X+".vt-n{margin:8px 0 0;font-size:15.5px}"+X+".vt-n summary{min-height:32px;cursor:pointer;color:var(--muted)}"+X+".vt-n textarea{margin-top:6px}"
+X+".vt-s{margin:16px 0;padding:22px 26px;border-radius:4px;background:#12343B;color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.25);overflow-wrap:anywhere}"+X+".vt-s b{display:block;margin:0 0 10px;font:600 25px/1.3 var(--display);color:#fff}"+X+".vt-s ul{margin:0;padding-left:22px;font-size:18px;line-height:1.55}"+X+".vt-s small{display:block;margin-top:12px;font-size:14px;color:#C9DADD}"
+X+".vt-c{margin:0 0 16px;padding:12px 16px;border:1px solid var(--line);background:var(--bg);font-size:17px;white-space:pre-wrap;overflow-wrap:anywhere}"+X+".vt-c b{display:block;font-size:14.5px;color:var(--muted)}"
+X+".vt-over{color:#B3261E}"+X+".vt-tab{width:100%;border-collapse:collapse;margin:0 0 18px;font-size:16.5px}"+X+".vt-tab th,"+X+".vt-tab td{padding:8px 10px 8px 0;border-top:1px solid var(--line);text-align:left;font-weight:400}"+X+".vt-tab th+th,"+X+".vt-tab td{white-space:nowrap}"+X+".vt-tab tfoot th,"+X+".vt-tab tfoot td,"+X+".vt-tab thead th{font-weight:600}"
+"@media (max-width:640px){"+X+".vt-s{padding:16px 18px}"+X+".vt-s b{font-size:21px}"+X+".vt-s ul{font-size:16.5px}}";
var SELF=["Ich habe am Anfang gesagt, für wen der Vortrag ist.","Ich habe frei gesprochen und nicht abgelesen.","Ich habe Fachbegriffe für meine Zielgruppe erklärt.","Ich habe meine Entscheidungen begründet.","Ich habe Ergebnisse und Nutzen gezeigt.","Ich habe langsam und deutlich gesprochen."];

function create(api){
  var LIST=[], D=null, FACTS={}, C=null, R=null, S={id:"",de:0,rec:0}, P={v:1,p:{},r:{}}, N={}, tmr=0, busy=false, msg="", rec=null, stream=null, url="", lock=null, tok=0, ask=false;
  var esc=api.esc, stage=api.stage, mm=api.mmss;
  var TTS=("speechSynthesis" in window)&&typeof window.SpeechSynthesisUtterance==="function";
  var MIC=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&typeof window.MediaRecorder==="function");
  if(!document.getElementById("vtCss")){ var st=document.createElement("style"); st.id="vtCss"; st.textContent=CSS; document.head.appendChild(st); }

  function obj(x){ return !!x&&typeof x==="object"&&!Array.isArray(x); }
  function read(k){ try{ var r=JSON.parse(localStorage.getItem(k)||"null"); return obj(r)?r:{}; }catch(e){ return {}; } }
  function write(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } }
  function fresh(){ var r=read(KEY), s=read(KEY2); P={v:1,p:obj(r.p)?r.p:{},r:obj(r.r)?r.r:{}}; N=read(KEYN);
    S={id:typeof s.id==="string"?s.id:"",de:s.de?1:0,rec:s.rec?1:0}; if(!LIST.some(function(c){ return c.id===S.id; })) S.id=LIST.length?LIST[0].id:""; }
  function info(id){ return LIST.filter(function(c){ return c.id===id; })[0]; }
  function done(id,k){ var o=P.p[id]; return obj(o)&&typeof o[k]==="number"?o[k]:0; }
  function mark(k,v){ fresh(); if(!obj(P.p[C.id])) P.p[C.id]={}; P.p[C.id][k]=Math.max(v,done(C.id,k)); write(KEY,P); }
  function runs(id){ var o=P.r[id]; return obj(o)?Object.keys(o).sort(function(a,b){ return b-a; }).map(function(k){ return [+k,o[k]]; }):[]; }
  function note(k){ var o=N[C.id]; return obj(o)&&typeof o[k]==="string"?o[k]:""; }
  function setNote(k,v){ N=read(KEYN); if(!obj(N[C.id])) N[C.id]={}; if(v.trim()) N[C.id][k]=v.slice(0,1500); else delete N[C.id][k]; if(!Object.keys(N[C.id]).length) delete N[C.id]; return write(KEYN,N); }
  function title(){ var t=""; if(C.own) try{ t=String(localStorage.getItem(KEYT)||"").slice(0,120).trim(); }catch(e){} return t; }
  function both(t){ return '<span lang="en">'+esc(t[0])+'</span>'+(S.de?'<span class="fp-de" lang="de">'+esc(t[1])+'</span>':''); }
  function btn(a,t,go,x){ return '<button type="button" class="px-btn'+(go?" px-go":"")+'" data-vt="'+a+'"'+(x||"")+'>'+esc(t)+'</button>'; }
  function part(){ return D.parts[R.i]; }
  function slide(i){ return C.s[i]; }

  /* ---------- Stimme, Aufnahme, Bildschirm wach halten ---------- */
  function hush(){ tok++; if(TTS) try{ window.speechSynthesis.cancel(); }catch(e){} }
  function say(t){ if(!TTS) return; hush(); var my=tok, vs=[], v; try{ vs=window.speechSynthesis.getVoices().filter(function(x){ return /^en[-_]US/i.test(x.lang); }); }catch(e){}
    v=vs.filter(function(x){ return /natural|google/i.test(x.name); })[0]||vs[0]; say.u=(t.match(/[^.?!]+[.?!]+(?:\s|$)|[^.?!]+$|[^\s]+/g)||[t]).map(function(s){ var u=new window.SpeechSynthesisUtterance(s.trim().replace(/−/g,"minus ")); u.lang="en-US"; if(v) u.voice=v; u.rate=.92; return u; });
    say.u.forEach(function(u){ if(my===tok) try{ window.speechSynthesis.speak(u); }catch(e){} }); }
  function mute(){ if(stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream=null; } }
  function forget(){ if(url){ try{ URL.revokeObjectURL(url); }catch(e){} url=""; } }
  function awake(on){ if(!on){ if(lock) try{ lock.release(); }catch(e){} lock=null; return; } if(navigator.wakeLock) try{ navigator.wakeLock.request("screen").then(function(l){ if(R&&(R.ph==="run"||R.ph==="talk")) lock=l; else l.release(); },function(){}); }catch(e){} }
  function kill(){ clearInterval(tmr); tmr=0; if(rec){ rec.onstop=null; rec.ondataavailable=null; try{ if(rec.state!=="inactive") rec.stop(); }catch(e){} rec=null; } mute(); hush(); awake(false); }
  function stopRec(){ if(rec&&rec.state!=="inactive") try{ rec.stop(); }catch(e){ mute(); rec=null; } }
  function player(){ return url?'<audio class="fg-au" controls src="'+url+'" aria-label="Deine Aufnahme"></audio>':''; }
  /* öffnet auf Wunsch das Mikrofon und startet danach die Uhr (fn) */
  function mic(fn){
    if(busy) return; hush(); forget(); msg=""; if(!S.rec||!MIC){ fn(); return; }
    var r=R, p=R.ph, i=R.i, ok=function(){ return R===r&&R.ph===p&&R.i===i; }; busy=true; stage.querySelectorAll('[data-vt="talk"],[data-vt="run"]').forEach(function(b){ b.disabled=true; b.textContent="Mikrofon wird geöffnet …"; });
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){ busy=false; if(!ok()){ s.getTracks().forEach(function(t){ t.stop(); }); return; } stream=s;
      try{ var parts=[], m=new window.MediaRecorder(s); m.ondataavailable=function(e){ if(e.data&&e.data.size) parts.push(e.data); };
        m.onstop=function(){ mute(); rec=null; if(R===r&&parts.length){ url=URL.createObjectURL(new Blob(parts,{type:m.mimeType||"audio/webm"})); var a=stage.querySelector(".fg-aubox"); if(a) a.innerHTML=player(); } };
        m.start(); rec=m; }catch(e){ mute(); rec=null; msg="Die Aufnahme hat nicht funktioniert. Du kannst trotzdem sprechen."; }
      fn();
    },function(){ busy=false; if(!ok()) return; msg="Kein Zugriff auf das Mikrofon. Du kannst trotzdem sprechen, nur ohne Aufnahme."; fn(); });
  }

  /* ---------- Startseite ---------- */
  function html(){
    if(!LIST.length) return ""; fresh(); var c=info(S.id);
    return '<div class="px-mode px-case vt-box"><h2>Projektpräsentation: den Vortrag üben</h2>'
     +'<p>In der AP2 stellst du dein Projekt in höchstens 15 Minuten vor. Hier übst du den Vortrag auf Englisch: erst die acht Teile einzeln, dann alles am Stück mit Folien und Uhr. Danach passt das Fachgespräch zum selben Projekt.</p>'
     +'<fieldset class="fp-cases"><legend>Projekt auswählen</legend>'+LIST.map(function(x){ var n=0, i, r=runs(x.id)[0]; for(i=1;i<=8;i++) if(done(x.id,i)) n++;
       return '<button type="button" class="fp-tab" data-vtc="'+esc(x.id)+'" aria-pressed="'+(x.id===c.id?"true":"false")+'">'+(x.own?"Mein eigenes Projekt":esc(x.profile)+" · Beispielprojekt")+'<span'+(x.own?'>Gliederung mit deinen Stichworten':' lang="en">'+esc(x.name[0]))+'</span><small>'+(n?n+" von 8 Teilen geübt":"Noch nicht geübt")+(r?", letzter Vortrag "+mm(r[1]):"")+'</small></button>'; }).join("")+'</fieldset>'
     +'<div class="fg-opt">'+(MIC?'<label><input type="checkbox" data-vtr'+(S.rec?" checked":"")+'><span>Mich beim Sprechen aufnehmen und danach anhören. Die Aufnahme bleibt auf deinem Gerät und wird nicht gespeichert.</span></label>':'<span class="px-info">Dieser Browser kann nicht aufnehmen. Üben geht trotzdem.</span>')+'</div>'
     +'<div class="fp-row">'+btn("plan","Präsentation üben",1)+'</div></div>';
  }
  function getJ(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
  function open(){ if(busy) return; fresh(); var id=S.id, c=info(id); busy=true; api.loading("Die Präsentation wird geladen …");
    Promise.all([D||getJ("vortrag/inhalt.json"),c.own||FACTS[id]?FACTS[id]:getJ("fachgespraech/"+encodeURIComponent(id)+".json").then(function(d){ return d.facts; },function(){ return null; })]).then(function(a){
      busy=false; D=a[0]; if(a[1]) FACTS[id]=a[1]; if(!api.onPage()) return; C=D.projects.filter(function(p){ return p.id===id; })[0]; kill(); forget(); msg=""; R={ph:"plan",i:0,s:0,k:{},tip:0,t:[],q:{}}; paint(); api.toTop(); },function(){ busy=false; api.fail(); }); }
  function leave(){ if(!R) return; kill(); forget(); R=null; C=null; msg=""; ask=false; }
  function plan(){ kill(); forget(); msg=""; ask=false; R.ph="plan"; paint(); api.toTop(); }
  function toPart(i){ kill(); forget(); msg=""; ask=false; R.i=i; R.ph="ask"; R.s=0; R.k={}; R.tip=0; paint(); api.toTop(); }

  /* ---------- Uhr ---------- */
  function tick(ph){ R.ph=ph; R.s=0; R.t0=Date.now(); paint(); awake(true); clearInterval(tmr); tmr=setInterval(function(){ if(!R||R.ph!==ph){ clearInterval(tmr); return; } R.s=Math.floor((Date.now()-R.t0)/1000); clock(); if(rec&&R.s>=MAXREC) stopRec(); },250); }
  function startRun(){ R.i=0; R.t=[]; R.at=0; R.tip=0; R.q={}; tick("run"); api.toTop(); }
  function planned(n){ return D.parts.slice(0,n).reduce(function(a,p){ return a+p.s; },0); }
  function clock(){ var run=R.ph==="run", b=stage.querySelector(".fg-time b"), i=stage.querySelector(".fg-bar i"), n=stage.querySelector(".fg-note"), g=part().s, s=run?R.s-R.at:R.s; if(!b) return;
    b.textContent=mm(R.s); b.classList.toggle("vt-over",run&&R.s>LIMIT); i.style.width=Math.min(100,s/g*100)+"%"; var t=run?runNote(s,g):s<g*.6?"Zielzeit für diesen Teil: "+mm(g)+".":s<=g*1.25?"Gute Länge für diesen Teil.":"Das ist länger als geplant. Komm zum Schluss."; if(n.textContent!==t) n.textContent=t; }
  function runNote(s,g){ if(R.s>LIMIT) return "15 Minuten sind vorbei. In der Prüfung kann der Ausschuss jetzt abbrechen."; var d=R.s-planned(R.i+1);
    return "Dieser Teil: geplant "+mm(g)+(d>30?". Du liegst etwa "+Math.round(d/30)/2+" Min. hinter dem Plan.":s>g?". Zeit für die nächste Folie.":".").replace(/(\d)\.(\d)/g,"$1,$2"); }
  function step(){ R.t.push(R.s-R.at); R.at=R.s; if(R.i<7){ R.i++; R.tip=0; paint(); api.toTop(); return; }
    clearInterval(tmr); tmr=0; awake(false); R.ph="end"; fresh(); if(!obj(P.r[C.id])) P.r[C.id]={}; P.r[C.id][Date.now()]=R.s; runs(C.id).slice(10).forEach(function(x){ delete P.r[C.id][x[0]]; }); write(KEY,P); stopRec(); paint(); api.toTop(); }
  function fin(){ clearInterval(tmr); tmr=0; awake(false); R.ph="check"; R.k={}; mark(part().id,1); stopRec(); paint(); api.toTop(); }

  /* ---------- Zeichnen ---------- */
  function head(){ var ph=R.ph; return '<div class="px-top"><span class="px-badge px-tag">Präsentation · '+esc(C.profile)+'</span>'+(ph==="plan"||ph==="end"||ph==="pre"?"":'<span class="px-badge">Teil '+(R.i+1)+' von 8</span>')
    +'<div class="px-tools"><button type="button" class="px-btn" data-vt="de" aria-pressed="'+(S.de?"true":"false")+'">'+(S.de?"Deutsch ausblenden":"Deutsch einblenden")+'</button>'+api.fullBtn()+'</div></div>'; }
  function sheet(){ var f=FACTS[C.id]; if(C.own||!f) return ""; return '<details class="fp-intro"><summary>Projektblatt: alle Angaben zu diesem Projekt</summary><div class="fp-scroll"><table class="fp-t"><tbody>'+f.map(function(x){ return '<tr><th scope="row">'+both(x[0])+'</th><td>'+both(x[1])+'</td></tr>'; }).join("")+'</tbody></table></div></details>'; }
  function card(i){ var s=slide(i), t=C.own&&i===0?title():""; return '<div class="vt-s" lang="en"><b>'+esc(t||s.h)+'</b><ul>'+s.b.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>'+(C.own?'<small lang="de">Das gehört auf deine Folie.</small>':'')+'</div>'; }
  function mine(k){ var n=note(k); return n?'<div class="vt-c"><b>Deine Stichworte</b>'+esc(n)+'</div>':''; }
  function phr(p){ return '<ul class="fg-phr">'+p.p.map(function(x){ return '<li><b lang="en">'+esc(x[0])+'</b> = '+esc(x[1])+'</li>'; }).join("")+'</ul>'; }
  function time(){ return '<div class="fg-time"><b>'+mm(R.s)+'</b><span class="fg-bar" aria-hidden="true"><i></i></span>'+(rec?'<span class="fg-rec">● Aufnahme</span>':'')+'</div><p class="px-info fg-note"></p>'; }
  function confirm(t){ return ask?'<div class="px-confirm"><p>'+t+'</p>'+btn("yes","Ja, abbrechen",1)+btn("no","Weiter präsentieren")+'</div>':''; }
  function paint(){
    var h=head(), ph=R.ph, p=part(), s=slide(R.i);
    if(ph==="plan"){ var any=false;
      h+='<h2 class="fp-h">'+(C.own&&title()?esc(title()):both(C.name))+'</h2><p class="px-info">Acht Teile, zusammen 14 Minuten. So bleibt eine Minute Reserve. '+(C.own?'Schreib zu jedem Teil kurze Stichworte auf Englisch. Sie bleiben in diesem Browser und erscheinen beim Üben neben deiner Folie.':'Du spielst die Person, die dieses Projekt gemacht hat. Übe zuerst einzelne Teile, dann den ganzen Vortrag.')+'</p>'+(C.own?'<label class="fg-title">Titel deines Projekts (freiwillig, bleibt in diesem Browser)<input class="fp-in" data-vtt maxlength="120" autocomplete="off" value="'+esc(title())+'"></label>':'')+sheet()+'<ol class="vt-pl">'
       +D.parts.map(function(x,i){ var d=done(C.id,x.id), n=note(x.id); if(n) any=true; return '<li><div class="vt-row"><span>'+(i+1)+'. '+both(x.t)+'<small>'+mm(x.s)+' Minuten · '+(d===2?"vollständig":d?"geübt, noch nicht vollständig":"noch nicht geübt")+'</small></span><button type="button" class="px-btn" data-vtp="'+i+'">Teil üben</button></div>'
         +'<details class="vt-n"'+(C.own?" open":"")+'><summary>'+(n?"Meine Stichworte ansehen":"Meine Stichworte schreiben")+'</summary><textarea class="fp-in" rows="3" lang="en" maxlength="1500" spellcheck="false" data-vtn="'+x.id+'" aria-label="Stichworte zu Teil '+(i+1)+'" placeholder="'+esc(slide(i).b.join(" · "))+'">'+esc(n)+'</textarea></details></li>'; }).join("")+'</ol>'
       +'<div class="px-nav">'+btn("home","Zur Übersicht")+btn("copy","Gliederung kopieren")+(any?btn("wipe","Stichworte löschen"):"")+'<span class="px-sp"></span>'+btn("pre","Ganzen Vortrag halten",1)+'</div>'; }
    else if(ph==="pre") h+='<h2 class="fp-h">Der ganze Vortrag</h2><p>Steh auf, wenn du kannst. Die Uhr läuft ohne Pause durch alle acht Folien. Du schaltest selbst weiter, mit der Schaltfläche oder der Pfeiltaste nach rechts.</p><ul><li>Ziel: 12 bis 15 Minuten. Die Beispieltexte sind kürzer, ergänze deshalb eigene Einzelheiten.</li><li>Sag am Anfang, für wen dein Vortrag ist, zum Beispiel für die Geschäftsleitung. Der Prüfungsausschuss selbst zählt nicht als Zielgruppe.</li><li>Lies nicht ab. Sprich frei mit den Stichworten auf der Folie.</li></ul>'+sheet()+'<div class="px-nav">'+btn("plan2","Zur Gliederung")+'<span class="px-sp"></span>'+btn("run",S.rec&&MIC?"Vortrag aufnehmen":"Vortrag starten",1)+'</div>';
    else if(ph==="ask"||ph==="talk"){
      h+='<h2 class="fp-h">'+both(p.t)+'</h2>'+(ph==="talk"?time():"")+card(R.i)+mine(p.id)+(ph==="ask"?'<p class="px-info"><b>Das gehört in diesen Teil:</b></p><ul>'+p.k.map(function(k){ return '<li>'+both(k)+'</li>'; }).join("")+'</ul>':"")+(R.tip||ph==="ask"?phr(p):"")
       +'<div class="fg-row">'+(ph==="ask"?btn("talk",(S.rec&&MIC?"Teil aufnehmen":"Teil sprechen")+" (Ziel "+mm(p.s)+")",1):btn("fin","Fertig: Teil prüfen",1)+(R.tip?"":btn("tip","Redemittel anzeigen")))+'</div>'+(ph==="ask"?sheet():"")+'<div class="px-nav">'+btn("plan2","Zur Gliederung")+'</div>'; }
    else if(ph==="check"){
      h+='<h2 class="fp-h">'+both(p.t)+'</h2><p class="px-info">Deine Zeit: <b>'+mm(R.s)+'</b>, Ziel: '+mm(p.s)+'.</p><div class="fg-aubox">'+player()+'</div>'
       +'<fieldset class="fg-k"><legend>Was hast du genannt?</legend>'+p.k.map(function(k,j){ return '<label><input type="checkbox" data-vtk="'+j+'"'+(R.k[j]?" checked":"")+'><span>'+both(k)+'</span></label>'; }).join("")+'</fieldset>'
       +'<div class="fp-sol"><b>'+(C.own?"Gerüst: Ergänze deine Angaben":"Beispieltext (kürzer als die Zielzeit)")+'</b><div>'+both(s.a)+'</div></div>'+(TTS&&!C.own?'<div class="fg-row">'+btn("say","Beispieltext anhören")+btn("hush","Stopp")+'</div>':'')
       +(s.m.length?'<p class="px-info"><b>Das kannst du ergänzen:</b></p><ul>'+s.m.map(function(m){ return '<li>'+both(m)+'</li>'; }).join("")+'</ul>':'')+phr(p)
       +'<div class="px-nav">'+btn("again","Teil noch einmal sprechen")+btn("plan2","Zur Gliederung")+'<span class="px-sp"></span>'+(R.i<7?btn("nextp","Nächster Teil →",1):btn("pre","Ganzen Vortrag halten",1))+'</div>'; }
    else if(ph==="run") h+=time()+confirm("Vortrag wirklich abbrechen? Die Zeit wird dann nicht gespeichert.")+card(R.i)+mine(p.id)+(R.tip?phr(p):"")+'<div class="px-nav">'+btn("stop","Abbrechen")+(R.tip?"":btn("tip","Redemittel anzeigen"))+'<span class="px-sp"></span>'+btn("step",R.i<7?"Nächste Folie →":"Vortrag beenden",1)+'</div>';
    else { var t=R.s, v=t<600?["Das war noch deutlich zu kurz","Ergänze in jedem Teil Beispiele, Gründe und Zahlen."]:t<720?["Fast lang genug","Mit ein paar zusätzlichen Einzelheiten kommst du auf 12 bis 15 Minuten."]:t<=LIMIT?["Gute Länge","Du liegst zwischen 12 und 15 Minuten."]:["Das war zu lang","Nach 15 Minuten kann der Prüfungsausschuss abbrechen. Kürze die Teile, die viel länger als geplant waren."];
      h+='<h2 class="fp-h">'+v[0]+': '+mm(t)+' Minuten</h2><p>'+v[1]+'</p><div class="fg-aubox">'+player()+'</div><table class="vt-tab"><thead><tr><th scope="col">Teil</th><th scope="col">Geplant</th><th scope="col">Gesprochen</th></tr></thead><tbody>'
       +D.parts.map(function(x,i){ return '<tr><th scope="row">'+(i+1)+'. '+both(x.t)+'</th><td>'+mm(x.s)+'</td><td'+(R.t[i]>x.s*1.5?' class="vt-over"':'')+'>'+mm(R.t[i])+'</td></tr>'; }).join("")+'</tbody><tfoot><tr><th scope="row">Zusammen</th><td>'+mm(planned(8))+'</td><td>'+mm(t)+'</td></tr></tfoot></table>'
       +'<fieldset class="fg-k"><legend>Schätze dich selbst ein</legend>'+SELF.map(function(x,j){ return '<label><input type="checkbox" data-vtq="'+j+'"'+(R.q[j]?" checked":"")+'><span>'+x+'</span></label>'; }).join("")+'</fieldset><p class="px-keys">Das ist deine eigene Einschätzung, keine Note. Üb danach das Fachgespräch zum selben Projekt.</p>'
       +'<div class="px-nav">'+btn("home","Zur Übersicht")+btn("plan2","Zur Gliederung")+'<span class="px-sp"></span>'+btn("pre","Noch einmal halten",1)+'</div>'; }
    h+='<p class="fp-msg" role="alert">'+esc(msg)+'</p>'; stage.innerHTML=h;
    if(ph==="end") api.room("done",{title:"Projektpräsentation",ok:8,n:8}); else api.room("train",{title:"Projektpräsentation",topic:"Präsentation · "+C.profile,i:R.i,n:8});
    if(ph==="talk"||ph==="run") clock();
  }
  function plain(){ return (title()||C.name[0])+"\n\n"+D.parts.map(function(p,i){ var s=slide(i), n=note(p.id); return (i+1)+". "+p.t[0]+" ("+mm(p.s)+")\n"+(C.own?"":"Slide: "+s.h+"\n")+(n?n:s.b.map(function(b){ return "- "+b; }).join("\n")); }).join("\n\n"); }

  /* ---------- Bedienung: true = erledigt ---------- */
  function click(e){
    var t=e.target, b=t.closest("[data-vtc]"); if(b&&!R){ S.id=b.getAttribute("data-vtc"); write(KEY2,S); b.closest(".vt-box").outerHTML=html(); var n=stage.querySelector('[data-vtc="'+S.id+'"]'); if(n) n.focus({preventScroll:true}); return true; }
    b=t.closest("[data-vtp]"); if(b&&R){ toPart(+b.getAttribute("data-vtp")); return true; }
    b=t.closest("[data-vt]"); if(!b||b.disabled) return !!(R&&t.closest(".fg-k,.vt-n,.fg-title"))||!!t.closest(".vt-box .fg-opt"); var a=b.getAttribute("data-vt");
    if(a==="plan"){ open(); return true; } if(!R) return true;
    if(a==="de"){ S.de=S.de?0:1; write(KEY2,S); paint(); var d=stage.querySelector('[data-vt="de"]'); if(d) d.focus({preventScroll:true}); }
    else if(a==="home"){ leave(); api.home(); } else if(a==="plan2") plan();
    else if(a==="pre"){ kill(); forget(); msg=""; R.ph="pre"; R.i=0; paint(); api.toTop(); }
    else if(a==="run") mic(startRun); else if(a==="talk") mic(function(){ R.tip=0; tick("talk"); });
    else if(a==="fin") fin(); else if(a==="step") step(); else if(a==="tip"){ R.tip=1; paint(); }
    else if(a==="again") toPart(R.i); else if(a==="nextp") toPart(R.i+1);
    else if(a==="stop"){ ask=true; paint(); var c=stage.querySelector('[data-vt="no"]'); if(c) c.focus({preventScroll:true}); } else if(a==="no"){ ask=false; paint(); } else if(a==="yes") plan();
    else if(a==="say") say(slide(R.i).a[0]); else if(a==="hush") hush();
    else if(a==="copy"){ try{ navigator.clipboard.writeText(plain()).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    else if(a==="wipe"){ if(b.getAttribute("data-sure")){ N=read(KEYN); delete N[C.id]; write(KEYN,N); paint(); } else { b.setAttribute("data-sure","1"); b.textContent="Wirklich alle Stichworte löschen?"; } }
    return true;
  }
  function input(e){ var t=e.target, k; if(!t.hasAttribute) return false;
    if(t.hasAttribute("data-vtr")){ S.rec=t.checked?1:0; write(KEY2,S); return true; }
    if(t.hasAttribute("data-vtt")){ try{ localStorage.setItem(KEYT,t.value.slice(0,120)); }catch(x){} return true; }
    if(t.hasAttribute("data-vtn")){ if(R&&!setNote(t.getAttribute("data-vtn"),t.value)){ var m=stage.querySelector(".fp-msg"); if(m) m.textContent="Deine Stichworte können in diesem Browser nicht gespeichert werden. Kopiere die Gliederung, bevor du gehst."; } return true; }
    if(t.hasAttribute("data-vtq")){ if(R) R.q[t.getAttribute("data-vtq")]=t.checked?1:0; return true; }
    if(t.hasAttribute("data-vtk")){ if(R){ R.k[t.getAttribute("data-vtk")]=t.checked?1:0; k=part().k.every(function(_,j){ return R.k[j]; }); mark(part().id,k?2:1); } return true; }
    return false; }
  document.addEventListener("keydown",function(e){ if(!R||R.ph!=="run"||ask||e.repeat||e.altKey||e.ctrlKey||e.metaKey||!api.onPage()||(e.key!=="ArrowRight"&&e.key!=="PageDown")) return; if(R.i<7){ e.preventDefault(); step(); } });
  document.addEventListener("visibilitychange",function(){ if(!document.hidden&&R&&(R.ph==="run"||R.ph==="talk")) awake(true); });
  var ready=fetch("vortrag/index.json",{cache:"no-cache"}).then(function(r){ return r.ok?r.json():null; }).then(function(d){ LIST=d&&Array.isArray(d.list)?d.list:[]; },function(){});
  return {ready:ready,html:html,on:function(){ return !!R; },leave:leave,save:function(){},click:click,input:input};
}
window.GWVortrag={create:create};
})();
