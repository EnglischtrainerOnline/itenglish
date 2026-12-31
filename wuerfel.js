/* Würfel in jedem Quiz (31.12.2026, Wunsch von Kip: jedes Quiz hat eine Zufallsfunktion).
   Ein Klick auf den Würfel wählt im jeweiligen Quiz ein zufälliges Thema (oder Lernfeld, Zeitform, Regel) und startet damit.
   Bevorzugt wird ein Thema, in dem noch Fragen offen sind (geloest.js); das gerade gewählte und die zuletzt gewürfelten kommen nicht sofort wieder.
   Diese Datei liefert nur den Knopf und die Auswahl. Was „Thema“ heißt und wie die Runde startet, steht im jeweiligen Quiz (Funktion roll).
   Geladen von suche.js direkt vor den Quiz-Dateien der Seite. Nicht verwechseln: zufallsquiz.js (Würfel-Reiter unten: zufälliges Quiz der Quiz-Seite) und zufall.js (Zufallsseite).
     GWRoll.btn({cls, label, attr, mini, id, title})  HTML des Knopfes; attr = Name des Attributs für die Aktion ("data-act"), mini = nur der Würfel (für die Leiste in der Runde)
     GWRoll.vals(select, skip)                         Werte eines Auswahlfelds, ohne leere und ohne die, für die skip(wert) wahr ist
     GWRoll.pick(key, list, cur, ok)                   zufälliger Wert aus list; key = Kennung des Quiz, cur = aktueller Wert, ok(wert) = hat noch offene Fragen
     GWRoll.spin(knopf)                                kurze Würfel-Drehung */
(function(){
"use strict";
if(window.GWRoll) return;
var D=document, MEM={}, KEEP=4;
var st=D.createElement("style"); st.id="gwRollCss";
st.textContent=".gw-die{display:inline-block;line-height:1}"
+".gw-roll.mini{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:44px;min-height:38px;padding:4px 12px;border:1px solid var(--line,#2a3442);border-radius:9px;background:var(--surface2,transparent);color:var(--text,inherit);font:500 14px var(--body,inherit);cursor:pointer}"
+".gw-roll.mini:hover{border-color:var(--accent,#00B2CA)}.gw-roll:focus-visible{outline:2px solid var(--accent,#00B2CA);outline-offset:2px}"
+"@media (prefers-reduced-motion:no-preference){.gw-roll.rolling .gw-die{animation:gwRoll .55s ease-out}}"
+"@keyframes gwRoll{0%{transform:rotate(0) scale(1)}40%{transform:rotate(200deg) scale(1.35)}100%{transform:rotate(360deg) scale(1)}}";
(D.head||D.documentElement).appendChild(st);
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function btn(o){
  o=o||{};
  var label=o.label||"Zufallsthema", title=o.title||"Würfeln: zufälliges Thema, in dem noch Fragen offen sind";
  return '<button type="button" class="'+esc(o.cls||"")+' gw-roll'+(o.mini?" mini":"")+'" '+(o.attr||"data-act")+'="roll"'+(o.id?' id="'+esc(o.id)+'"':"")+' title="'+esc(title)+'"'+(o.mini?' aria-label="'+esc(label)+'"':"")+'><span class="gw-die" aria-hidden="true">🎲</span>'+(o.mini?"":" "+esc(label))+'</button>';
}
function vals(sel,skip){
  var out=[]; if(!sel||!sel.options) return out;
  Array.prototype.forEach.call(sel.options,function(x){ if(!x.disabled&&x.value!==""&&!(skip&&skip(x.value))&&out.indexOf(x.value)<0) out.push(x.value); });
  return out;
}
function pick(key,list,cur,ok){
  var last=MEM[key]||(MEM[key]=[]), a=shuffle((list||[]).filter(function(v){ return v!==cur; })), v=null, i;
  function good(x){ try{ return !ok||!!ok(x); }catch(e){ return true; } }
  for(i=0;i<a.length&&v==null;i++) if(last.indexOf(a[i])<0&&good(a[i])) v=a[i];
  for(i=0;i<a.length&&v==null;i++) if(good(a[i])) v=a[i];
  if(v==null&&a.length) v=a[0];
  if(v!=null){ last.push(v); while(last.length>Math.min(KEEP,Math.max(0,a.length-1))) last.shift(); }
  return v;
}
function spin(b){ if(!b||!b.classList) return; b.classList.remove("rolling"); void b.offsetWidth; b.classList.add("rolling"); setTimeout(function(){ b.classList.remove("rolling"); },700); }
window.GWRoll={btn:btn,vals:vals,pick:pick,spin:spin};
})();
