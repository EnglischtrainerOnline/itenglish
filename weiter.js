/* Weiter-Buzzer für alle Spiele und Quizze (30.12.2026): Der Knopf zur nächsten Frage ist ein Buzzer mit drei Walzen.
   Drücken = Buzzer, die Walzen drehen sich knapp eine Sekunde, dann kommt die nächste Frage. Drei gleiche Symbole = Jackpot.
   Es gibt dafür KEINE Punkte: Spielstände und Rangliste bleiben unberührt. Wer nicht warten will, drückt ein zweites Mal.
   Eine Datei für alle Teile, geladen von suche.js. Alle Klassen beginnen mit "wt-".
   - Knöpfe im Seitentext: Auswahl in SEL eintragen (Quizshows: am Text erkannt, siehe TXT) (oder GWWeiter.add("…")), der Rest geht von selbst. Der Knopf selbst bleibt, wie er ist (id, Klick, Text).
   - Spiele ohne Knopf (Spielhalle): GWWeiter.gate(host,{go,label,sound}) legt den Buzzer unten in die Spielfläche; Enter drückt ihn. Anschluss: tech-arcade/buzzer.js.
   - Keine Walzen bei „Ergebnis …“ und „Runde beenden“ (letzte Frage). Nicht in Prüfungssimulationen (Prüfungstrainer: Prüfung, Test-Generator: Prüfungsmodus, Einstufungstest). Mit „Bewegung reduzieren“ gibt es keine Walzen und kein Warten.
   - Ton nur, wenn das Spiel seinen Ton eingeschaltet hat. Speicher: gwWeiter1 {j: Jackpots}. */
