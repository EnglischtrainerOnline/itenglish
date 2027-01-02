/* Punkte-Quiz als Fenster (31.12.2026): Werkzeuge ohne eigenes Punktespiel öffnen damit das Spiel der Quiz-Seite (quiz/quiz.js, GWQuizGen.play) mit ihren eigenen Fragen.
   Benutzt von: Grammatik (p-grammar.js), Redemittel (extras.js), Zeitentafel (zeitentafel.js), Mündliche Prüfung (fachgespraech.js), Prompt-Generator (promptgen.js).
   Aufruf:  GWBox.open({title, kick, en, list, id, pk, n, done, more})
     list = [{q, o:[…], a: Nummer der richtigen Antwort, e: Erklärung, de: Erklärung ist Deutsch, h: Texte sind fertiges HTML, tag, sent, k}]
     k    = eigene Kennung der Frage (sonst Fragetext + richtige Antwort, wie überall): Fragen mit derselben Kennung zählen als dieselbe Frage.
     id   = Kennung der Runde (bestes Ergebnis, Meilensteine)      pk = Speicherschlüssel der Punkte, z. B. "grProg1" (Zeile in T in rangliste.js, Zeile in gateway/progress.js)
     next = [Text, Funktion]: eigener Knopf am Ende statt „Nächste Fragen“ (quizneu.js)
     n    = Fragen je Runde (10)                                    done = Funktion, wenn sich der Stand geändert hat oder das Fenster zugeht
     report = false blendet „Frage melden“ nach der Antwort aus (melden.js); sonst ist der Knopf in jedem Quiz da (Kips Wunsch, 2.1.2027)
   Regel wie überall (geloest.js): Jede Frage gibt nur bei der ersten richtigen Antwort Punkte und kommt danach nicht wieder. Ist alles gelöst: „Alles gelöst!“ und „Ohne Punkte wiederholen“.
   GWBox.count(list) = {n: Fragen, done: davon gelöst}, ohne das Spiel zu laden.   GWBox.line(list) = Text „x von y Fragen gelöst“.
   Alle Klassen beginnen mit "qb-". */
