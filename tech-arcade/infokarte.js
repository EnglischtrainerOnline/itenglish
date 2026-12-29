/* Pausenkarte „Pause + Info“ für alle Spiele (29.12.2026), gleich wie in Begriffsregen: letzter Begriff mit Erklärung, Duck.ai, YouTube, Weiterspielen.
   Genutzt von pause.js (Spielhalle), IT-Labyrinth, IT-Basketball und IT-Karten. Begriffsregen (g-regen.js) hat seine eigene Karte mit den Begriffsdaten des Themenpools.
   IK.show({in, last, old, ask, reveal, go, note}): in = Spielfeld, last = zuletzt gespielter Begriff {en,de,def,sen} (oder Quizfrage {s:'quiz',en:Frage,de:Antwort,ex,top}),
   old = Begriffe davor, ask = Text der offenen Frage, reveal() = gibt den gesuchten Begriff zurück (kostet Punkte, das regelt das Spiel), go = weiter, note = Zusatzzeile. IK.hide() schließt. */
(function(){
"use strict";
if(window.IK) return;
var D=document, el=null, FINGER=window.matchMedia&&matchMedia("(hover:none)").matches, KBD=FINGER?"":" <kbd>Leertaste</kbd>";
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
var quiz=function(w){ return w.s==="quiz"; };
function duck(w){ return "https://duck.ai/?q="+encodeURIComponent(quiz(w)?'Quizfrage aus dem IT-Bereich: "'+w.en+'" Richtige Antwort: "'+w.de+'". Erkläre kurz und verständlich auf dem Sprachniveau A2–B1, warum diese Antwort richtig ist. Zuerst auf Englisch (English), danach auf Deutsch (Deutsch), jeweils mit einem kurzen Beispiel.':
  'Erkläre den IT-Fachbegriff "'+w.en+'" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu.'); }
function yt(w){ return "https://www.youtube.com/results?search_query="+encodeURIComponent((quiz(w)?w.top||w.de:w.en)+" explained"); }
function a(u,c,t,en){ return '<a class="'+c+'" href="'+esc(u)+'" target="_blank" rel="noopener"'+(en?' lang="en"':"")+">"+t+"</a>"; }
function word(w,k){
  var s=w.sen?w.sen.replace("{}",w.en):"", ex=quiz(w)?(w.ex?"<p>"+esc(w.ex)+"</p>":""):(w.def?"<p>"+esc(w.def)+"</p>":"")+(s?"<p><b>Example:</b> "+esc(s)+"</p>":"");
  return '<p class="k">'+k+'</p><h2 lang="en"'+(w.en.length>40?' class="long"':"")+">"+esc(w.en)+"</h2>"+'<p class="de"'+(quiz(w)?' lang="en"':"")+">"+esc(w.de)+"</p>"+(ex?'<div class="ex" lang="en">'+ex+"</div>":"")+
    '<div class="b">'+a(duck(w),"go","Bei Duck.ai nachlesen")+a(yt(w),"","YouTube")+"</div>";
}
function hide(){ if(el) el.remove(); el=null; }
function show(o){
  hide(); css(); var w=o.last, old=(o.old||[]).filter(function(x){ return x!==w; }).slice(0,4), open=null;
  el=D.createElement("div"); el.className="ik"; el.lang="de"; el.setAttribute("role","dialog"); el.setAttribute("aria-label","Pause");
  function draw(){
    el.innerHTML="<div>"+(open?word(open,"Lösung deiner Aufgabe:"):w?word(w,"Pause. "+(o.head||"Zuletzt gespielt:")):'<h2>Pause</h2><p class="tp">Löse eine Aufgabe. Danach kannst du den Begriff hier nachlesen.</p>')+
      '<button type="button" class="on">Weiterspielen'+KBD+"</button>"+(o.note?'<p class="tp">'+esc(o.note)+"</p>":"")+
      (o.reveal&&!open?'<div class="q"><p class="k">Deine Aufgabe gerade:</p><p class="qq">'+esc(o.ask)+'</p><button type="button" class="rv">Lösung mit Erklärung zeigen</button><p class="tp">Dafür gibt es bei dieser Aufgabe nur die halben Punkte.</p></div>':"")+
      (old.length?'<p class="k">Davor gespielt (öffnet Duck.ai)</p><p class="v">'+old.map(function(x){ return a(duck(x),"",esc(x.en),1); }).join("")+"</p>":"")+"</div>";
    el.querySelector(".on").onclick=o.go; var r=el.querySelector(".rv"); if(r) r.onclick=function(){ open=o.reveal(); if(open) draw(); };
    (el.querySelector("a.go")||el.querySelector(".on")).focus({preventScroll:true}); el.scrollTop=0;
  }
  ["pointerdown","pointermove","pointerup","touchstart","contextmenu"].forEach(function(n){ el.addEventListener(n,function(e){ e.stopPropagation(); }); });
  o.in.appendChild(el); draw();
}
var done=0;
function css(){ if(done) return; done=1; var s=D.createElement("style"); s.textContent=
".ik{--ic:var(--k,#5fe3f3);position:absolute;inset:0;z-index:25;display:grid;place-items:safe center;overflow:auto;padding:14px;background:#050b18e6;text-align:center;color:#eaf6f9;font:400 16px/1.45 Outfit,system-ui,sans-serif;touch-action:auto;cursor:default}.ik>div{box-sizing:border-box;width:min(620px,100%);background:#0b1626;border:2px solid var(--ic);border-radius:22px;padding:20px 24px 22px}.ik p{margin:0}.ik .k,.ik .tp{color:#a5c3ce;font-size:15px}.ik h2{font:700 clamp(26px,3.6vw,44px)/1.1 Outfit,sans-serif;color:#fff;margin:4px 0 6px;overflow-wrap:anywhere}.ik h2.long{font-size:clamp(19px,2vw,24px);line-height:1.3}.ik .de{font-size:20px}"+
".ik .ex p{color:#eaf6f9}.ik .ex{text-align:left;margin:12px 0 0;padding:12px 16px;border-radius:12px;background:#12283a;color:#eaf6f9;font-size:18px;line-height:1.4;display:grid;gap:7px}.ik .b{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:14px 0 10px}.ik .b a.b,.ik .b a{display:inline-flex!important;align-items:center;min-height:50px;box-sizing:border-box;padding:6px 24px;border-radius:12px;border:1px solid #00b2ca;color:#dffaff!important;font-weight:700;text-decoration:none;font-size:18px}.ik .b a.go{background:#00b2ca;color:#03202a!important}"+
".ik button.on,.ik button.rv{margin:4px 0 12px;padding:6px 28px;min-height:46px;border:1px solid #2c5a70;border-radius:10px;background:#0e2230;color:#eaf6f9;font:600 16px Outfit,system-ui,sans-serif;cursor:pointer}.ik button:hover{border-color:var(--ic)}.ik kbd{font:600 13px/1 Outfit,sans-serif;border:1px solid currentColor;border-bottom-width:3px;border-radius:6px;padding:3px 7px;margin-left:7px;opacity:.85}.ik .q{margin:2px 0 12px;padding:12px 16px;border:1px dashed #35657b;border-radius:12px}.ik .qq{font-weight:600;font-size:18px;overflow-wrap:anywhere}.ik .q button.rv{margin:8px 0 6px}.ik .v{display:flex;flex-wrap:wrap;justify-content:center;gap:0 18px}.ik .v a{padding:7px 0;color:#5fe3f3}.ik :focus-visible{outline:3px solid #fff;outline-offset:2px}"+
".ikB kbd{font:600 12px/1 Outfit,sans-serif;border:1px solid currentColor;border-bottom-width:3px;border-radius:6px;padding:2px 6px;margin-left:7px;opacity:.85}@media(max-width:860px){.ikB kbd{display:none}.ik{position:fixed;z-index:60}}@media(max-width:560px){.ik{padding:8px}.ik>div{padding:12px 14px}.ik .ex{font-size:16px;padding:10px 12px}.ik .b{gap:8px;margin:10px 0 8px}.ik .b a{padding:4px 14px;font-size:16px;min-height:44px}}"; D.head.appendChild(s); }
/* Leertaste = Pause und weiter. ok() sagt, ob gerade gespielt wird. In Eingabefeldern nur, wenn dort noch nichts steht (Begriffe können Leerzeichen haben) oder kein Leerzeichen vorkommen kann. */
function space(ok,toggle,stage){
  var eat=false;
  addEventListener("keydown",function(e){
    if(e.key!==" "||e.ctrlKey||e.metaKey||e.altKey||D.querySelector("dialog[open]")||!ok()) return; var t=e.target;
    if(/^(SELECT|TEXTAREA)$/.test(t.tagName)||t.tagName==="INPUT"&&!(stage().contains(t)&&(t.value===""||t.id==="cwI"||t.id==="cdI"))) return;
    if(t.closest&&t.closest("button,a,summary")&&!stage().contains(t)) return;
    e.preventDefault(); e.stopImmediatePropagation(); eat=true; if(!e.repeat) toggle();
  },true);
  addEventListener("keyup",function(e){ if(e.key===" "&&eat){ eat=false; e.preventDefault(); e.stopImmediatePropagation(); } },true);
}
window.IK={show:show,hide:hide,on:function(){ return !!el; },space:space,label:function(p){ css(); return p?"Weiter":"Pause + Info"+KBD; },css:css};
})();