(function(){
"use strict";
if(window.GWWeiter) return;
var D=document, calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
var SEL=["#qgNext","#vqNext","#sqNext","#rqNext","#hqNext","#pqNext","#lqNext","#tnNext","#fhNext","#lwN","#gN","#gxNext","#slNext",".qs-btn[data-next]",
  /* seit 30.12.2026 überall, wo Punkte gesammelt werden: Satzbau, Hörtrainer, Praxislabor, Schreibtrainer (Übungen), Prüfungstrainer (Training), IT-Karten, IT-Duell */
  '.snc-go[data-a="next"]','.nk-b[data-a="next"]','.nk-b[data-a="exnext"]','.px-go[data-act="tnext"]'];
/* 30.12.2026, Kips Wunsch: in der Spielhalle kein Buzzer. IT-Karten ('button.go[data-do="again"]') und IT-Duell ('#fOv button[data-a="on"]') sind deshalb wieder normale Knöpfe. */
/* Knöpfe mit Bedingung: [Auswahl, Prüfung]. Test-Generator online nur im Lernmodus (Rückmeldung nach jeder Frage), nicht im Prüfungsmodus. */
var FN=[['.vt-act button.gw[data-act="next"]',function(b){ var p=b.closest(".vt-act"), f=p&&p.previousElementSibling; while(f&&!(f.classList&&f.classList.contains("vt-fb"))) f=f.previousElementSibling; return !!f&&!/^Antwort gespeichert/.test((f.textContent||"").trim()); }]];
/* Knöpfe, die nur am Text zu erkennen sind (Quizshows): [Auswahl, Text]. „Weiter spielen“, „Weiter riskieren“ und Ähnliches sind Entscheidungen und bleiben normale Knöpfe. */
var TXT=[["#qsApp button.qs-btn",/^(Weiter|Nächste (Frage|Runde|Aufgabe)|Nächste[rs] [A-ZÄÖÜ][A-Za-zäöüß-]*)( →)?$/]];
var SYM=["\uD83D\uDCBE","\uD83D\uDD12","\u26A1","\u2601\uFE0F","\uD83D\uDC1E","\uD83D\uDDA5\uFE0F"];
var CHEER=["Weiter so!","Läuft!","Dranbleiben!","Und weiter!","Stark!","Nächste Runde!","Gut im Takt!","Nicht aufhören!"], PAIR=["Zwei gleiche!","Fast ein Jackpot!","Knapp vorbei!"];
var st={j:0}; try{ var o=JSON.parse(localStorage.getItem("gwWeiter1")||"{}"); if(o&&+o.j) st.j=+o.j; }catch(e){}
function ri(n){ return Math.random()*n|0; }

var css=D.createElement("style"); css.textContent=
'button.wt-b.wt-b{position:relative;display:inline-flex;align-items:center;gap:12px;min-height:56px!important;padding:6px 14px 8px 9px!important;border-radius:999px!important;border:2px solid var(--accent,#00b2ca)!important;background:linear-gradient(#143445,#081822)!important;color:#fff!important;font:700 16px/1.15 Outfit,system-ui,sans-serif!important;letter-spacing:.01em;text-align:left;cursor:pointer;box-shadow:0 5px 0 #03101a,0 0 24px -6px var(--accent,#00b2ca);transition:transform .1s,box-shadow .1s;-webkit-tap-highlight-color:transparent;overflow:visible;vertical-align:middle;width:auto;max-width:100%}'
+'button.wt-b.wt-b[hidden]{display:none}'
+'button.wt-b.wt-b:focus-visible{outline:3px solid #ffe28a;outline-offset:3px}'
+'button.wt-b.wt-on,button.wt-b.wt-b:active{transform:translateY(3px);box-shadow:0 2px 0 #03101a,0 0 30px -4px var(--accent,#00b2ca)}'
+'.wt-d{flex:none;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#ffd0c8 0 7%,#ff5a47 28%,#c21d10 74%,#8f1209);box-shadow:0 4px 0 #6d0c06,0 0 0 4px #1b2a35,0 0 0 5px #6b808e;transition:transform .08s,box-shadow .08s}'
+'.wt-on .wt-d,button.wt-b:active .wt-d{transform:translateY(3px);box-shadow:0 1px 0 #6d0c06,0 0 0 4px #1b2a35,0 0 0 5px #6b808e,0 0 18px #ff5a47}'
+'.wt-l{flex:1 1 auto;min-width:0}'
+'.wt-r{flex:none;display:inline-flex;gap:3px;padding:3px;border-radius:9px;background:#02090e;border:1px solid #2a4252;overflow:hidden}'
+'.wt-r b{width:26px;height:30px;display:grid;place-items:center;border-radius:6px;background:linear-gradient(#f6fafc,#c7d5dd);color:#5b6f7d;font:700 17px/1 Outfit,system-ui,sans-serif}'
+'.wt-r b.wt-s{animation:wtS .11s linear infinite}.wt-r b.wt-k{animation:wtK .22s cubic-bezier(.2,1.8,.4,1)}'
+'.wt-jp .wt-r b{background:linear-gradient(#fff3bf,#ffc83d);box-shadow:0 0 10px #ffc83d}'
+'.wt-c{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);white-space:nowrap;padding:5px 13px;border-radius:999px;background:#041018f5;border:1px solid #ffd65c;color:#ffe28a;font:700 14px/1.2 Outfit,system-ui,sans-serif;pointer-events:none;z-index:6;animation:wtC .25s ease-out}'
+'.wt-jp .wt-c{font-size:17px;background:#2a1e04;box-shadow:0 0 24px #ffc83d88}'
+'.wt-p{position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:2px;pointer-events:none;z-index:6;animation:wtP .7s ease-out forwards}'
+'.wt-g{position:absolute;left:0;right:0;bottom:14px;z-index:2;display:grid;justify-items:center;gap:6px;padding:0 10px;pointer-events:none;animation:wtG .22s ease-out}'
+'.wt-g button.wt-b.wt-b{pointer-events:auto;min-height:64px!important;font-size:19px!important;padding-right:16px!important}.wt-g .wt-d{width:46px;height:46px}.wt-g .wt-r b{width:30px;height:34px;font-size:19px}'
+'.wt-g small{font:600 12px/1 Outfit,system-ui,sans-serif;color:#cfe3ea;background:#041018cc;border-radius:999px;padding:4px 10px}'
+'@keyframes wtS{0%{transform:translateY(-34%)}100%{transform:translateY(34%)}}@keyframes wtK{0%{transform:scale(1.35)}100%{transform:none}}'
+'@keyframes wtC{0%{opacity:0;transform:translate(-50%,8px)}100%{opacity:1;transform:translateX(-50%)}}@keyframes wtG{0%{opacity:0;transform:translateY(14px)}100%{opacity:1;transform:none}}'
+'@keyframes wtP{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--x),var(--y)) rotate(260deg);opacity:0}}'
+'@keyframes wtB{0%,100%{box-shadow:0 4px 0 #6d0c06,0 0 0 4px #1b2a35,0 0 0 5px #6b808e}50%{box-shadow:0 4px 0 #6d0c06,0 0 0 4px #1b2a35,0 0 0 5px #6b808e,0 0 16px #ff5a47}}'
+'@media(prefers-reduced-motion:no-preference){button.wt-b:not(.wt-on) .wt-d{animation:wtB 1.6s ease-in-out infinite}}'
+'@media(prefers-reduced-motion:reduce){.wt-r{display:none}.wt-g,.wt-c{animation:none}}'
+'@media(max-width:480px){button.wt-b.wt-b{gap:9px;font-size:15px!important;padding-right:10px!important}.wt-d{width:36px;height:36px}.wt-r b{width:22px;height:28px;font-size:15px}.wt-g button.wt-b.wt-b{font-size:16px!important}.wt-g small{display:none}}';
(D.head||D.documentElement).appendChild(css);

/* ---------- Ton (nur wenn das Spiel Ton hat) ---------- */
var AC=null;
function tone(f,d,type,v,at){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); var o=AC.createOscillator(), a=AC.createGain(), t=AC.currentTime+(at||0); o.type=type||"triangle"; o.frequency.value=f; a.gain.setValueAtTime(v||.06,t); a.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(a).connect(AC.destination); o.start(t); o.stop(t+d); }catch(e){} }
function loud(b){ try{ if(b._wtSnd) return !!b._wtSnd(); if(W.sound) return !!W.sound(b); var s=D.querySelector('[data-act="sound"][aria-pressed="true"]'); return !!(s&&s.offsetParent); }catch(e){ return false; } }

