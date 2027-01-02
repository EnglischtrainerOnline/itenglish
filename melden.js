/* Fehler melden (28.12.2026): Link im Fuß jeder Seite, geladen von suche.js. Kein Server: Die Meldung öffnet sich als E-Mail an den Trainer oder wird kopiert (z. B. für MS Teams).
   Markierter Text und die sichtbare Aufgabe kommen automatisch in die Meldung. Ein Quiz kann genau eine Frage melden lassen: GWMelden.open({q: Text der Frage mit Antworten, t: Titel des Quiz, a: Bereich, z. B. „Grammatik · Unit 12“}), z. B. der Knopf „Frage melden“ in quiz/quiz.js (2.1.2027).
   Fragen, die in einem Quiz mit „unklar oder falsch“ gemerkt wurden (Feld fl), kann man mitschicken. */
(function(){
"use strict";
if(window.GWMelden) return;
var TO="englischtraineronline@startmail.com", D=document, box=null, last=null, one=null;   /* one: {q,t}, wenn eine einzelne Quizfrage gemeldet wird */
var WHAT=["Falsche Lösung","Tippfehler","Übersetzung","Link geht nicht","Funktioniert nicht","Etwas anderes"];
/* Gründe für eine Quizfrage; die ersten passen zum Bereich (one.a) */
var WHATQ=["Zwei Antworten sind richtig","Falsche Lösung","Die Frage ist unklar","Die Frage ist zu leicht","Die Frage ist zu schwer","Tippfehler","Etwas anderes"];
var WHATA=[[/^(Grammatik|Zeitentafel|Häufige Fehler)/,["Eine andere Form ist auch richtig","Die Erklärung stimmt nicht"]],[/^(Wortlisten|Niveau B2|Redemittel|Lesetrainer|Kino|Kollokationen|Mündliche)/,["Die Übersetzung passt nicht"]],[/^(Prompts)/,["Die Erklärung stimmt nicht"]],[/./,["Fachlich falsch","Der Inhalt ist veraltet"]]];
function why(){ if(!one) return WHAT; return WHATA.filter(function(x){ return x[0].test(one.a); })[0][1].concat(WHATQ); }
var QUIZ=[["vqProg1","Vokabelquiz"],["sqProg1","Satz-Check"],["pqProg1","Partikelverben"],["lqProg1","Verbindungswörter"],["rqProg1","Recherche-Quiz"],["hqProg1","Geschichtsquiz"],["pxProg1","Prüfungstrainer"]];
function esc(x){ return String(x==null?"":x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function flags(){ var o=[]; QUIZ.forEach(function(q){ try{ var p=JSON.parse(localStorage.getItem(q[0])||"null"); (p&&Array.isArray(p.fl)?p.fl:[]).forEach(function(f){ var t=typeof f==="string"?f:JSON.stringify(f); if(t) o.push(q[1]+": "+t); }); }catch(e){} }); return o; }
function vis(e){ return e&&e.offsetParent!==null&&e.innerText.trim(); }
function around(){
  var s=String(window.getSelection&&window.getSelection()||"").replace(/\s+/g," ").trim(); if(s) return s.slice(0,400);
  var l=D.querySelectorAll('[class*="-stage"],.nk-p.hi,[class$="-qt"],[class*="-arena"],#card'); for(var i=0;i<l.length;i++) if(vis(l[i])) return l[i].innerText.replace(/\s+/g," ").trim().slice(0,400);
  return "";
}
function css(){ if(D.getElementById("gwmCss")) return; var s=D.createElement("style"); s.id="gwmCss"; s.textContent=".gwmd{position:fixed;inset:0;margin:auto;width:min(560px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;padding:22px;border:1px solid #2B4152;border-radius:16px;background:#111A22;color:#E8F0F5;font:400 16px/1.5 Outfit,system-ui,sans-serif}.gwmd::backdrop{background:rgba(3,8,12,.7)}.gwmd h2{margin:0 0 8px;font-size:22px}.gwmd p{margin:0 0 12px;color:#A9BBC8;font-size:15px}.gwmd label{display:block;margin:0 0 12px;font-weight:600}.gwmd textarea,.gwmd select{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:9px 12px;min-height:44px;border:1px solid #2B4152;border-radius:10px;background:#0A0F14;color:#E8F0F5;font:400 16px/1.45 Outfit,system-ui,sans-serif}.gwmd .c{display:flex;gap:10px;font-weight:400}.gwmd .c input{width:20px;height:20px;flex:none;margin:2px 0 0}.gwmd .r{display:flex;flex-wrap:wrap;gap:10px}.gwmd button,.gwmd .r a{display:inline-flex;align-items:center;min-height:44px;padding:9px 18px;border:1px solid #2B4152;border-radius:10px;background:#17232F;color:#E8F0F5;font:500 15px Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}.gwmd .r .k{background:var(--gwa,var(--accent,#00B2CA));border-color:transparent;color:#031E24;font-weight:600}.gwmd :focus-visible{outline:2px solid #fff;outline-offset:2px}.gwml{font:inherit;background:none;border:0;padding:0;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.gwmf{padding:18px 20px 28px;text-align:center;font:400 14px/1.5 Outfit,system-ui,sans-serif;color:#92A8B8}@media print{.gwml,.gwmf{display:none}}"; D.head.appendChild(s); }
function text(){
  var q=function(s){ return box.querySelector(s); }, f=flags(), t="Seite: "+D.title.split(/ [·|] /)[0]+"\nAdresse: "+location.href+(one?"\nQuiz: "+one.a+", "+one.t:"")+"\nWas: "+q("#gwmW").value+"\n\nMeine Nachricht:\n"+(q("#gwmT").value.trim()||"(keine)");
  if(q("#gwmQ").value.trim()) t+="\n\nStelle:\n"+q("#gwmQ").value.trim(); if(q("#gwmF")&&q("#gwmF").checked) t+="\n\nGemerkte Fragen ("+f.length+"):\n- "+f.join("\n- "); return t;
}
function link(){ var t=text(), cut=t.length>1700; box.querySelector("#gwmM").href="mailto:"+TO+"?subject="+encodeURIComponent(one?"Quizfrage: "+one.a+", "+one.t:"Fehler im IT English Gateway: "+D.title.split(/ [·|] /)[0])+"&body="+encodeURIComponent(cut?t.slice(0,1600)+"\n… (gekürzt)":t); box.querySelector("#gwmN").textContent=cut?"Die Meldung ist lang und wird in der E-Mail gekürzt. Mit „Text kopieren“ nimmst du alles mit.":""; }
function open(x){
  css(); one=x&&x.q?{q:String(x.q),t:String(x.t||"Quiz"),a:String(x.a||"Quiz")}:null; last=D.activeElement; var a=one?one.q:around(), f=one?[]:flags(); if(box) box.remove(); box=D.createElement("dialog"); box.className="gwmd"; box.lang="de"; box.setAttribute("aria-labelledby","gwmH");
  box.innerHTML='<h2 id="gwmH">'+(one?"Frage melden":"Fehler melden")+'</h2><p>'+(one?'<b>'+esc(one.a+", "+one.t)+'</b><br>':'')+'Danke, dass du hilfst! Deine Meldung geht als E-Mail an den Trainer. Du siehst sie, bevor du sie abschickst.</p><label>Was stimmt nicht?<select id="gwmW">'+why().map(function(w){ return "<option>"+w+"</option>"; }).join("")+'</select></label><label>Beschreib es kurz<textarea id="gwmT" rows="3"></textarea></label><label>Um diese Stelle geht es<textarea id="gwmQ" rows="'+(one?8:3)+'">'+esc(a)+'</textarea></label>'+(f.length?'<label class="c"><input type="checkbox" id="gwmF" checked><span>'+(f.length===1?"Eine gemerkte Frage":f.length+" gemerkte Fragen")+' aus deinen Quiz mitschicken</span></label>':"")+'<p id="gwmN" role="status"></p><div class="r"><a class="k" id="gwmM" href="#">E-Mail öffnen</a><button type="button" id="gwmC">Text kopieren</button><button type="button" id="gwmX">Schließen</button></div>';
  D.body.appendChild(box); box.addEventListener("input",link); box.addEventListener("change",link); link();
  box.querySelector("#gwmX").onclick=function(){ box.close(); }; box.querySelector("#gwmC").onclick=function(){ var b=this, s=function(x){ b.textContent=x; }; try{ navigator.clipboard.writeText(text()).then(function(){ s("Kopiert"); },function(){ s("Kopieren geht hier nicht"); }); }catch(e){ s("Kopieren geht hier nicht"); } };
  box.addEventListener("click",function(e){ if(e.target===box) box.close(); }); box.addEventListener("close",function(){ if(last&&last.focus) last.focus({preventScroll:true}); });
  if(box.showModal) box.showModal(); else box.setAttribute("open",""); box.querySelector("#gwmW").focus();
}
function button(t){ var b=D.createElement("button"); b.type="button"; b.className="gwml"; b.textContent=t; b.addEventListener("click",open); return b; }
function init(){
  if(D.querySelector(".gwml")) return; css(); var l=[].slice.call(D.querySelectorAll("footer")).filter(function(f){ return !f.closest("[hidden],dialog,section.page"); }), f=l[l.length-1];
  if(f){ var a=f.querySelector('a[href*="datenschutz"]')||f.querySelector('a[href*="impressum"]'), b=button("Fehler melden"); if(a){ a.parentNode.insertBefore(b,a.nextSibling); b.style.marginLeft=getComputedStyle(a.parentNode).display.indexOf("flex")>-1?"0":"14px"; } else { f.appendChild(D.createTextNode(" ")); f.appendChild(b); } }
  else { var p=D.createElement("div"); p.className="gwmf"; p.lang="de"; p.appendChild(button("Fehler melden")); D.body.appendChild(p); }
}
/* Frage im Quiz gemerkt: gleich anbieten, sie zu schicken */
D.addEventListener("click",function(e){ var b=e.target&&e.target.closest&&e.target.closest('[data-act="flag"],[data-act="report"]'); if(!b||b.hasAttribute("aria-pressed")||b.nextSibling&&b.nextSibling.className==="gwml") return; setTimeout(function(){ if(!D.contains(b)) b=D.querySelector('[data-act="report"][disabled]'); if(!b||b.nextSibling&&b.nextSibling.className==="gwml") return; css(); var x=button("An den Trainer schicken"); x.style.marginLeft="10px"; b.parentNode.insertBefore(x,b.nextSibling); },0); });
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
window.GWMelden={open:open,text:function(){ return box?text():""; }};
})();
