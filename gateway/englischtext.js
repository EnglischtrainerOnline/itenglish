(function(){
"use strict";
/* Englischtexte: kurze englische Fachtexte mit deutschen Fragen, wie sie in der schriftlichen Prüfung vorkommen (Teil des Prüfungstrainers, Seite #pruefung).
   prexam.js ruft window.GWExamText.create(api) auf und zeigt html() auf der Startseite; ohne diese Datei läuft der Trainer wie bisher.
   Daten: englischtexte.json. text und de = Absätze, q = Fragen (deutsch, p = Punkte), rub = Kriterien (t, p, ev = Textstelle, wörtlich aus text), sol = [Englisch, Deutsch], terms = Wortschatz. fb, k und th: siehe feedback.js.
   Neuer Text: in englischtexte.json anhängen, 60 bis 150 Wörter, 4 bis 9 Punkte. Bestehende Fragen nicht umstellen, die gespeicherten Antworten hängen an der Reihenfolge.
   Ablauf: work (lesen und antworten) -> check (mit Musterlösung selbst bewerten) -> done.
   Speicher: pxText1 = {v:1, q:{Text: Tag*10+Stufe}} (wird mit "max" zusammengeführt), pxText2 = angefangener Text mit Antworten.
   Stufe 0 = unter 80 % der Punkte: morgen wieder; 1, 2, 3 = in 3, 7, 21 Tagen; 4 = fertig. Der Baustein nutzt die Klassen fp-… aus fallpruefung.js. */
var KEY="pxText1", KEY2="pxText2", X="#xExam ", WAIT=[1,3,7,21], OK=0.8;
var CSS=""
+X+".et-g{margin:0 0 14px}"+X+".et-g h3{margin:14px 0 8px;font:600 17px var(--display);color:var(--text)}"
+X+".et-w{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:8px 32px;align-items:start}"
+X+".et-t{margin:0 0 8px;padding:16px 20px;background:#fff;border:1px solid #A9ABA1;border-radius:3px;color:#22241F}"+X+".et-t h3{margin:0 0 10px;font:600 19px/1.35 var(--display);color:#22241F}"+X+".et-t p{margin:0 0 11px;font:400 17.5px/1.65 var(--body);color:#22241F;overflow-wrap:anywhere}"+X+".et-t p:last-child{margin:0}"
+X+".et-t mark{padding:1px 2px;background:#FFE58A;color:inherit;border-radius:2px}"+X+".et-t mark sup{margin-left:2px;font:600 12px/1 var(--mono);color:#5A4300}"
+X+".et-q{padding:14px 0;border-top:1px solid #A9ABA1}"+X+".et-q:first-child{border-top:0;padding-top:0}"
+"@media (min-width:1000px){"+X+".et-s{position:sticky;top:76px;max-height:calc(100vh - 100px);overflow:auto}}";

function create(api){
  var LIST=[], C=null, R=null, P, msg="", saveT=0, esc=api.esc, stage=api.stage, L="abcdef", F=window.GWFeed||null; if(F) F.style();
  if(!document.getElementById("etCss")){ var st=document.createElement("style"); st.id="etCss"; st.textContent=CSS; document.head.appendChild(st); }

  function obj(x){ return !!x&&typeof x==="object"&&!Array.isArray(x); }
  function read(k){ try{ var r=JSON.parse(localStorage.getItem(k)||"null"); return obj(r)?r:{}; }catch(e){ return {}; } }
  function write(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function fresh(){ var r=read(KEY); P={v:1,q:obj(r.q)?r.q:{}}; }   /* immer frisch lesen: ein Übertragungscode kann den Stand geändert haben */
  function day(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5); }
  function val(id){ return typeof P.q[id]==="number"?P.q[id]:0; }
  function due(id){ var v=val(id), s=v%10; return v&&s<4?Math.floor(v/10)+WAIT[s]:0; }
  function isDue(id){ var d=due(id); return d>0&&d<=day(); }
  function get(id){ return LIST.filter(function(c){ return c.id===id; })[0]; }
  function draft(){ var r=read(KEY2), c=get(r.id); return c&&Array.isArray(r.a)&&r.a.some(function(x){ return String(x||"").trim(); })?r:null; }
  function save(){ clearTimeout(saveT); saveT=0; if(R&&R.ph==="work") write(KEY2,{v:1,ts:Date.now(),id:C.id,a:R.a}); }
  /* zu früh wiederholt und gut: nichts ändern */
  function rate(id,good){ fresh(); var v=val(id), s=v%10, t=day(), n;
    if(!good) n=0; else if(!v||!s) n=v&&Math.floor(v/10)===t?0:1; else if(s<4&&t>=due(id)) n=s+1; else return;
    P.q[id]=t*10+n; write(KEY,P); }

  function pt(n){ return String(n).replace(".",","); }
  function pts(n){ return pt(n)+(n===1?" Punkt":" Punkte"); }
  function btn(a,t,go){ return '<button type="button" class="px-btn'+(go?" px-go":"")+'" data-et="'+a+'">'+esc(t)+'</button>'; }
  function got(){ return R.m.reduce(function(a,q){ return a+q.reduce(function(b,x){ return b+(x||0); },0); },0); }
  function open(){ return R.m.reduce(function(a,q){ return a+q.filter(function(x){ return x==null; }).length; },0); }
  /* nächster Text: fällig, dann neu, dann unsicher, dann der älteste */
  function pick(not){ fresh(); return LIST.filter(function(c){ return c.id!==not; }).map(function(c,i){ var v=val(c.id); return {c:c,i:i,p:isDue(c.id)?0:!v?1:v%10===0?2:3,v:v}; }).sort(function(a,b){ return a.p-b.p||(a.p?a.i-b.i:a.v-b.v); })[0].c; }

  /* ---------- Startseite ---------- */
  function state(c,d){ var v=val(c.id); return d&&d.id===c.id?"Angefangen":!v?"Noch nicht geübt":isDue(c.id)?"Heute fällig":v%10?"Sicher":"Morgen noch einmal"; }
  function html(){
    if(!LIST.length) return ""; fresh(); var d=draft(), n=LIST.filter(function(c){ return isDue(c.id); }).length;
    return '<div class="px-mode px-case"><h2>Englischtexte: lesen wie in der Prüfung</h2>'
     +'<p>In vielen schriftlichen IHK-Prüfungen der IT-Berufe steht ein kurzer englischer Fachtext, zum Beispiel aus einer Anleitung oder Dokumentation. Die Fragen dazu sind auf Deutsch, und du antwortest auf Deutsch. Hier übst du genau das mit eigenen Texten. Danach siehst du Musterlösung, Textstellen, häufige Fehler und Wortschatz. So kannst du deine Antworten allein prüfen.</p>'
     +'<div class="fp-row">'+(d?btn("resume","Text fortsetzen",1)+btn("next","Anderen Text üben"):btn("next",n?"Fällige Texte wiederholen ("+n+")":"Nächsten Text üben",1))+'</div>'
     +["AP1","AP2 FISI","AP2 FIAE"].map(function(x){ var l=LIST.filter(function(c){ return c.exam===x; }); return l.length?'<div class="et-g"><h3>'+x+'</h3><div class="fp-cases">'+l.map(function(c){ return '<button type="button" class="fp-tab" data-ett="'+esc(c.id)+'">'+esc(c.topic)+'<span lang="en">'+esc(c.title)+'</span><small>'+pts(c.p)+' · '+state(c,d)+'</small></button>'; }).join("")+'</div></div>':""; }).join("")+'</div>';
  }

  function start(c,keep){ C=c; msg=""; var d=draft(); R={ph:"work",a:c.q.map(function(_,i){ return keep&&d&&d.id===c.id?String(d.a[i]||""):""; }),m:[],de:0}; paint(); api.toTop(); }
  function check(){ save(); R.ph="check"; R.m=C.q.map(function(q,i){ return q.rub.map(function(){ return R.a[i].trim()?null:0; }); }); msg=""; paint(); api.toTop(); }
  function done(){ if(open()){ msg="Hier fehlen noch Punkte. Bewerte bitte alle Zeilen."; paint(); var m=stage.querySelector(".fp-miss"); if(m) m.scrollIntoView({block:"center"}); return; }
    msg=""; R.ph="done"; R.ok=got()>=C.p*OK; rate(C.id,R.ok); try{ localStorage.removeItem(KEY2); }catch(e){} paint(); api.toTop(); }
  function leave(){ if(!R) return; if(R.ph==="work") save(); R=null; C=null; msg=""; }

  /* ---------- Zeichnen ---------- */
  function marked(p){
    var l=[]; C.q.forEach(function(q,i){ q.rub.forEach(function(r){ var a=p.indexOf(r.ev); if(a<0) return; var o=l.filter(function(x){ return a<x.b&&a+r.ev.length>x.a; })[0]; if(o){ if(o.n.indexOf(L[i])<0) o.n+=L[i]; o.a=Math.min(o.a,a); o.b=Math.max(o.b,a+r.ev.length); } else l.push({a:a,b:a+r.ev.length,n:L[i]}); }); });
    l.sort(function(x,y){ return x.a-y.a; }); var h="", k=0; l.forEach(function(x){ if(x.a<k) return; h+=esc(p.slice(k,x.a))+'<mark>'+esc(p.slice(x.a,x.b))+'<sup>'+x.n.split("").join(", ")+'</sup></mark>'; k=x.b; }); return h+esc(p.slice(k));
  }
  function textBox(){ var w=R.ph==="work";
    return '<div class="et-s"><div class="et-t" lang="en"><h3>'+esc(C.title)+'</h3>'+C.text.map(function(p){ return '<p>'+(w?esc(p):marked(p))+'</p>'; }).join("")+'</div>'
     +(w?'':'<p class="px-keys">Gelb: Hier steht die Antwort zu Frage a, b, c …</p><details class="fp-intro"'+(R.de?" open":"")+' data-etd><summary>Deutsche Übersetzung</summary>'+C.de.map(function(p){ return '<p>'+esc(p)+'</p>'; }).join("")+'</details>')+'</div>'; }
  function question(q,i){
    var h='<section class="et-q"><div class="fp-q"><b>'+L[i]+')</b><div>'+esc(q.q)+'</div><i>'+pts(q.p)+'</i></div>', lock=R.ph==="done";
    if(R.ph==="work") return h+'<textarea class="fp-in" data-eta="'+i+'" rows="'+(q.p>3?5:3)+'" lang="de" maxlength="3000" aria-label="Antwort '+L[i]+'">'+esc(R.a[i])+'</textarea></section>';
    h+='<div class="fp-ans'+(R.a[i].trim()?'">'+esc(R.a[i]):' fp-none">Keine Antwort')+'</div>'+(F&&R.a[i].trim()?'<p class="fp-duck">'+F.ask({q:q.q+' (Grundlage ist dieser Text: "'+C.text.join(" ")+'")',sol:q.sol[1],rub:q.rub.map(function(r){ return [r.t,r.p]; }),a:R.a[i]})+'<small>Deine Antwort wird dabei an Duck.ai übergeben. Die KI kann sich irren.</small></p>':'')+'<div class="fp-sol"><b>Musterlösung</b><div>'+esc(q.sol[1])+'</div><div lang="en" class="fp-de">'+esc(q.sol[0])+'</div></div>'+(F?F.notes(q.fb):'');
    q.rub.forEach(function(r,k){ var m=R.m[i][k], s=[]; for(var x=0;x<=r.p;x++) s.push(x);
      h+='<div class="fp-c'+(m==null&&msg?" fp-miss":"")+'"><div>'+esc(r.t)+(F&&!lock&&R.a[i].trim()?F.hint(r.k,R.a[i]):'')+'</div>'+(lock?'<b>'+pt(m)+' von '+r.p+'</b>':'<div class="fp-pts" role="group" aria-label="Punkte">'+s.map(function(v){ return '<button type="button" data-etm="'+i+'" data-k="'+k+'" data-p="'+v+'" aria-pressed="'+(m===v?"true":"false")+'">'+v+'</button>'; }).join("")+'</div>')+'</div>'; });
    return h+'</section>';
  }
  function paint(){
    var w=R.ph==="work", f=R.ph==="done", g=f?got():0;
    var h='<div class="px-top"><span class="px-badge px-tag">Englischtext · '+esc(C.exam)+'</span><span class="px-badge">'+pts(C.p)+' · etwa '+(C.p+2)+' Minuten</span><div class="px-tools">'+api.fullBtn()+'</div></div>';
    if(f) h+='<div class="px-score'+(g>=C.p/2?"":" px-fail")+'" style="max-width:460px;margin:0 auto 16px"><span class="px-pct">'+pt(g)+' / '+C.p+'</span><small>Punkten (selbst bewertet)</small><span class="px-gr">'+(R.ok?"Stark! Der Text kommt später noch einmal dran.":"Dranbleiben: Morgen übst du den Text noch einmal.")+'</span></div>'
      +(F&&C.th?F.notes(null,C.th):'')+'<h3 class="px-h3">Wortschatz aus diesem Text</h3><ul class="fp-terms">'+C.terms.map(function(x){ return '<li><b lang="en">'+esc(x[0])+'</b> = '+esc(x[1])+'</li>'; }).join("")+'</ul><div class="px-nav" style="margin:16px 0 22px">'+btn("home","Zur Übersicht")+btn("again","Text noch einmal bearbeiten")+'<span class="px-sp"></span>'+btn("other","Nächster Text →",1)+'</div>';
    else h+='<div class="fp-intro"><p>'+(w?esc(C.scene)+'</p><p><b>Antworte auf Deutsch.</b> Stichworte reichen, wenn „Nennen“ verlangt ist. Bei „Erläutern“ und „Begründen“ schreibst du ganze Gedanken.':'<b>Vergleiche deine Antworten mit der Musterlösung</b> und gib dir Punkte. Andere Formulierungen zählen genauso, wenn der Inhalt stimmt. Leere Antworten haben schon 0 Punkte.</p><p>„Erkannt“ heißt: Das Programm hat passende Stichwörter gefunden. Es versteht den Sinn nicht, also entscheide selbst. Bist du unsicher, schau auf die gelben Textstellen.')+'</p></div>';
    h+='<div class="et-w">'+textBox()+'<div>'+C.q.map(question).join("")+'</div></div>';
    if(!f) h+='<div class="px-nav">'+btn("home","Zur Übersicht")+'<span class="px-sp"></span>'+(w?btn("check","Fertig: Lösung ansehen",1):btn("done","Ergebnis anzeigen",1))+'</div><p class="fp-msg" role="alert">'+esc(msg)+'</p>';
    if(w) h+='<p class="px-keys">Wörter, die du nicht kennst, kannst du oft aus dem Zusammenhang erschließen. Die Übersetzung siehst du nach dem Abgeben. Deine Antworten werden in diesem Browser gespeichert.</p>';
    stage.innerHTML=h;
    if(f) api.room("done",{title:"Englischtext",ok:g,n:C.p}); else api.room("train",{title:"Englischtext",topic:C.exam+" · "+C.topic,i:0,n:1});
  }

  /* ---------- Bedienung: true = erledigt ---------- */
  function click(e){
    var t=e.target, b=t.closest("[data-ett]"); if(b&&!R){ var id=b.getAttribute("data-ett"); start(get(id),true); return true; }
    b=t.closest("[data-etm]"); if(b&&R&&R.ph==="check"){ R.m[+b.getAttribute("data-etm")][+b.getAttribute("data-k")]=+b.getAttribute("data-p");
      b.parentNode.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",x===b?"true":"false"); }); b.closest(".fp-c").classList.remove("fp-miss"); if(msg&&!open()){ msg=""; stage.querySelector(".fp-msg").textContent=""; } return true; }
    b=t.closest("[data-et]"); if(!b) return !!t.closest("[data-etd]"); var a=b.getAttribute("data-et");
    if(!R){ var d=draft(); if(a==="resume"&&d) start(get(d.id),true); else start(pick(d&&d.id)); return true; }
    if(a==="check") check(); else if(a==="done") done(); else if(a==="again") start(C); else if(a==="other") start(pick(C.id)); else if(a==="home"){ leave(); api.home(); }
    return true;
  }
  function input(e){ var t=e.target, i=t.getAttribute&&t.getAttribute("data-eta"); if(i==null) return false; if(R&&R.ph==="work"){ R.a[+i]=t.value.slice(0,3000); if(!saveT) saveT=setTimeout(save,700); } return true; }
  var ready=fetch("englischtexte.json",{cache:"no-cache"}).then(function(r){ return r.ok?r.json():null; }).then(function(d){ LIST=d&&Array.isArray(d.list)?d.list:[]; },function(){});
  function note(){ fresh(); var n=LIST.filter(function(c){ return isDue(c.id); }).length; return n?n+" fällig":draft()?"angefangen":""; }
  return {ready:ready,html:html,note:note,on:function(){ return !!R; },leave:leave,save:save,click:click,input:input};
}
window.GWExamText={create:create};
})();