/* ---------- Knopf ---------- */
function last(b){ return /Ergebnis|Runde beenden/i.test(b.textContent||""); }
function dress(b){
  if(!b||b.tagName!=="BUTTON"||b.querySelector(".wt-d")) return b;
  var l=D.createElement("span"); l.className="wt-l"; while(b.firstChild) l.appendChild(b.firstChild);
  var d=D.createElement("i"); d.className="wt-d"; d.setAttribute("aria-hidden","true");
  b.appendChild(d); b.appendChild(l);
  if(!last(b)){ var r=D.createElement("span"); r.className="wt-r"; r.setAttribute("aria-hidden","true"); r.innerHTML="<b>?</b><b>?</b><b>?</b>"; b.appendChild(r); }
  b.classList.add("wt-b"); if(!b.title) b.title="Buzzer: weiter zur nächsten Frage";
  return b;
}
function scan(){ var l; try{ l=D.querySelectorAll(SEL.join(",")); }catch(e){ return; } for(var i=0;i<l.length;i++) dress(l[i]);
  FN.forEach(function(t){ var m=D.querySelectorAll(t[0]); for(var k=0;k<m.length;k++) if(!m[k].querySelector(".wt-d")){ try{ if(t[1](m[k])) dress(m[k]); }catch(e){} } });
  TXT.forEach(function(t){ var m=D.querySelectorAll(t[0]); for(var k=0;k<m.length;k++) if(!m[k].querySelector(".wt-d")&&t[1].test((m[k].textContent||"").trim())) dress(m[k]); }); }
var due=0;
function later(){ if(due) return; due=1; (window.requestAnimationFrame||setTimeout)(function(){ due=0; scan(); }); }
function watch(){ scan(); try{ new MutationObserver(later).observe(D.body,{childList:true,subtree:true}); }catch(e){} }
if(D.body) watch(); else D.addEventListener("DOMContentLoaded",watch);

