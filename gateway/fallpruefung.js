(function(){
"use strict";
/* Fallprüfung: zusammenhängender Fall mit vier Aufgaben und 100 Punkten, ohne Zeitlimit (Kips Wunsch, 29.12.2026) (Teil des Prüfungstrainers, Seite #pruefung).
   prexam.js ruft window.GWCase.create(api) auf und zeigt html() auf der Startseite; ohne diese Datei läuft der Trainer wie bisher.
   Fälle: faelle/index.json (Liste) und faelle/<id>.json. Texte sind Paare [Englisch, Deutsch]. Neuer Fall: Datei anlegen, in die Liste eintragen.
   Aufgabenarten: text (offen; rub = Kriterien mit Punkten), num (f = Felder; a = richtige Werte, tol = Toleranz, txt = Texteingabe), sel (o = Auswahl, f[].a = Index). text mit code:1 = Antwort ist Code oder SQL (Codeschrift, keine Sprachprüfung).
   Ablauf: work (bearbeiten) -> mark (mit Musterlösung selbst bewerten; num und sel sind vorbewertet) -> done (Ergebnis).
   Einzeln üben (R.pr=1): dieselben Aufgaben mit Tipps (item.tip = Paare); jede Aufgabe hat ihre eigene Phase in R.tp, R.ph ist immer die der offenen Aufgabe.
   Mehrere Fälle: Auswahl auf der Startseite (cur), sobald die Liste mehr als einen Fall hat.
   Rückmeldungen (fb, rub[].k, Sprung zu schwachen Themen): feedback.js, dort steht auch das Datenformat.
   Speicher: pxCase1 = Prüfung mit Antworten und Punkten, pxCase2 = einzeln geübte Aufgaben. Oben steht der zuletzt benutzte Fall,
   die anderen Fälle liegen im Feld o = {Fall-ID: Stand}. So bleibt jeder Fall erhalten, und progress.js braucht keine neuen Schlüssel.
   Fragen später ändern: neue Datei anlegen, in index.json als file eintragen, geänderte Aufgaben mit rev kennzeichnen. Begonnene und fertige Prüfungen
   behalten ihre alte Datei (R.f, ohne R.f = <id>.json), beim einzelnen Üben werden nur die Antworten zu den Aufgaben mit rev gelöscht. */
var KEY="pxCase1", KEY2="pxCase2", X="#xExam ";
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
+X+".fp-q{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:0 8px;margin:0 0 12px;font:500 17px/1.5 var(--body);color:var(--text)}"+X+".fp-q>b{font-family:var(--display)}"+X+".fp-q>div,"+X+".fp-sol,"+X+".fp-tip p{overflow-wrap:anywhere}"+X+".fp-q>i{font:500 14px/1.8 var(--body);color:var(--muted);white-space:nowrap}"
+X+".fp-body{margin-left:42px}"
+X+".fp-scroll{overflow-x:auto;margin:0 0 12px}"
+X+".fp-t{border-collapse:collapse;font-size:15.5px;min-width:min(100%,420px);background:var(--bg)}"+X+".fp-t th,"+X+".fp-t td{border:1px solid #A9ABA1;padding:6px 12px;text-align:left;vertical-align:top}"+X+".fp-t th{background:var(--surface2);font-weight:600}"
+X+".fp-pre{margin:0 0 12px;padding:12px 14px;background:#22241F;color:#F2F3EE;border-radius:4px;font:400 14px/1.5 var(--mono);overflow-x:auto;white-space:pre}"
+X+".fp-list{margin:0 0 12px;padding:10px 14px 10px 32px;background:#FFF6CF;border-radius:2px;font-size:16px;box-shadow:0 2px 5px rgba(0,0,0,.18)}"
+X+"textarea.fp-in{display:block;width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #85877D;border-radius:3px;background:#fff;color:#1F3A93;font:400 17px/1.55 var(--body);resize:vertical}"
+X+"textarea.fp-in.fp-code,"+X+".fp-ans.fp-code,"+X+".fp-sol .fp-code{font:400 15px/1.55 var(--mono)}"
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
+X+".fp-msg{margin:12px 0 0;font-size:15.5px;color:#B3261E}"+X+".fp-msg:empty{display:none}"+X+".fp-won{margin:12px 0 0;font-size:15.5px;font-weight:600;color:#1B6E3C}"
+X+".fp-terms{columns:2;column-gap:32px;margin:0;padding:0;list-style:none;font-size:16px}"+X+".fp-terms li{break-inside:avoid;padding:4px 0}"
+X+".fp-gh{margin:0 0 4px;font:600 17px var(--display);color:var(--text)}"+X+".fp-g h4{margin:10px 0 6px;font:600 15px var(--display);color:var(--muted)}"
+X+".fp-solo{border-top:1px solid #A9ABA1;margin-top:6px;padding-top:14px}"+X+".fp-solo h3{margin:0 0 4px;font:600 17px var(--display);color:var(--text)}"+X+".fp-solo .fp-tabs{margin:12px 0 0}"+X+".fp-solo .fp-tab{display:flex;flex-direction:column;gap:3px;padding:10px 12px}"+X+".fp-solo .fp-tab span{font:500 14.5px/1.35 var(--body)}"+X+".fp-solo .fp-tab small{margin-top:auto}"
+X+".fp-cases{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:8px;margin:0 0 14px;padding:0;border:0}"+X+".fp-cases legend{padding:0;margin:0 0 8px;font:600 17px var(--display);color:var(--text)}"+X+".fp-cases .fp-tab{display:flex;flex-direction:column;gap:3px;padding:10px 12px}"+X+".fp-cases .fp-tab span{font:500 15.5px/1.35 var(--body)}"+X+".fp-cases .fp-tab small{margin-top:auto}"+X+".fp-tab[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}"+X+".fp-tab[aria-pressed=true] small{color:#fff}"
+X+".fp-tip{margin-top:10px}"+X+".fp-tip p{margin:0 0 8px;padding:9px 14px;background:#FFF6CF;border-radius:2px;font-size:16px}"
+X+".fp-duck{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:0 0 12px}"+X+".fp-duck small{font-size:14px;color:var(--muted)}"
+"@media (max-width:640px){"+X+".fp-tabs{grid-template-columns:repeat(2,minmax(0,1fr))}"+X+".fp-body{margin-left:0}"+X+".fp-q{grid-template-columns:28px minmax(0,1fr)}"+X+".fp-q>i{grid-column:2}"+X+".fp-f,"+X+".fp-c{grid-template-columns:1fr}"+X+".fp-terms{columns:1}}";

function create(api){
  var LIST=[], DATA={}, cur="", C=null, R=null, ask=false, dropAsk=false, msg="", busy=false, saveT=0;
  var esc=api.esc, stage=api.stage, F=window.GWFeed||null; if(F) F.style();
  if(!document.getElementById("fpCss")){ var st=document.createElement("style"); st.id="fpCss"; st.textContent=CSS; document.head.appendChild(st); }

  /* ---------- Speicher ---------- */
  function raw(k){ try{ var r=JSON.parse(localStorage.getItem(k)||"null"); return r&&r.v===1&&typeof r.id==="string"?r:null; }catch(e){ return null; } }
  function others(r){ return r&&r.o&&typeof r.o==="object"&&!Array.isArray(r.o)?r.o:{}; }
  function valid(r){ return !!(r&&r.v===1&&r.a&&typeof r.a==="object"&&r.m&&typeof r.m==="object"&&/^(work|mark|done)$/.test(r.ph)&&LIST.some(function(c){ return c.id===r.id; })); }
  function read(k,id){ var r=raw(k); if(!r) return null; if(r.id!==id) r=others(r)[id]; if(!valid(r)||r.id!==id) return null; delete r.o; return r; }
  function save(){ clearTimeout(saveT); saveT=0; if(!R) return; R.ts=Date.now(); var k=R.pr?KEY2:KEY, old=raw(k), o={}, x;
    if(old){ for(x in others(old)) o[x]=old.o[x]; if(old.id!==R.id){ delete old.o; o[old.id]=old; } } delete o[R.id];
    if(Object.keys(o).length) R.o=o; else delete R.o; try{ localStorage.setItem(k,JSON.stringify(R)); }catch(e){} delete R.o; }
  function soon(){ if(!saveT) saveT=setTimeout(save,700); }
  function drop(id){ var r=raw(KEY); if(!r) return; var o=others(r), n;
    if(r.id===id){ n=Object.keys(o).sort(function(a,b){ return (o[b].ts||0)-(o[a].ts||0); })[0]; if(n){ r=o[n]; delete o[n]; r.ts=Date.now(); } else r=null; } else delete o[id];
    try{ if(r){ if(Object.keys(o).length) r.o=o; else delete r.o; localStorage.setItem(KEY,JSON.stringify(r)); } else localStorage.removeItem(KEY); }catch(e){} }
  function info(id){ return LIST.filter(function(c){ return c.id===id; })[0]||LIST[0]; }
  /* beim ersten Zeigen: der zuletzt benutzte Fall, sonst der erste */
  function pick(){ if(LIST.some(function(c){ return c.id===cur; })) return; var t=[raw(KEY),raw(KEY2)].filter(valid).sort(function(a,b){ return (b.ts||0)-(a.ts||0); })[0]; cur=t?t.id:LIST[0].id; }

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
    s=String(s==null?"":s).trim().replace(/[\s\u00a0\u202f'’]/g,"").replace(/^(€|EUR)/i,"").replace(/(€|EUR|kWh|[MGT]bit\/s|[MGT]bit|MB|GB|TB|%|days?|Tagen?|Tage|pixels?|photos?|Fotos?|hours?|Stunden?|h|weeks?|Wochen?|sprints?|contracts?|Verträge|boxes|Kartons?|lamps?|Lampen|months?|Monate?|times?|Mal|Watt|W|VA|min\.?|minutes?|Minuten?|bits?)$/i,"").replace(/,-+$/,"");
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
    if(f.txt){ var s=String(v).toLowerCase().replace(/\s+/g,""); return f.a.some(function(a){ return a.toLowerCase().replace(/\s+/g,"")===s; }); }
    return numbers(v).some(function(n){ return f.a.some(function(a){ return Math.abs(n-a)<=(f.tol||0)+1e-9; }); });
  }
  function filled(i){ var a=R.a[i.id]; return i.type==="text"?!!String(a||"").trim():(Array.isArray(a)&&a.some(function(x){ return String(x==null?"":x).trim()!==""; })); }
  function phase(k){ return R.pr?R.tp[k]:R.ph; }
  function setPh(p){ R.ph=p; if(R.pr) R.tp[R.t]=p; }
  function go(k){ R.t=k; if(R.pr) R.ph=R.tp[k]; ask=false; msg=""; }
  function preMark(){ items().forEach(function(o){ if(R.pr&&o.k!==R.t) return; var i=o.i, a=R.a[i.id];
    R.m[i.id]=crits(i).map(function(f,k){ if(i.type==="text") return filled(i)?null:0; return right(i,f,a&&a[k])?f.p:0; }); }); }
  function sum(i){ return (R.m[i.id]||[]).reduce(function(s,x){ return s+(+x||0); },0); }
  function taskSum(k){ return C.tasks[k].items.reduce(function(s,i){ return s+sum(i); },0); }
  function total(){ return C.tasks.reduce(function(s,_,k){ return s+taskSum(k); },0); }
  function openMarks(k){ var n=0; C.tasks[k].items.forEach(function(i){ (R.m[i.id]||[]).forEach(function(x){ if(x==null) n++; }); }); return n; }

  /* ---------- Startseite ---------- */
  function caseInfo(c){
    var r=read(KEY,c.id), q=read(KEY2,c.id), n=0;
    if(r&&r.ph==="work") return "Prüfung angefangen"; if(r&&r.ph==="mark") return "Bewertung offen";
    if(r){ Object.keys(r.m).forEach(function(x){ if(Array.isArray(r.m[x])) r.m[x].forEach(function(y){ n+=+y||0; }); }); return "Letztes Ergebnis: "+Math.round(n)+" von 100 Punkten"; }
    return q&&Array.isArray(q.tp)&&(Object.keys(q.a).length||q.tp.some(function(x){ return x!=="work"; }))?"Einzelne Aufgaben geübt":"Noch nicht bearbeitet";
  }
  function html(){
    if(!LIST.length) return ""; pick(); var c=info(cur), r=read(KEY,c.id), h;
    h='<div class="px-mode px-case"><h2>Fallprüfung: ein ganzer Fall mit offenen Aufgaben</h2>';
    /* nach Prüfung gruppiert, sobald es viele Fälle gibt (gleiche Optik wie bei den Englischtexten) */
    if(LIST.length>1){ var G=[]; LIST.forEach(function(x){ if(G.indexOf(x.profile)<0) G.push(x.profile); });
      h+='<h3 class="fp-gh">Fall auswählen</h3>'+G.map(function(g,i){ return '<div class="fp-g" role="group" aria-labelledby="fpg'+i+'"><h4 id="fpg'+i+'">'+esc(g)+'</h4><div class="fp-cases">'+LIST.filter(function(x){ return x.profile===g; }).map(function(x){ return '<button type="button" class="fp-tab" data-fpc="'+esc(x.id)+'" aria-pressed="'+(x.id===c.id?"true":"false")+'">'+(x.short?esc(x.short[1]):esc(x.profile))+'<span lang="en">'+esc(x.name[0])+'</span><small>'+caseInfo(x)+'</small></button>'; }).join("")+'</div></div>'; }).join("");
    }
    h+='<p class="fp-sel"><b style="color:var(--text)" lang="en">'+esc(c.name[0])+'</b><br>'+esc(c.profile)+', 100 Punkte, ohne Zeitlimit. Vier zusammenhängende Aufgaben: rechnen, begründen, Fehler suchen und eine E-Mail schreiben. Die Aufgaben sind auf Englisch, eine deutsche Fassung kannst du einblenden. Danach bewertest du deine Antworten mit Musterlösung und Punkteplan. Dafür brauchst du niemanden: Zu jeder Aufgabe siehst du, was auch richtig ist, welche Fehler häufig sind und wo du das Thema nachlesen kannst.</p><div class="fp-row">';
    if(r&&r.ph==="work") h+=btn("fpResume","Fallprüfung fortsetzen",1);
    else if(r&&r.ph==="mark") h+=btn("fpResume","Bewertung fortsetzen",1);
    else h+=btn("fpStart",r?"Fall neu starten":"Fallprüfung starten",1)+(r?btn("fpResume","Letztes Ergebnis ansehen"):"");
    if(r&&r.ph!=="done") h+=btn("fpDrop",dropAsk?"Wirklich alle Antworten löschen?":"Verwerfen");
    h+='</div>';
    if(Array.isArray(c.tasks)){ var q=read(KEY2,c.id); if(q&&(!q.pr||!Array.isArray(q.tp))) q=null;
      h+='<div class="fp-solo"><h3>Einzeln üben, mit Tipps</h3><p>Nimm dir nur eine Aufgabe vor. Du bekommst Tipps, wenn du nicht weiterkommst, und siehst die Lösung direkt danach.</p><div class="fp-tabs">'+c.tasks.map(function(t,k){ var pre=String(k+1), s="Noch nicht geübt", n=0;
        if(q){ if(q.tp[k]==="done"){ Object.keys(q.m).forEach(function(x){ if(x.charAt(0)===pre&&Array.isArray(q.m[x])) q.m[x].forEach(function(y){ n+=+y||0; }); }); s=pt(n)+" von 25 Punkten"; }
          else if(q.tp[k]==="mark") s="Bewertung offen"; else if(Object.keys(q.a).some(function(x){ return x.charAt(0)===pre; })) s="Angefangen"; }
        return '<button type="button" class="fp-tab" data-fpp="'+k+'">Aufgabe '+pre+'<span lang="en">'+esc(t[0])+'</span><small>'+s+'</small></button>'; }).join("")+'</div></div>'; }
    return h+'</div>';
  }
  function btn(a,t,go,dis){ return '<button type="button" class="px-btn'+(go?" px-go":"")+'" data-fp="'+a+'"'+(dis?" disabled":"")+'>'+esc(t)+'</button>'; }

  function fileOf(id){ return info(id).file||id; }
  function open(id,fn){
    if(busy) return; busy=true; api.loading("Der Fall wird geladen …");
    (DATA[id]?Promise.resolve(DATA[id]):fetch("faelle/"+encodeURIComponent(id)+".json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(id); return r.json(); }))
      .then(function(d){ busy=false; DATA[id]=d; if(!api.onPage()) return; C=d; ask=false; msg=""; fn(); },function(){ busy=false; api.fail(); });
  }
  function start(){ var id=cur, f=fileOf(id); open(f,function(){ R={v:1,id:id,f:f,ph:"work",t:0,de:0,a:{},m:{},ts:0}; save(); paint(); api.toTop(); }); }
  function resume(){ var r=read(KEY,cur); if(!r){ api.home(); return; } open(r.f||r.id,function(){ R=r; R.t=Math.min(C.tasks.length-1,Math.max(0,R.t|0)); paint(); api.toTop(); }); }
  /* einzelne Aufgabe mit Tipps */
  function practice(k){ var id=cur, f=fileOf(id); open(f,function(){ var r=read(KEY2,id);
    R=r&&r.pr&&Array.isArray(r.tp)?r:{v:1,id:id,f:f,pr:1,ph:"work",tp:[],t:0,de:0,a:{},m:{},h:{},ts:0};
    if(!R.h||typeof R.h!=="object") R.h={};
    if((R.f||id)!==f){ items().forEach(function(o){ if(o.i.rev){ delete R.a[o.i.id]; delete R.m[o.i.id]; delete R.h[o.i.id]; } }); R.f=f; }
    C.tasks.forEach(function(t,j){ if(!/^(work|mark|done)$/.test(R.tp[j])||(R.tp[j]!=="work"&&t.items.some(function(i){ return !Array.isArray(R.m[i.id])||R.m[i.id].length!==crits(i).length; }))) R.tp[j]="work"; });
    go(k); save(); paint(); api.toTop(); }); }
  function again(){ C.tasks[R.t].items.forEach(function(i){ delete R.a[i.id]; delete R.m[i.id]; delete R.h[i.id]; }); setPh("work"); save(); paint(); api.toTop(); }
  function leave(){ if(!R) return; save(); R=null; C=null; }
  /* Punkte (31.12.2026): Rechen- und Auswahlaufgaben (num, sel) prüft das Werkzeug selbst. Für jedes richtig gelöste Feld gibt es beim Abgeben einmal 10 Punkte (geloest.js, Kennung fp|Fall|Teilaufgabe|Feld).
     Offene Textaufgaben bewerten die Lernenden selbst und geben deshalb weiterhin keine Punkte. Stand: fpProg1 {p, ok} (Rangliste: "fp" = Fallprüfung). */
  var gain=0;
  function award(){ var d=window.GWDone, n=0; if(!d) return 0;
    items().forEach(function(o){ if(R.pr&&o.k!==R.t) return; var i=o.i, a=R.a[i.id]; if(i.type==="text") return; crits(i).forEach(function(f,k){ if(right(i,f,a&&a[k])&&d.add(d.id("fp|"+C.id+"|"+i.id+"|"+k,""))) n++; }); });
    if(n) try{ var p=JSON.parse(localStorage.getItem("fpProg1")||"null"); if(!p||typeof p!=="object") p={}; p.p=(+p.p||0)+n*10; p.ok=(+p.ok||0)+n; localStorage.setItem("fpProg1",JSON.stringify(p)); }catch(e){}
    return n*10; }
  function ptsNote(){ return gain&&R.ph==="mark"?'<p class="fp-won" role="status">+'+gain+' Punkte für richtig gelöste Rechen- und Auswahlaufgaben. Jedes Feld zählt einmal; Textaufgaben bewertest du selbst, sie geben keine Punkte.</p>':''; }
  function handIn(){ setPh("mark"); if(!R.pr) R.t=0; ask=false; preMark(); gain=award(); save(); paint(); api.toTop(); }

  /* ---------- Zeichnen ---------- */
  function material(m){
    if(m.pre) return '<pre class="fp-pre" tabindex="0">'+esc(m.pre)+'</pre>';
    if(m.list) return '<ul class="fp-list">'+m.list.map(function(x){ return '<li>'+both(x)+'</li>'; }).join("")+'</ul>';
    return '<div class="fp-scroll"><table class="fp-t"><thead><tr>'+m.head.map(function(x){ return '<th scope="col">'+both(x)+'</th>'; }).join("")+'</tr></thead><tbody>'
      +m.rows.map(function(r){ return '<tr>'+r.map(function(x,k){ return k?'<td>'+both(x)+'</td>':'<th scope="row">'+both(x)+'</th>'; }).join("")+'</tr>'; }).join("")+'</tbody></table></div>';
  }
  function head(tag,right){
    return '<div class="px-top"><span class="px-badge px-tag">'+tag+'</span>'+(right||"")+'<div class="px-tools"><button type="button" class="px-btn" data-fp="fpDe" aria-pressed="'+(R.de?"true":"false")+'">'+(R.de?"Deutsch ausblenden":"Deutsch einblenden")+'</button>'+api.fullBtn()
      +(R.ph==="work"&&!R.pr?'<button type="button" class="px-btn px-warn" data-fp="fpAsk">Prüfung abgeben</button>':"")+'</div></div>';
  }
  function tabInfo(k){ var t=C.tasks[k], p=t.items.reduce(function(s,i){ return s+i.p; },0);
    var f=phase(k);
    if(f==="work") return t.items.filter(filled).length+" von "+t.items.length+" bearbeitet";
    if(f==="mark"){ var o=openMarks(k); return o?o+" noch offen":pt(taskSum(k))+" von "+p+" Punkten"; }
    return pt(taskSum(k))+" von "+p+" Punkten"; }
  function tabs(){ return '<nav class="fp-tabs" aria-label="Aufgaben">'+C.tasks.map(function(_,k){ return '<button type="button" class="fp-tab" data-fpt="'+k+'" aria-current="'+(k===R.t?"true":"false")+'">Aufgabe '+(k+1)+'<small>'+tabInfo(k)+'</small></button>'; }).join("")+'</nav>'; }
  function prompt(i){ return '<div class="fp-q"><b>'+esc(i.id.slice(1))+')</b><div>'+both(i.q)+'</div><i>'+pts(i.p)+'</i></div>'; }
  function wcText(i,s){ var n=(String(s||"").match(/\S+/g)||[]).length; return n+(n===1?" Wort":" Wörter")+" (Ziel: "+i.wc[0]+" bis "+i.wc[1]+")"; }
  function inputs(i){
    var a=R.a[i.id];
    if(i.type==="text") return '<textarea class="fp-in'+(i.code?" fp-code":"")+'" data-in="'+i.id+'" rows="'+(i.rows||4)+'" lang="en" spellcheck="false" aria-label="Antwort '+i.id+'">'+esc(a||"")+'</textarea>'+(i.wc?'<p class="fp-wc" data-wc="'+i.id+'">'+wcText(i,a)+'</p>':'');
    return i.f.map(function(f,k){ var v=a&&a[k]!=null?String(a[k]):"", c;
      if(i.type==="sel") c='<select class="fp-in" data-in="'+i.id+'" data-k="'+k+'"><option value="">Bitte wählen</option>'+i.o.map(function(o,j){ return '<option value="'+j+'"'+(v===String(j)?" selected":"")+'>'+esc(optText(o))+'</option>'; }).join("")+'</select>';
      else c='<input class="fp-in" data-in="'+i.id+'" data-k="'+k+'" inputmode="'+(f.txt?"text":"decimal")+'" autocomplete="off" value="'+esc(v)+'">'+(f.u?'<span>'+esc(optText(f.u))+'</span>':'');
      return '<label class="fp-f"><span>'+both(f.l)+'</span><span class="fp-u">'+c+'</span></label>'; }).join("");
  }
  function tips(i){
    if(!R.pr||!Array.isArray(i.tip)||!i.tip.length) return ""; var n=Math.min(i.tip.length,R.h[i.id]|0);
    return '<div class="fp-tip" data-tips="'+i.id+'">'+i.tip.slice(0,n).map(function(t,k){ return '<p><b>Tipp '+(k+1)+':</b> '+both(t)+'</p>'; }).join("")+(n<i.tip.length?'<button type="button" class="px-btn" data-tip="'+i.id+'">'+(n?"Noch ein Tipp":"Tipp anzeigen")+'</button>':'')+'</div>';
  }
  /* Sprachprüfung bei Duck.ai: der Text wird erst beim Klick übergeben */
  function duck(i){
    var p='Du bist Englischlehrer für Auszubildende in IT-Berufen. Ich lerne Englisch auf dem Niveau A2–B1. Prüfe nur die Sprache meines Textes, nicht den fachlichen Inhalt.\n\nAufgabe: '+i.q[0]+'\n\nMein Text:\n"""\n'+String(R.a[i.id]).trim().slice(0,2500)+'\n"""\n\n1. Zeig mir den korrigierten Text auf Englisch. Ändere nur, was falsch oder unnatürlich ist, und schreibe nicht schwieriger als A2–B1.\n2. Erkläre meine wichtigsten Fehler kurz auf Deutsch (höchstens fünf): falsch, richtig, warum.\n3. Nenne zwei nützliche englische Ausdrücke für diese Aufgabe mit deutscher Übersetzung.\n4. Sag mir auf Deutsch, was sprachlich schon gut ist.';
    return '<p class="fp-duck">'+(F?F.ask({q:i.q[0],sol:i.sol[0],rub:i.rub.map(function(r){ return [optDe(r.t),r.p]; }),a:R.a[i.id],en:!i.code}):'')+(i.code?'':'<a class="px-btn" target="_blank" rel="noopener noreferrer" href="https://duck.ai/?q='+esc(encodeURIComponent(p))+'">Englisch bei Duck.ai prüfen ↗</a>')+'<small>Dein Text wird dabei an Duck.ai übergeben. Die KI kann sich irren.</small></p>';
  }
  function optDe(x){ return Array.isArray(x)?x[1]:x; }
  function miss(i){ return sum(i)<i.p&&i.type!=="text"&&Array.isArray(i.tip)?'<details class="fp-intro fb-tips"><summary>So kommst du auf die Lösung</summary>'+i.tip.map(function(t){ return '<p>'+both(t)+'</p>'; }).join("")+'</details>':""; }
  function given(i,k){ var a=R.a[i.id], v=a&&a[k]!=null?String(a[k]).trim():""; if(v==="") return ""; return i.type==="sel"?optText(i.o[+v]):v+(i.f[k].u?" "+optText(i.f[k].u):""); }
  function wanted(i,k){ var f=i.f[k]; return i.type==="sel"?optText(i.o[f.a]):f.txt?f.a[0]:thou(f.a[0])+(f.u?" "+optText(f.u):""); }
  function review(i){
    var lock=R.ph==="done", h="";
    if(i.type==="text") h+=filled(i)?'<div class="fp-ans'+(i.code?" fp-code":"")+'">'+esc(R.a[i.id])+'</div>':'<div class="fp-ans fp-none">Keine Antwort</div>'; if(i.type==="text"&&filled(i)&&(F||!i.code)) h+=duck(i);
    h+='<div class="fp-sol"><b>'+(i.type==="text"?"Musterlösung":"Lösungsweg")+'</b><div'+(i.code?' class="fp-code"':"")+'>'+both(i.sol)+'</div></div>'+(F?F.notes(i.fb):'')+miss(i);
    crits(i).forEach(function(c,k){ var m=R.m[i.id][k], steps=c.s||(c.p>=1?[0,c.p/2,c.p]:[0,c.p]), g=i.type==="text"?"":given(i,k), x="";
      if(F&&!lock&&i.type==="text"&&filled(i)) x=F.hint(c.k,R.a[i.id]);
      if(F&&i.type==="num"&&g&&!right(i,c,R.a[i.id][k])){ x=F.why(i,k,R.a[i.id][k],numbers,function(j){ return optDe(i.f[j].l); }); x=x?'<small class="fb-w">'+esc(x)+'</small>':""; }
      h+='<div class="fp-c'+(m==null&&msg?" fp-miss":"")+'"><div>'+both(c.t||c.l)+(i.type==="text"?"":'<small>Deine Antwort: <b>'+esc(g||"keine")+'</b> · Richtig: <b>'+esc(wanted(i,k))+'</b></small>')+x+'</div>'
       +(lock?'<b>'+pt(m||0)+' von '+c.p+'</b>':'<div class="fp-pts" role="group" aria-label="Punkte">'+steps.map(function(s){ return '<button type="button" data-mk="'+i.id+'" data-k="'+k+'" data-p="'+s+'" aria-pressed="'+(m===s?"true":"false")+'">'+pt(s)+'</button>'; }).join("")+'</div>')+'</div>'; });
    return h;
  }
  function weak(l){ return F?F.next(l.map(function(i){ return {th:i.fb&&i.fb.th,p:sum(i),m:i.p,id:i.id}; })):""; }
  function paint(){
    var T=C.tasks[R.t], n=C.tasks.length, h, last=R.t===n-1;
    if(R.ph==="work"){
      h=head((R.pr?"Einzeln üben · ":"Fallprüfung · ")+esc(C.profile),'<span class="px-badge">Ohne Zeitlimit</span>')+tabs()
       +'<details class="fp-intro"'+(R.t===0||R.pr?" open":"")+'><summary>Ausgangssituation</summary><p><b>'+both(C.name)+'</b></p>'+C.intro.map(function(p){ return '<p>'+both(p)+'</p>'; }).join("")+'<p>Antworte auf Englisch. Kurze, einfache Sätze reichen. Dezimalzahlen gehen mit Punkt oder Komma, ein Taschenrechner ist erlaubt.</p></details>';
    } else if(R.ph==="mark"){
      h=head((R.pr?"Einzeln üben · ":"")+"Bewertung · "+esc(C.profile))+tabs()
       +'<div class="fp-intro"><p><b>Jetzt bewertest du deine Antworten.</b> Vergleiche sie mit der Musterlösung und gib für jeden Punkt des Punkteplans Punkte. Andere richtige Antworten zählen genauso. Es geht um den Inhalt, kleine Sprachfehler kosten keine Punkte.</p><p>„Erkannt“ heißt: Das Programm hat passende Stichwörter gefunden. Es versteht den Sinn nicht, also entscheide selbst. Bist du unsicher, lass den Inhalt bei Duck.ai prüfen. Dabei gehen Musterlösung und Punkteplan mit.</p><p>Rechen- und Auswahlaufgaben sind schon bewertet. War dein Rechenweg richtig und nur das Ergebnis falsch, kannst du dir die halbe Punktzahl geben.</p></div>';
    } else h=R.pr?soloResult():result()+tabs();
    h+='<h2 class="fp-h">Aufgabe '+(R.t+1)+': '+both(T.t)+'</h2>';
    T.items.forEach(function(i){ h+='<section class="fp-item">'+prompt(i)+'<div class="fp-body">'+(i.mat||[]).map(material).join("")+(R.ph==="work"?inputs(i)+tips(i):review(i))+'</div></section>'; });
    if(R.pr) h+='<div class="px-nav">'+btn("fpHome","Zur Übersicht")+'<span class="px-sp"></span>'+(R.ph==="work"?btn("fpAsk","Fertig: Lösung ansehen",1):R.ph==="mark"?btn("fpDone","Ergebnis anzeigen",1):last?"":btn("fpNext","Aufgabe "+(R.t+2)+" →",1))+'</div><p class="fp-msg" role="alert">'+esc(msg)+'</p>'+ptsNote();
    else h+='<div class="px-nav">'+(R.t?btn("fpPrev","← Aufgabe "+R.t):"")+'<span class="px-sp"></span>'
     +(!last?btn("fpNext","Aufgabe "+(R.t+2)+" →",1):R.ph==="work"?btn("fpAsk","Prüfung abgeben",1):R.ph==="mark"?btn("fpDone","Ergebnis anzeigen",1):btn("fpHome","Zur Übersicht",1))+'</div><p class="fp-msg" role="alert">'+esc(msg)+'</p>'+ptsNote();
    if(R.ph==="work"&&ask){ var o=items().filter(function(x){ return (!R.pr||x.k===R.t)&&!filled(x.i); }).length;
      h+='<div class="px-confirm" role="alertdialog" aria-label="Abgeben"><p><b>'+(R.pr?"Lösung ansehen?":"Prüfung wirklich abgeben?")+'</b> '+(o?o+(o===1?" Teilaufgabe ist":" Teilaufgaben sind")+' noch leer. ':'Alle Teilaufgaben sind bearbeitet. ')+'Danach siehst du die Lösungen und kannst deine Antworten nicht mehr ändern.</p><div style="display:flex;gap:10px;flex-wrap:wrap">'+btn("fpYes",R.pr?"Ja, Lösung ansehen":"Ja, abgeben",1)+btn("fpNo","Weiter bearbeiten")+'</div></div>'; }
    if(R.ph==="work") h+='<p class="px-keys">Deine Antworten werden laufend in diesem Browser gespeichert. Du kannst jederzeit aufhören und später weitermachen.</p>';
    stage.innerHTML=h;
    if(R.pr) api.room("train",{title:"Einzeln üben",topic:"Fallprüfung "+C.profile+" · Aufgabe "+(R.t+1),i:R.t,n:n});
    else api.room(R.ph==="done"?"result":R.ph==="mark"?"done":"exam",R.ph==="work"?{name:"Fallprüfung "+C.profile,done:items().filter(function(x){ return filled(x.i); }).length,n:items().length}:{name:"Fallprüfung "+C.profile,title:"Fallprüfung "+C.profile,pct:Math.round(total()),ok:pt(total()),n:100});
  }
  function soloResult(){
    var T=C.tasks[R.t], m=T.items.reduce(function(s,i){ return s+i.p; },0), p=taskSum(R.t), q=p/m;
    return head("Einzeln üben · "+esc(C.profile))+tabs()+'<div class="px-score'+(q>=0.5?"":" px-fail")+'" style="max-width:420px;margin:0 auto 16px"><span class="px-pct">'+pt(p)+' / '+m+'</span><small>Punkten (selbst bewertet)</small><span class="px-gr">'+(q>=0.92?"Hervorragend!":q>=0.67?"Stark!":q>=0.5?"Gut gemacht!":"Dranbleiben, das wird.")+'</span></div>'
     +'<div class="px-nav" style="justify-content:center;margin-bottom:18px">'+btn("fpAgain","Aufgabe neu starten")+btn("fpBack","Bewertung ändern")+'</div>'+weak(T.items);
  }
  function result(){
    var p=Math.round(total()), g=api.grade(p), pass=p>=50;
    return head("Ergebnis · Fallprüfung "+esc(C.profile))
     +'<div class="px-res"><div class="px-score'+(pass?"":" px-fail")+'"><span class="px-pct">'+p+'</span><small>von 100 Punkten (selbst bewertet)</small><span class="px-gr">Note '+g[1]+' · '+g[2]+'</span><span class="xr-stamp">'+(pass?"BESTANDEN":"NICHT BESTANDEN")+'</span></div>'
     +'<div><h3 class="px-h3" style="margin-top:0">Ergebnis je Aufgabe</h3>'+C.tasks.map(function(t,k){ var m=t.items.reduce(function(s,i){ return s+i.p; },0), q=taskSum(k)/m*100;
       return '<div class="px-lfrow"><span><b>'+(k+1)+'</b> <small>'+esc(R.de?t.t[1]:t.t[0])+'</small></span><span class="px-num">'+pt(taskSum(k))+'/'+m+'</span><span class="px-meter"><i class="'+(q>=67?"":q>=50?"px-m":"px-w")+'" style="width:'+Math.max(q,2)+'%"></i></span></div>'; }).join("")+'</div></div>'
     +'<div class="px-nav">'+btn("fpCopy","Antworten und Punkte kopieren")+btn("fpBack","Bewertung ändern")+btn("fpHome","Zur Übersicht")+'</div>'+weak(items().map(function(o){ return o.i; }))
     +'<h3 class="px-h3">Fachenglisch aus diesem Fall</h3><ul class="fp-terms">'+C.terms.map(function(x){ return '<li><b lang="en">'+esc(x[0])+'</b> = '+esc(x[1])+'</li>'; }).join("")+'</ul><h3 class="px-h3">Alle Aufgaben mit Lösung</h3>';
  }
  function finish(){
    for(var k=0;k<C.tasks.length;k++) if((!R.pr||k===R.t)&&openMarks(k)){ R.t=k; msg="Hier fehlen noch Punkte. Bewerte bitte alle markierten Zeilen."; paint(); var m=stage.querySelector(".fp-miss"); if(m) m.scrollIntoView({block:"center"}); return; }
    msg=""; setPh("done"); if(R.pr){ save(); paint(); api.toTop(); return; } R.t=0; if(!R.at) R.at=Date.now();
    api.result(R.at,"Fallprüfung "+C.profile+(info(C.id).short?" · "+info(C.id).short[1]:""),100,Math.round(total()),0); save(); paint(); api.toTop();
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
    if(b&&R){ go(+b.getAttribute("data-fpt")); save(); paint(); api.toTop(); return true; }
    b=t.closest("[data-fpc]");
    if(b&&!R){ cur=b.getAttribute("data-fpc"); dropAsk=false; var box=b.closest(".px-case"); box.outerHTML=html(); var nc=stage.querySelector('[data-fpc="'+cur+'"]'); if(nc) nc.focus({preventScroll:true}); var sl=stage.querySelector('.fp-sel'), sr=stage.querySelector('.px-case .fp-sel+.fp-row'); if(sl&&sr&&sr.getBoundingClientRect().bottom>innerHeight) sl.scrollIntoView({block:'center'}); return true; }
    b=t.closest("[data-fpp]"); if(b){ practice(+b.getAttribute("data-fpp")); return true; }
    b=t.closest("[data-tip]");
    if(b&&R){ var ti=b.getAttribute("data-tip"); R.h[ti]=(R.h[ti]|0)+1; save(); items().forEach(function(o){ if(o.i.id===ti) stage.querySelector('[data-tips="'+ti+'"]').outerHTML=tips(o.i); });
      var nb=stage.querySelector('[data-tip="'+ti+'"]'); if(nb) nb.focus({preventScroll:true}); return true; }
    b=t.closest("[data-mk]");
    if(b&&R&&R.ph==="mark"){ var id=b.getAttribute("data-mk"), k=+b.getAttribute("data-k"); R.m[id][k]=+b.getAttribute("data-p"); save();
      b.parentNode.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",x===b?"true":"false"); }); b.closest(".fp-c").classList.remove("fp-miss"); if(msg&&!openMarks(R.t)){ msg=""; stage.querySelector(".fp-msg").textContent=""; }
      stage.querySelectorAll(".fp-tab small").forEach(function(s,j){ s.textContent=tabInfo(j); }); return true; }
    b=t.closest("[data-fp]"); if(!b||b.disabled) return false; var a=b.getAttribute("data-fp");
    if(a==="fpStart") start(); else if(a==="fpResume") resume();
    else if(a==="fpDrop"){ if(dropAsk){ dropAsk=false; drop(cur); api.home(); } else { dropAsk=true; b.textContent="Wirklich alle Antworten löschen?"; setTimeout(function(){ dropAsk=false; if(b.isConnected) b.textContent="Verwerfen"; },5000); } }
    else if(!R) return true;
    else if(a==="fpDe"){ R.de=R.de?0:1; save(); paint(); }
    else if(a==="fpPrev"||a==="fpNext"){ go(R.t+(a==="fpNext"?1:-1)); save(); paint(); api.toTop(); }
    else if(a==="fpAsk"){ ask=true; paint(); var c=stage.querySelector(".px-confirm"); if(c){ c.scrollIntoView({block:"center"}); c.querySelector("button").focus({preventScroll:true}); } }
    else if(a==="fpNo"){ ask=false; paint(); }
    else if(a==="fpYes") handIn();
    else if(a==="fpDone") finish();
    else if(a==="fpAgain") again();
    else if(a==="fpBack"){ setPh("mark"); if(!R.pr) R.t=0; save(); paint(); api.toTop(); }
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
  function hint(){ return LIST.some(function(x){ var r=read(KEY,x.id); return r&&(r.ph==="work"||r.ph==="mark"); })?"angefangen":""; }
  return {ready:ready,html:html,note:hint,on:function(){ return !!R; },leave:leave,save:function(){ if(R) save(); },click:click,input:input,_numbers:numbers};
}
window.GWCase={create:create};
})();
