/* Gemeinsame Bausteine der Seiten Mikrolernen (#heute), Hörtrainer, Praxislabor und Prompt-Generator (28.12.2026). Alle Klassen beginnen mit "nk-". */
(function(){
"use strict";
if(window.GWKit) return;
var s=document.createElement("style"); s.id="nkCss";
s.textContent=".nk{margin-top:22px;font:400 16px/1.55 var(--body);color:var(--text)}.nk h2{margin:0 0 6px;font:600 21px/1.3 var(--display,var(--body))}.nk h3{margin:18px 0 6px;font:600 17px/1.35 var(--display,var(--body))}.nk p{margin:0 0 10px}.nk .nk-mu{color:var(--muted);font-size:14.5px}"
+".nk-p{margin:0 0 18px;padding:18px 20px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}.nk-p>:last-child{margin-bottom:0}.nk-p.hi{border-color:var(--accent)}"
+".nk-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.nk-row.b{justify-content:space-between}"
+".nk-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:9px 18px;border:1px solid var(--line);border-radius:10px;background:var(--surface2);color:var(--text);font:500 15px var(--body);text-decoration:none;cursor:pointer}.nk-b:hover{border-color:var(--accent)}.nk-b.key{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}.nk-b:disabled{opacity:.5;cursor:default}.nk-b:focus-visible,.nk-o:focus-visible,.nk-c:focus-visible,.nk input:focus-visible,.nk textarea:focus-visible,.nk select:focus-visible{outline:2px solid var(--accent);outline-offset:2px}"
+".nk-b[aria-pressed=true],.nk-b[aria-current=true]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:600}"
+".nk-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px;margin:0 0 18px}"
+".nk-c{display:flex;flex-direction:column;gap:4px;min-width:0;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--text);font:400 15px/1.45 var(--body);text-align:left;text-decoration:none;cursor:pointer}.nk-c:hover{border-color:var(--accent)}.nk-c b{font:600 17px/1.3 var(--display,var(--body))}.nk-c small{font-size:14px;color:var(--muted)}.nk-c .nk-ok{margin-top:auto}"
+".nk-t{display:inline-block;padding:2px 9px;border:1px solid var(--line);border-radius:999px;font:500 13px/1.5 var(--body);color:var(--muted)}.nk-ok{color:var(--ok);font-weight:600;font-size:14px}"
+".nk label{display:block;font-weight:600}.nk label small{display:block;font-weight:400;color:var(--muted)}"
+".nk input[type=text],.nk textarea,.nk select{display:block;width:100%;box-sizing:border-box;min-height:44px;margin-top:4px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font:400 16px/1.5 var(--body)}.nk textarea{resize:vertical;min-height:110px}"
+".nk-q{margin:0 0 18px;padding:0;border:0;min-width:0}.nk-q legend{padding:0;margin:0 0 8px;font:600 16.5px/1.4 var(--body)}.nk-os{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}@media (max-width:640px){.nk-os{grid-template-columns:1fr}}"
+".nk-o{display:flex;gap:10px;align-items:baseline;min-height:46px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font:400 15.5px/1.4 var(--body);text-align:left;cursor:pointer}.nk-o i{font:500 14px var(--mono,monospace);font-style:normal;color:var(--muted)}.nk-o:hover:not(:disabled){border-color:var(--accent)}.nk-o[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.nk-o:disabled{cursor:default;opacity:1}.nk-o.ok{border-color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok)}.nk-o.no{border-color:var(--bad,#FF8A80);box-shadow:inset 0 0 0 1px var(--bad,#FF8A80)}"
+".nk-fb{margin:8px 0 0;padding:10px 14px;border-left:3px solid var(--ok);background:var(--surface2);border-radius:0 10px 10px 0;font-size:15px}.nk-fb.no{border-color:var(--bad,#FF8A80)}"
+".nk-bar{height:8px;border-radius:999px;background:var(--surface2);overflow:hidden}.nk-bar i{display:block;height:100%;background:var(--accent)}"
+".nk-ck{display:flex!important;gap:10px;align-items:flex-start;padding:6px 0;font-weight:400!important}.nk-ck input{width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:var(--accent)}"
+".nk-v{margin:0;padding:0;list-style:none}.nk-v li{padding:6px 0;border-top:1px solid var(--line)}.nk-v li:first-child{border-top:0}";
document.head.appendChild(s);
function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function get(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||"null"); return v&&typeof v==="object"?v:d; }catch(e){ return d; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function duck(t){ return "https://duck.ai/?q="+encodeURIComponent(t); }
function json(u){ return fetch(u,{cache:"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
/* Text einer Antwort bei Duck.ai prüfen lassen: nur auf Klick, höchstens 2.000 Zeichen */
function check(task,text){ return duck("Ich lerne IT-Englisch (Niveau A2–B1). Aufgabe: \""+task+"\"\n\nMein Text:\n"+String(text).slice(0,2000)+"\n\nBitte antworte auf Deutsch: 1. Zeige meinen Text korrigiert auf Englisch. 2. Erkläre höchstens fünf Fehler kurz. 3. Nenne zwei nützliche englische Formulierungen zu dieser Situation. 4. Sag mir, was schon gut war."); }
function copy(t,b){ var o=b.textContent, f=function(x){ b.textContent=x; setTimeout(function(){ b.textContent=o; },2200); }; try{ navigator.clipboard.writeText(t).then(function(){ f("Kopiert"); },function(){ f("Bitte von Hand kopieren"); }); }catch(e){ f("Bitte von Hand kopieren"); } }
/* start(route, fn): fn beim ersten Öffnen der Seite, danach fn.open() bei jedem weiteren */
function start(route,first,again){ var on=false; function go(){ if(location.hash.slice(1).split("?")[0]!==route) return; if(!on){ on=true; first(); } else if(again) again(); } window.addEventListener("hashchange",go); if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",go); else go(); }
function top(el){ var y=el.getBoundingClientRect().top+scrollY-110; if(scrollY>y) window.scrollTo({top:Math.max(0,y)}); }
window.GWKit={esc:esc,get:get,put:put,shuffle:shuffle,duck:duck,json:json,check:check,copy:copy,start:start,top:top,L:["A","B","C","D"]};
})();
