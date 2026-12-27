(function(){
"use strict";
/* Fallprüfung: zusammenhängender Fall mit vier Aufgaben, 90 Minuten, 100 Punkten (Teil des Prüfungstrainers, Seite #pruefung).
   prexam.js ruft window.GWCase.create(api) auf und zeigt html() auf der Startseite; ohne diese Datei läuft der Trainer wie bisher.
   Fälle: faelle/index.json (Liste) und faelle/<id>.json. Texte sind Paare [Englisch, Deutsch]. Neuer Fall: Datei anlegen, in die Liste eintragen.
   Aufgabenarten: text (offen; rub = Kriterien mit Punkten), num (f = Felder; a = richtige Werte, tol = Toleranz, txt = Texteingabe), sel (o = Auswahl, f[].a = Index).
   Ablauf: work (bearbeiten) -> mark (mit Musterlösung selbst bewerten; num und sel sind vorbewertet) -> done (Ergebnis).
   Speicher: pxCase1 = ein Fall mit Antworten, Punkten und Restzeit. */
var KEY="pxCase1", X="#xExam ";
var CSS=""
+X+".px-case{grid-column:1/-1}"+X+".px-case .px-btn{width:auto}"+X+".px-case .fp-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}"
+X+".fp-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:0 0 16px}"
+X+".fp-tab{min-height:52px;padding:6px 10px;border:1px solid #A9ABA1;border-radius:4px;background:var(--bg);color:var(--text);font:600 15px/1.3 var(--display);text-align:left;cursor:pointer}"
+X+".fp-tab small{display:block;font:500 13px/1.3 var(--body);color:var(--muted)}"+X+".fp-tab:hover{border-color:var(--accent)}"
+X+".fp-tab[aria-current=true]{background:var(--accent);border-color:var(--accent);color:#fff}"+X+".fp-tab[aria-current=true] small{color:#fff}"
+X+".fp-h{font:600 22px/1.3 var(--display);margin:0 0 4px;color:var(--text)}"
+X+".fp-de{display:block;margin-top:3px;color:var(--muted);font-size:.93em;font-weight:400}"
+X+".fp-intro{margin:0 0 16px;padding:12px 16px;border:1px solid var(--line);background:var(--bg);border-radius:4px;font-size:16px}"+X+".fp-intro p{margin:0 0 8px}"+X+".fp-intro p:last-child{margin:0}"
+X+".fp-intro summary{cursor:pointer;font-weight:600}"+X+".fp-intro[open] summary{margin-bottom:8px}"
+X+".fp-item{padding:18px 0;border-top:1px solid #A9ABA1}"
+X+".fp-q{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:0 8px;margin:0 0 12px;font:500 17px/1.5 var(--body);color:var(--text)}"+X+".fp-q>b{font-family:var(--display)}"+X+".fp-q>i{font:500 14px/1.8 var(--body);color:var(--muted);white-space:nowrap}"
+X+".fp-body{margin-left:42px}"
+X+".fp-scroll{overflow-x:auto;margin:0 0 12px}"
+X+".fp-t{border-collapse:collapse;font-size:15.5px;min-width:min(100%,420px);background:var(--bg)}"+X+".fp-t th,"+X+".fp-t td{border:1px solid #A9ABA1;padding:6px 12px;text-align:left;vertical-align:top}"+X+".fp-t th{background:var(--surface2);font-weight:600}"
+X+".fp-pre{margin:0 0 12px;padding:12px 14px;background:#22241F;color:#F2F3EE;border-radius:4px;font:400 14px/1.5 var(--mono);overflow-x:auto;white-space:pre}"
+X+".fp-list{margin:0 0 12px;padding:10px 14px 10px 32px;background:#FFF6CF;border-radius:2px;font-size:16px;box-shadow:0 2px 5px rgba(0,0,0,.18)}"
+X+"textarea.fp-in{display:block;width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #85877D;border-radius:3px;background:#fff;color:#1F3A93;font:400 17px/1.55 var(--body);resize:vertical}"
+X+".fp-in:focus{outline:2px solid var(--accent);outline-offset:1px}"
+X+".fp-f{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:6px 16px;align-items:center;padding:7px 0;font-size:16px}"
+X+".fp-f span.fp-u{display:flex;align-items:center;gap:8px}"
+X+"input.fp-in,"+X+"select.fp-in{flex:1 1 auto;min-width:0;width:100%;height:44px;box-sizing:border-box;padding:0 10px;border:1px solid #85877D;border-radius:3px;background:#fff;color:#1F3A93;font:500 16.5px var(--body)}"
+X+".fp-wc{margin:6px 0 0;font-size:14px;color:var(--muted)}"
+X+".fp-ans{margin:0 0 12px;padding:10px 14px;border-left:3px solid #1F3A93;background:#fff;color:#1F3A93;font-size:16.5px;white-space:pre-wrap;overflow-wrap:anywhere}"+X+".fp-ans.fp-none{color:var(--muted);border-color:#A9ABA1}"
+X+".fp-sol{margin:0 0 14px;padding:12px 14px;background:#E3F3E8;border-radius:4px;font-size:16px}"+X+".fp-sol>b{display:block;margin-bottom:4px}"+X+".fp-sol div{white-space:pre-wrap;overflow-wrap:anywhere}"
+X+".fp-c{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 16px;align-items:center;padding:9px 0;border-top:1px solid var(--line);font-size:16px}"+X+".fp-c.fp-miss{box-shadow:-10px 0 0 -6px #B3261E}"
+X+".fp-c small{display:block;font-size:14.5px;color:var(--muted);overflow-wrap:anywhere}"
+X+".fp-pts{display:flex;gap:4px}"+X+".fp-pts button{min-width:44px;height:44px;padding:0 8px;border:1px solid #85877D;border-radius:3px;background:#fff;color:var(--text);font:600 15.5px var(--mono);cursor:pointer}"+X+".fp-pts button:hover{border-color:var(--accent)}"
+X+".fp-pts button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}"
+X+".fp-msg{margin:12px 0 0;font-size:15.5px;color:#B3261E}"+X+".fp-msg:empty{display:none}"
+X+".fp-terms{columns:2;column-gap:32px;margin:0;padding:0;list-style:none;font-size:16px}"+X+".fp-terms li{break-inside:avoid;padding:4px 0}"
+"@media (max-width:640px){"+X+".fp-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}"+X+".fp-body{margin-left:0}"+X+".fp-q{grid-template-columns:28px minmax(0,1fr)}"+X+".fp-q>i{grid-column:2}"+X+".fp-f,"+X+".fp-c{grid-template-columns:1fr}"+X+".fp-terms{columns:1}}";

function create(api){
  var LIST=[], DATA={}, C=null, R=null, tmr=0, ask=false, dropAsk=false, msg="", busy=false, saveT=0;
  var esc=api.esc, stage=api.stage;
  if(!document.getElementById("fpCss")){ var st=document.createElement("style"); st.id="fpCss"; st.textContent=CSS; document.head.appendChild(st); }

  /* ---------- Speicher ---------- */
  function read(){ try{ var r=JSON.parse(localStorage.getItem(KEY)||"null"); return r&&r.v===1&&r.a&&typeof r.a==="object"&&r.m&&typeof r.m==="object"&&/^(work|mark|done)$/.test(r.ph)&&LIST.some(function(c){ return c.id===r.id; })?r:null; }catch(e){ return null; } }
  function save(){ clearTimeout(saveT); saveT=0; if(!R) return; R.ts=Date.now(); try{ localStorage.setItem(KEY,JSON.stringify(R)); }catch(e){} }
  function soon(){ if(!saveT) saveT=setTimeout(save,700); }
  function drop(){ try{ localStorage.removeItem(KEY); }catch(e){} }

  /* ---------- Texte: Englisch, darunter auf Wunsch Deutsch ---------- */
  function en(t){ return Array.isArray(t)?t[0]:t; }
  function both(t){ if(!Array.isArray(t)) return esc(t); return '<span lang="en">'+esc(t[0])+'</span>'+(R.de&&t[1]!==t[0]?'<span class="fp-de" lang="de">'+esc(t[1])+'</span>':''); }
  function optText(t){ return Array.isArray(t)?t[0]+(R.de&&t[1]!==t[0]?" ("+t[1]+")":""):t; }
  function pt(n){ return String(n).replace(".",","); }
  function thou(n){ var p=(n%1?(+n).toFixed(2):String(n)).split("."); p[0]=p[0].replace(/\B(?=(\d{3})+$)/g,","); return p.join("."); }
  function pts(n){ return pt(n)+(n===1?" Punkt":" Punkte"); }
  function items(){ var o=[]; C.tasks.forEach(function(t,k){ t.items.forEach(function(i){ o.push({i:i,k:k}); }); }); return o; }
  function crits(i){ return i.rub||i.f; }

  /* ---------- Antworten prüfen ---------- */
  /* 1.234,50 und 1,234.50 sind beide richtig; bei „1.234“ gelten beide Lesarten */
  function numbers(s){
    s=String(s==null?"":s).trim().replace(/[\s\u00a0\u202f'’]/g,"").replace(/^(€|EUR)/i,"").replace(/(€|EUR|kWh|MB|GB|TB|%)$/i,"").replace(/,-+$/,"");
    if(!/^[-+]?\d[\d.,]*$/.test(s)) return [];
    var d=s.lastIndexOf("."), c=s.lastIndexOf(","), out=[];
    if(d>=0&&c>=0){ var dec=d>c?".":",", th=d>c?",":"."; if(s.split(dec).length>2) return []; out.push(parseFloat(s.split(th).join("").replace(dec,"."))); }
    else if(d<0&&c<0) out.push(parseFloat(s));
    else { var ch=d>=0?".":",", p=s.split(ch); if(p.length===2) out.push(parseFloat(p[0]+"."+p[1])); if(p.slice(1).every(function(x){ return x.length===3; })) out.push(parseFloat(p.join(""))); }
    return out.filter(isFinite);
  }
  function right(i,f,v){
    if(v==null||v==="") return false;
    if(i.type==="sel") return +v===f.a;
    if(f.txt){ var s=String(v).toLowerCase().replace(/\s+/g,""); return f.a.some(function(a){ return a===s; }); }
    return numbers(v).some(function(n){ return f.a.some(function(a){ return Math.abs(n-a)<=(f.tol||0)+1e-9; }); });
  }
  function filled(i){ var a=R.a[i.id]; return i.type==="text"?!!String(a||"").trim():(Array.isArray(a)&&a.some(function(x){ return String(x==null?"":x).trim()!==""; })); }
  function preMark(){ items().forEach(function(o){ var i=o.i, a=R.a[i.id];
    R.m[i.id]=crits(i).map(function(f,k){ if(i.type==="text") return filled(i)?null:0; return right(i,f,a&&a[k])?f.p:0; }); }); }
  function sum(i){ return (R.m[i.id]||[]).reduce(function(s,x){ return s+(+x||0); },0); }
  function taskSum(k){ return C.tasks[k].items.reduce(function(s,i){ return s+sum(i); },0); }
  function total(){ return C.tasks.reduce(function(s,_,k){ return s+taskSum(k); },0); }
  function openMarks(k){ var n=0; C.tasks[k].items.forEach(function(i){ (R.m[i.id]||[]).forEach(function(x){ if(x==null) n++; }); }); return n; }

  /* ---------- Startseite ---------- */
  function html(){
    if(!LIST.length) return ""; var r=read(), c=LIST.filter(function(x){ return r?x.id===r.id:true; })[0], h;
    h='<div class="px-mode px-case"><h2>Fallprüfung: ein ganzer Fall mit offenen Aufgaben</h2>'
     +'<p><b style="color:var(--text)" lang="en">'+esc(c.name[0])+'</b> ('+esc(c.profile)+', '+c.min+' Minuten, 100 Punkte). Vier zusammenhängende Aufgaben: rechnen, begründen, Fehler suchen und eine E-Mail schreiben. Die Aufgaben sind auf Englisch, eine deutsche Fassung kannst du einblenden. Danach bewertest du deine Antworten mit Musterlösung und Punkteplan.</p><div class="fp-row">';
    if(r&&r.ph==="work") h+=btn("fpResume","Fallprüfung fortsetzen (noch "+api.mmss(r.left)+")",1);
    else if(r&&r.ph==="mark") h+=btn("fpResume","Bewertung fortsetzen",1);
    else h+=btn("fpStart",r?"Fall neu starten":"Fallprüfung starten",1)+(r?btn("fpResume","Letztes Ergebnis ansehen"):"");
    if(r&&r.ph!=="done") h+=btn("fpDrop",dropAsk?"Wirklich alle Antworten löschen?":"Verwerfen");
    return h+'</div></div>';
  }
  function btn(a,t,go,dis){ return '<button type="button" class="px-btn'+(go?" px-go":"")+'" data-fp="'+a+'"'+(dis?" disabled":"")+'>'+esc(t)+'</button>'; }

  function open(id,fn){
    if(busy) return; busy=true; api.loading("Der Fall wird geladen …");
    (DATA[id]?Promise.resolve(DATA[id]):fetch("faelle/"+encodeURIComponent(id)+".json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(id); return r.json(); }))
      .then(function(d){ busy=false; DATA[id]=d; if(!api.onPage()) return; C=d; ask=false; msg=""; fn(); },function(){ busy=false; api.fail(); });
  }
  function start(){ var id=LIST[0].id; open(id,function(){ R={v:1,id:id,ph:"work",t:0,de:0,left:C.min*60,total:C.min*60,a:{},m:{},ts:0}; save(); paint(); clock(); api.toTop(); }); }
  function resume(){ var r=read(); if(!r){ api.home(); return; } open(r.id,function(){ R=r; R.t=Math.min(C.tasks.length-1,Math.max(0,R.t|0)); R.left=Math.max(1,+R.left||1); paint(); if(R.ph==="work") clock(); api.toTop(); }); }
  function clock(){ clearInterval(tmr); tmr=setInterval(function(){
    if(!R||R.ph!=="work") return stop(); R.left--;
    var c=stage.querySelector("#pxClock"); if(c){ c.textContent=api.mmss(R.left); c.classList.toggle("px-low",R.left<=300); }
    if(R.left%10===0) save(); if(R.left<=0) handIn(true);
  },1000); }
  function stop(){ clearInterval(tmr); tmr=0; }
  function leave(){ if(!R) return; stop(); save(); R=null; C=null; }
  function handIn(late){ stop(); R.ph="mark"; R.late=late?1:0; R.t=0; ask=false; preMark(); save(); paint(); api.toTop(); }

  /* ---------- Zeichnen ---------- */
  function material(m){
    if(m.pre) return '<pre class="fp-pre" tabindex="0">'+esc(m.pre)+'</pre>';
    if(m.list) return '<ul class="fp-list">'+m.list.map(function(x){ return '<li>'+both(x)+'</li>'; }).join("")+'</ul>';
    return '<div class="fp-scroll"><table class="fp-t"><thead><tr>'+m.head.map(function(x){ return '<th scope="col">'+both(x)+'</th>'; }).join("")+'</tr></thead><tbody>'
      +m.rows.map(function(r){ return '<tr>'+r.map(function(x,k){ return k?'<td>'+both(x)+'</td>':'<th scope="row">'+both(x)+'</th>'; }).join("")+'</tr>'; }).join("")+'</tbody></table></div>';
  }
  function head(tag,right){
    return '<div class="px-top"><span class="px-badge px-tag">'+tag+'</span>'+(right||"")+'<div class="px-tools"><button type="button" class="px-btn" data-fp="fpDe" aria-pressed="'+(R.de?"true":"false")+'">'+(R.de?"Deutsch ausblenden":"Deutsch einblenden")+'</button>'+api.fullBtn()
      +(R.ph==="work"?'<button type="button" class="px-btn px-warn" data-fp="fpAsk">Prüfung abgeben</button>':"")+'</div></div>';
  }
  function tabInfo(k){ var t=C.tasks[k], p=t.items.reduce(function(s,i){ return s+i.p; },0);
    if(R.ph==="work") return t.items.filter(filled).length+" von "+t.items.length+" bearbeitet";
    if(R.ph==="mark"){ var o=openMarks(k); return o?o+" noch offen":pt(taskSum(k))+" von "+p+" Punkten"; }
    return pt(taskSum(k))+" von "+p+" Punkten"; }
  function tabs(){ return '<nav class="fp-tabs" aria-label="Aufgaben">'+C.tasks.map(function(_,k){ return '<button type="button" class="fp-tab" data-fpt="'+k+'" aria-current="'+(k===R.t?"true":"false")+'">Aufgabe '+(k+1)+'<small>'+tabInfo(k)+'</small></button>'; }).join("")+'</nav>'; }
  function prompt(i){ return '<div class="fp-q"><b>'+esc(i.id.slice(1))+')</b><div>'+both(i.q)+'</div><i>'+pts(i.p)+'</i></div>'; }
  function wcText(i,s){ var n=(String(s||"").match(/\S+/g)||[]).length; return n+(n===1?" Wort":" Wörter")+" (Ziel: "+i.wc[0]+" bis "+i.wc[1]+")"; }
  function inputs(i){
    var a=R.a[i.id];
    if(i.type==="text") return '<textarea class="fp-in" data-in="'+i.id+'" rows="'+(i.rows||4)+'" lang="en" spellcheck="false" aria-label="Antwort '+i.id+'">'+esc(a||"")+'</textarea>'+(i.wc?'<p class="fp-wc" data-wc="'+i.id+'">'+wcText(i,a)+'</p>':'');
    return i.f.map(function(f,k){ var v=a&&a[k]!=null?String(a[k]):"", c;
      if(i.type==="sel") c='<select class="fp-in" data-in="'+i.id+'" data-k="'+k+'"><option value="">Bitte wählen</option>'+i.o.map(function(o,j){ return '<option value="'+j+'"'+(v===String(j)?" selected":"")+'>'+esc(optText(o))+'</option>'; }).join("")+'</select>';
      else c='<input class="fp-in" data-in="'+i.id+'" data-k="'+k+'" inputmode="'+(f.txt?"text":"decimal")+'" autocomplete="off" value="'+esc(v)+'">'+(f.u?'<span>'+esc(f.u)+'</span>':'');
      return '<label class="fp-f"><span>'+both(f.l)+'</span><span class="fp-u">'+c+'</span></label>'; }).join("");
  }
  function given(i,k){ var a=R.a[i.id], v=a&&a[k]!=null?String(a[k]).trim():""; if(v==="") return ""; return i.type==="sel"?optText(i.o[+v]):v+(i.f[k].u?" "+i.f[k].u:""); }
  function wanted(i,k){ var f=i.f[k]; return i.type==="sel"?optText(i.o[f.a]):f.txt?f.a[0]:thou(f.a[0])+(f.u?" "+f.u:""); }
  function review(i){
    var lock=R.ph==="done", h="";
    if(i.type==="text") h+=filled(i)?'<div class="fp-ans">'+esc(R.a[i.id])+'</div>':'<div class="fp-ans fp-none">Keine Antwort</div>';
    h+='<div class="fp-sol"><b>'+(i.type==="text"?"Musterlösung":"Lösungsweg")+'</b><div>'+both(i.sol)+'</div></div>';
    crits(i).forEach(function(c,k){ var m=R.m[i.id][k], steps=c.s||(c.p>=1?[0,c.p/2,c.p]:[0,c.p]), g=i.type==="text"?"":given(i,k);
      h+='<div class="fp-c'+(m==null&&msg?" fp-miss":"")+'"><div>'+both(c.t||c.l)+(i.type==="text"?"":'<small>Deine Antwort: <b>'+esc(g||"keine")+'</b> · Richtig: <b>'+esc(wanted(i,k))+'</b></small>')+'</div>'
       +(lock?'<b>'+pt(m||0)+' von '+c.p+'</b>':'<div class="fp-pts" role="group" aria-label="Punkte">'+steps.map(function(s){ return '<button type="button" data-mk="'+i.id+'" data-k="'+k+'" data-p="'+s+'" aria-pressed="'+(m===s?"true":"false")+'">'+pt(s)+'</button>'; }).join("")+'</div>')+'</div>'; });
    return h;
  }
  function paint(){
    var T=C.tasks[R.t], n=C.tasks.length, h, last=R.t===n-1;
    if(R.ph==="work"){
      h=head("Fallprüfung · "+esc(C.profile),'<span class="px-clock'+(R.left<=300?" px-low":"")+'" id="pxClock" title="Verbleibende Zeit">'+api.mmss(R.left)+'</span>')+tabs()
       +'<details class="fp-intro"'+(R.t===0?" open":"")+'><summary>Ausgangssituation</summary><p><b>'+both(C.name)+'</b></p>'+C.intro.map(function(p){ return '<p>'+both(p)+'</p>'; }).join("")+'<p>Antworte auf Englisch. Kurze, einfache Sätze reichen. Dezimalzahlen gehen mit Punkt oder Komma, ein Taschenrechner ist erlaubt.</p></details>';
    } else if(R.ph==="mark"){
      h=head("Bewertung · "+esc(C.profile),R.late?'<span class="px-badge" style="color:var(--px-bad)">Zeit abgelaufen</span>':"")+tabs()
       +'<div class="fp-intro"><p><b>Jetzt bewertest du deine Antworten.</b> Vergleiche sie mit der Musterlösung und gib für jeden Punkt des Punkteplans Punkte. Andere richtige Antworten zählen genauso. Es geht um den Inhalt, kleine Sprachfehler kosten keine Punkte.</p><p>Rechen- und Auswahlaufgaben sind schon bewertet. War dein Rechenweg richtig und nur das Ergebnis falsch, kannst du dir die halbe Punktzahl geben.</p></div>';
    } else h=result()+tabs();
    h+='<h2 class="fp-h">Aufgabe '+(R.t+1)+': '+both(T.t)+'</h2>';
    T.items.forEach(function(i){ h+='<section class="fp-item">'+prompt(i)+'<div class="fp-body">'+(i.mat||[]).map(material).join("")+(R.ph==="work"?inputs(i):review(i))+'</div></section>'; });
    h+='<div class="px-nav">'+(R.t?btn("fpPrev","← Aufgabe "+R.t):"")+'<span class="px-sp"></span>'
     +(!last?btn("fpNext","Aufgabe "+(R.t+2)+" →",1):R.ph==="work"?btn("fpAsk","Prüfung abgeben",1):R.ph==="mark"?btn("fpDone","Ergebnis anzeigen",1):btn("fpHome","Zur Übersicht",1))+'</div><p class="fp-msg" role="alert">'+esc(msg)+'</p>';
    if(R.ph==="work"&&ask){ var o=items().filter(function(x){ return !filled(x.i); }).length;
      h+='<div class="px-confirm" role="alertdialog" aria-label="Prüfung abgeben"><p><b>Prüfung wirklich abgeben?</b> '+(o?o+(o===1?" Teilaufgabe ist":" Teilaufgaben sind")+' noch leer. ':'Alle Teilaufgaben sind bearbeitet. ')+'Danach siehst du die Lösungen und kannst deine Antworten nicht mehr ändern.</p><div style="display:flex;gap:10px;flex-wrap:wrap">'+btn("fpYes","Ja, abgeben",1)+btn("fpNo","Weiter bearbeiten")+'</div></div>'; }
    if(R.ph==="work") h+='<p class="px-keys">Deine Antworten werden laufend in diesem Browser gespeichert. Wenn du die Seite verlässt, hält die Uhr an.</p>';
    stage.innerHTML=h;
    api.room(R.ph==="done"?"result":R.ph==="mark"?"done":"exam",R.ph==="work"?{name:"Fallprüfung "+C.profile,left:R.left,done:items().filter(function(x){ return filled(x.i); }).length,n:items().length}:{name:"Fallprüfung "+C.profile,title:"Fallprüfung "+C.profile,pct:Math.round(total()),ok:pt(total()),n:100});
  }
  function result(){
    var p=Math.round(total()), g=api.grade(p), pass=p>=50;
    return head("Ergebnis · Fallprüfung "+esc(C.profile),R.late?'<span class="px-badge" style="color:var(--px-bad)">Zeit abgelaufen</span>':"")
     +'<div class="px-res"><div class="px-score'+(pass?"":" px-fail")+'"><span class="px-pct">'+p+'</span><small>von 100 Punkten (selbst bewertet)</small><span class="px-gr">Note '+g[1]+' · '+g[2]+'</span><span class="xr-stamp">'+(pass?"BESTANDEN":"NICHT BESTANDEN")+'</span><small>Zeit: '+api.mmss(R.total-R.left)+' von '+api.mmss(R.total)+'</small></div>'
     +'<div><h3 class="px-h3" style="margin-top:0">Ergebnis je Aufgabe</h3>'+C.tasks.map(function(t,k){ var m=t.items.reduce(function(s,i){ return s+i.p; },0), q=taskSum(k)/m*100;
       return '<div class="px-lfrow"><span><b>'+(k+1)+'</b> <small>'+esc(R.de?t.t[1]:t.t[0])+'</small></span><span class="px-num">'+pt(taskSum(k))+'/'+m+'</span><span class="px-meter"><i class="'+(q>=67?"":q>=50?"px-m":"px-w")+'" style="width:'+Math.max(q,2)+'%"></i></span></div>'; }).join("")+'</div></div>'
     +'<div class="px-nav">'+btn("fpCopy","Antworten und Punkte kopieren")+btn("fpBack","Bewertung ändern")+btn("fpHome","Zur Übersicht")+'</div>'
     +'<h3 class="px-h3">Fachenglisch aus diesem Fall</h3><ul class="fp-terms">'+C.terms.map(function(x){ return '<li><b lang="en">'+esc(x[0])+'</b> = '+esc(x[1])+'</li>'; }).join("")+'</ul><h3 class="px-h3">Alle Aufgaben mit Lösung</h3>';
  }
  function finish(){
    for(var k=0;k<C.tasks.length;k++) if(openMarks(k)){ R.t=k; msg="Hier fehlen noch Punkte. Bewerte bitte alle markierten Zeilen."; paint(); var m=stage.querySelector(".fp-miss"); if(m) m.scrollIntoView({block:"center"}); return; }
    msg=""; R.ph="done"; R.t=0; if(!R.at) R.at=Date.now();
    api.result(R.at,"Fallprüfung "+C.profile,100,Math.round(total()),R.total-R.left); save(); paint(); api.toTop();
  }
  function plain(){
    var o=["Fallprüfung "+C.profile+": "+C.name[0],"Ergebnis: "+Math.round(total())+" von 100 Punkten (selbst bewertet)",""];
    C.tasks.forEach(function(t,k){ o.push("TASK "+(k+1)+": "+t.t[0]+" ("+pt(taskSum(k))+" Punkte)"); t.items.forEach(function(i){
      o.push("",i.id+") "+i.q[0]+" ["+pt(sum(i))+" von "+i.p+"]"); if(i.type==="text") o.push(filled(i)?R.a[i.id]:"(keine Antwort)"); else i.f.forEach(function(f,j){ o.push("- "+en(f.l)+": "+(given(i,j)||"(keine Antwort)")); }); }); o.push(""); });
    return o.join("\n");
  }

  /* ---------- Bedienung: true = erledigt ---------- */
  function click(e){
    var t=e.target, b=t.closest("[data-fpt]");
    if(b&&R){ R.t=+b.getAttribute("data-fpt"); ask=false; save(); paint(); api.toTop(); return true; }
    b=t.closest("[data-mk]");
    if(b&&R&&R.ph==="mark"){ var id=b.getAttribute("data-mk"), k=+b.getAttribute("data-k"); R.m[id][k]=+b.getAttribute("data-p"); save();
      b.parentNode.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",x===b?"true":"false"); }); b.closest(".fp-c").classList.remove("fp-miss");
      stage.querySelectorAll(".fp-tab small").forEach(function(s,j){ s.textContent=tabInfo(j); }); return true; }
    b=t.closest("[data-fp]"); if(!b||b.disabled) return false; var a=b.getAttribute("data-fp");
    if(a==="fpStart") start(); else if(a==="fpResume") resume();
    else if(a==="fpDrop"){ if(dropAsk){ dropAsk=false; drop(); api.home(); } else { dropAsk=true; b.textContent="Wirklich alle Antworten löschen?"; setTimeout(function(){ dropAsk=false; if(b.isConnected) b.textContent="Verwerfen"; },5000); } }
    else if(!R) return true;
    else if(a==="fpDe"){ R.de=R.de?0:1; save(); paint(); }
    else if(a==="fpPrev"||a==="fpNext"){ R.t+=a==="fpNext"?1:-1; ask=false; save(); paint(); api.toTop(); }
    else if(a==="fpAsk"){ ask=true; paint(); var c=stage.querySelector(".px-confirm"); if(c){ c.scrollIntoView({block:"center"}); c.querySelector("button").focus({preventScroll:true}); } }
    else if(a==="fpNo"){ ask=false; paint(); }
    else if(a==="fpYes") handIn(false);
    else if(a==="fpDone") finish();
    else if(a==="fpBack"){ R.ph="mark"; R.t=0; save(); paint(); api.toTop(); }
    else if(a==="fpHome"){ leave(); api.home(); }
    else if(a==="fpCopy"){ try{ navigator.clipboard.writeText(plain()).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
    return true;
  }
  function input(e){
    var t=e.target, id=t.getAttribute&&t.getAttribute("data-in"); if(!id||!R||R.ph!=="work") return !!id;
    if(t.tagName==="TEXTAREA"){ R.a[id]=t.value.slice(0,6000); var w=stage.querySelector('[data-wc="'+id+'"]'); if(w) items().forEach(function(o){ if(o.i.id===id) w.textContent=wcText(o.i,t.value); }); }
    else { if(!Array.isArray(R.a[id])) R.a[id]=[]; var k=+t.getAttribute("data-k"); for(var j=0;j<k;j++) if(R.a[id][j]===undefined) R.a[id][j]=""; R.a[id][k]=t.value.slice(0,60); }
    soon(); var s=stage.querySelectorAll(".fp-tab small")[R.t]; if(s) s.textContent=tabInfo(R.t);
    return true;
  }
  var ready=fetch("faelle/index.json",{cache:"no-cache"}).then(function(r){ return r.ok?r.json():null; }).then(function(d){ LIST=d&&Array.isArray(d.list)?d.list:[]; },function(){});
  return {ready:ready,html:html,on:function(){ return !!R; },leave:leave,save:function(){ if(R) save(); },click:click,input:input,_numbers:numbers};
}
window.GWCase={create:create};
})();