(function(){
"use strict";
if(window.GWBox) return;
var W0=window, D=document, BASE=(D.currentScript&&D.currentScript.src||"").replace(/gateway\/quizbox\.js.*$/,""), dlg=null, wait=null, cur=null;
function need(){
  if(window.GWQuizGen) return Promise.resolve(); if(wait) return wait;
  if(!D.querySelector('link[href*="quiz/quiz.css"]')){ var l=D.createElement("link"); l.rel="stylesheet"; l.href=BASE+"quiz/quiz.css"; D.head.appendChild(l); }
  return wait=new Promise(function(ok,no){ var s=D.createElement("script"); s.src=BASE+"quiz/quiz.js"; s.onload=function(){ ok(); }; s.onerror=function(){ wait=null; s.remove(); no(); }; D.body.appendChild(s); });
}
function key(q){ var d=window.GWDone; return d?(q.k?d.id(q.k,""):d.id(q.q,q.o[q.a])):""; }
function count(list){ var d=window.GWDone, n=0; if(d) list.forEach(function(q){ if(d.has(key(q))) n++; }); return {n:list.length,done:n}; }
function line(list,w){ var c=count(list); return window.GWDone?window.GWDone.of(c.done,c.n,w):c.n+" Fragen"; }
function mix(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
(function(){
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=
    ".qb{--gold:#FFD65C;--no:#FF7A59;position:fixed;inset:0;width:min(880px,100vw);max-width:100vw;max-height:100dvh;margin:auto;padding:0;border:1.5px solid var(--accent,#00B2CA);border-radius:20px;background:var(--bg,#0A0F14);color:var(--text,#E8F0F5);font:400 17px/1.5 var(--body,Outfit,system-ui,sans-serif);overflow:auto;overscroll-behavior:contain;box-shadow:0 30px 80px #000c}"+
    ".qb::backdrop{background:rgba(3,7,11,.78)}.qb-o{padding:18px 22px 24px}.qb-o:empty{min-height:160px}.qb-w{margin:0;padding:40px 22px;color:var(--muted,#93A8B8)}"+
    ".qb .btn{min-height:46px;padding:8px 18px;border-radius:999px;font:600 16px var(--body,Outfit,system-ui,sans-serif);cursor:pointer;white-space:normal;text-decoration:none}.qb .btn.key{background:var(--accent,#00B2CA);border-color:var(--accent,#00B2CA);color:var(--accent-ink,#031E24)}"+
    ".qb .hint{max-width:70ch;margin:0 0 14px;font-size:15.5px;color:var(--muted,#93A8B8)}.qb .mat{display:flex;flex-wrap:wrap;gap:10px}.qb :focus-visible{outline:2px solid #fff;outline-offset:2px}"+
    ".qb-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:14px 0 0}.qb-bar .btn{min-height:40px;cursor:pointer}.qb-bar span{color:var(--muted,#93A8B8);font-size:14px}"+
    ".gpq{cursor:pointer}@media(max-width:720px){.grow .acts .gpq{grid-column:1/-1}}"+
    "@media(max-width:720px){.qb{width:100vw;height:100dvh;border:0;border-radius:0}.qb-o{padding:14px 14px 22px}}@media print{.qb{display:none!important}}";
  D.head.appendChild(st);
})();
function build(){
  dlg=D.createElement("dialog"); dlg.className="qb"; dlg.lang="de"; dlg.setAttribute("aria-label","Quiz mit Punkten"); dlg.innerHTML='<div class="qb-o" id="qbOut"></div>'; D.body.appendChild(dlg);
  dlg.addEventListener("close",function(){ var o=cur; cur=null; dlg.firstChild.innerHTML=""; if(o&&o.done) try{ o.done(); }catch(e){} if(o&&o.from&&o.from.focus) try{ o.from.focus({preventScroll:true}); }catch(e){} });
  dlg.addEventListener("click",function(e){ if(e.target===dlg) dlg.close(); });
}
function run(O){
  var Q=window.GWQuizGen, d=window.GWDone, out=dlg.firstChild, n=O.n||10;
  var all=Q.make(O.list); all.forEach(function(q,i){ if(O.list[i].k&&d) q.id=d.id(O.list[i].k,""); });
  var left=all.filter(function(q){ return !d||!q.id||!d.has(q.id); }), qs=mix(left.length?left:all).slice(0,n);
  var S={title:O.title,kick:O.kick||"Quiz",en:!!O.en,qs:qs,id:O.id,pk:O.pk,fix:true,all:all.length,left:left.length,solved:!left.length,more:O.more||[],report:O.report!==false,sofaList:function(){ return all; },sofaKick:(O.kick||"Quiz")+" · alle "+all.length+" Fragen",   /* Sofa-Modus (Knopf im Spiel): alle Fragen dieses Werkzeugs; Punkte nur für die Zeit */
    emb:{close:function(){ dlg.close(); },next:O.next?[O.next[0],O.next[1]]:left.length>qs.length?["Nächste Fragen",function(){ run(O); try{ D.getElementById("qgTitle").focus({preventScroll:true}); }catch(e){} }]:null,done:function(){ if(O.done) try{ O.done(); }catch(e){} }}};
  Q.play(out,S); dlg.scrollTop=0;
}
function open(O){
  if(!O||!O.list||!O.list.length) return; if(!dlg) build(); if(!dlg.showModal) return;
  if(D.fullscreenElement&&D.exitFullscreen) D.exitFullscreen();
  O.from=D.activeElement; cur=O; dlg.firstChild.innerHTML='<p class="qb-w" role="status">Das Quiz wird geladen …</p>'; if(!dlg.open) dlg.showModal();
  need().then(function(){ if(cur===O) run(O); },function(){ if(cur===O) dlg.firstChild.innerHTML='<p class="qb-w" role="status">Das Quiz konnte nicht geladen werden. Prüfe die Verbindung und versuch es noch einmal.</p><p class="qb-w" style="padding-top:0"><button type="button" class="btn key" onclick="this.closest(\'dialog\').close()">Schließen</button></p>'; });
}
/* Quiz-Generator (quizneu.js) mit den eigenen Fragen eines Werkzeugs öffnen */
function neu(own){ var f=function(){ W0.GWQuizNeu.open({own:own}); }; if(W0.GWQuizNeu) return f(); var s=D.createElement("script"); s.src=BASE+"quizneu.js"; s.onload=f; D.body.appendChild(s); }
/* Startleiste für eine Seite: Knopf + „x von y Fragen gelöst“. get() liefert die Angaben für open() (oder ein Promise darauf). Rückgabe: Funktion zum Neuzeichnen. */
function bar(host,label,get,w){
  function paint(){ var O=null; try{ O=get(true); }catch(e){} var has=O&&O.list&&!O.then, c=has?count(O.list):null;
    host.innerHTML='<div class="qb-bar"><button type="button" class="btn key">'+(c&&c.n&&c.done>=c.n?"Ohne Punkte wiederholen":label)+'</button><span>'+(c?line(O.list,w)+(c.done<c.n?" · 10 Punkte je richtiger Antwort, jede Frage zählt einmal":""):"10 Punkte je richtiger Antwort, jede Frage zählt einmal")+'</span><button type="button" class="btn qb-neu" title="Zufallsquiz oder eigenes Quiz aus diesen Inhalten">🎲 Quiz erstellen</button></div>';
    host.querySelector(".qb-neu").onclick=function(){ neu(function(){ return Promise.resolve(get()).then(function(o){ if(!o) return o; var d=o.done; o.done=function(){ if(d) d(); paint(); }; return o; }); }); };
    host.querySelector("button").onclick=function(){ Promise.resolve(get()).then(function(o){ if(!o) return; var d=o.done; o.done=function(){ if(d) d(); paint(); }; open(o); }); }; }
  paint(); return paint;
}
window.GWBox={open:open,count:count,line:line,bar:bar};
})();