/* ---------- Drehen ---------- */
function burst(b){ var c=["#ffd65c","#7dffb0","#ff7eb6","#5fe3f3","#fff"]; for(var i=0;i<14;i++){ var p=D.createElement("span"), a=Math.PI*2*i/14; p.className="wt-p"; p.style.background=c[i%c.length]; p.style.setProperty("--x",Math.round(Math.cos(a)*(70+ri(50)))+"px"); p.style.setProperty("--y",Math.round(Math.sin(a)*(50+ri(40))-20)+"px"); b.appendChild(p); } }
function run(b,done){
  var cells=b.querySelectorAll(".wt-r b"), snd=loud(b), tm=[], over=false;
  var x=Math.random(), s=[ri(6),ri(6),ri(6)], kind=x<.1?2:x<.45?1:0;
  if(kind===2) s[1]=s[2]=s[0];
  else if(kind===1){ s[1]=s[0]; if(s[2]===s[0]) s[2]=(s[0]+1+ri(5))%6; if(ri(2)){ var t=s[0]; s[0]=s[2]; s[2]=t; } }
  else{ s[1]=(s[0]+1+ri(5))%6; do{ s[2]=ri(6); }while(s[2]===s[0]||s[2]===s[1]); }
  function clean(){ tm.forEach(clearTimeout); clearInterval(iv); b.classList.remove("wt-on","wt-jp"); b._wtRun=null; var c=b.querySelectorAll(".wt-c,.wt-p"); for(var i=0;i<c.length;i++) c[i].remove(); for(i=0;i<cells.length;i++){ cells[i].className=""; cells[i].textContent="?"; } }
  function end(){ if(over) return; over=true; clean(); done(); }
  b.classList.add("wt-on"); b._wtRun=end;
  if(snd){ tone(130,.16,"sawtooth",.07); tone(98,.16,"square",.03); }
  for(var i=0;i<cells.length;i++) cells[i].className="wt-s";
  var iv=setInterval(function(){ for(var i=0;i<cells.length;i++) if(cells[i].className==="wt-s") cells[i].textContent=SYM[ri(6)]; },60);
  [300,460,620].forEach(function(ms,i){ tm.push(setTimeout(function(){ if(cells[i]){ cells[i].className="wt-k"; cells[i].textContent=SYM[s[i]]; } if(snd) tone(520+i*130,.06,"square",.04); },ms)); });
  tm.push(setTimeout(function(){
    var c=D.createElement("span"); c.className="wt-c"; c.setAttribute("role","status");
    if(kind===2){ st.j++; try{ localStorage.setItem("gwWeiter1",JSON.stringify(st)); }catch(e){} b.classList.add("wt-jp"); c.textContent="JACKPOT! Dein "+st.j+"."; burst(b); if(snd) [523,659,784,1047].forEach(function(f,i){ tone(f,.16,"triangle",.07,i*.09); }); }
    else{ c.textContent=kind?PAIR[ri(PAIR.length)]:CHEER[ri(CHEER.length)]; if(snd) tone(880,.1,"triangle",.05); }
    b.appendChild(c);
  },640));
  tm.push(setTimeout(end,kind===2?1500:960));
}
D.addEventListener("click",function(e){
  var b=e.target&&e.target.closest&&e.target.closest("button.wt-b"); if(!b||b.disabled) return;
  if(b._wtGo){ b._wtGo=0; return; }
  if(b._wtRun){ e.preventDefault(); e.stopImmediatePropagation(); b._wtRun(); return; }
  if(calm||!b.querySelector(".wt-r")) return;
  e.preventDefault(); e.stopImmediatePropagation();
  run(b,function(){ if(!b.isConnected||b.disabled) return; b._wtGo=1; b.click(); b._wtGo=0; });
},true);

/* ---------- Buzzer in einer Spielfläche ---------- */
var open=null;
function gate(host,o){
  if(open) open.close();
  var box=D.createElement("div"), shut=false; box.className="wt-g";
  box.innerHTML='<button type="button"></button><small>Enter = Buzzer</small>';
  var b=box.firstChild; b.textContent=o.label||"Nächste Frage"; dress(b); b._wtSnd=o.sound;
  function close(){ if(shut) return; shut=true; removeEventListener("keydown",key,true); box.remove(); if(open===me) open=null; }
  function key(e){ if(e.key!=="Enter"||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if(o.busy&&o.busy()) return; e.preventDefault(); e.stopImmediatePropagation(); if(!e.repeat) b.click(); }
  b.addEventListener("click",function(){ close(); o.go(); });
  addEventListener("keydown",key,true); host.appendChild(box);
  var me={close:close,el:box,on:function(){ return !shut; }}; open=me; return me;
}

var W=window.GWWeiter={dress:dress,gate:gate,scan:scan,add:function(s){ if(SEL.indexOf(s)<0) SEL.push(s); later(); },sound:null,SEL:SEL};
})();
