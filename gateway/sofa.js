(function(){
"use strict";
/* Sofa-Modus (gemeinsame Version für alle Quizze und Spiele außer dem Recherche-Quiz, das seine eigene Kopie in rquiz.js hat).
   Die Karten laufen von selbst: Q_SEC Sekunden Frage, danach A_SEC Sekunden Auflösung, bis zum Beenden. Punkte gibt es nur für die Zeit (10 je 5 Minuten, rangliste.js: GWSofaBeat).
   Jedes Spiel erzeugt mit GWSofa.create({...}) eine eigene Instanz und liefert die Karten über next():
     { tag, task, taskA, q (HTML), qa (HTML oder Funktion, optional: Anzeige in der Auflösung), opts:[{label, ok}] (optional), ex (HTML oder Funktion) }
   Optionen: host (Element oder Funktion), next, onOff (nach dem Beenden: Startansicht neu zeichnen), card (eigener Rahmen),
   tools (Funktion: eigener Vollbild-Knopf des Spiels als HTML) und isFull (Funktion: Spiel ist im eigenen Vollbild).
   Zeiten ändern: nur die zwei Zahlen in der nächsten Zeile. */
var Q_SEC=12, A_SEC=12;
/* GWPause: Klick auf einen Duck.ai-Link (irgendwo auf der Seite) hält das laufende Spiel an, bis "Weiter spielen" geklickt wird.
   on(fn): fn wird bei jedem solchen Klick aufgerufen und hält sein Spiel an, falls es gerade läuft.
   note(host,resume,ref): Hinweis mit Knopf am Anfang von host (oder vor ref). clear(host): Hinweis entfernen. */
(function(){
  var L=[], C=".gwdk-note{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--surface2);color:var(--text);font:500 15px/1.4 var(--body);text-align:left;position:relative;z-index:5}.gwdk-note span{flex:1 1 200px}.gwdk-note button{min-height:40px;padding:0 18px;border-radius:10px;border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);font:600 15px var(--body);cursor:pointer}.gwdk-note button:focus-visible{outline:3px solid var(--text);outline-offset:2px}";
  function clear(host){ if(host) host.querySelectorAll(".gwdk-note").forEach(function(n){ n.parentNode.removeChild(n); }); }
  function note(host,resume,ref){
    if(!host) return; clear(host);
    if(!document.getElementById("gwdkCss")){ var st=document.createElement("style"); st.id="gwdkCss"; st.textContent=C; document.head.appendChild(st); }
    var d=document.createElement("div"); d.className="gwdk-note"; d.setAttribute("role","status");
    d.innerHTML='<span><b>Pause.</b> Lies in Ruhe die Erklärung bei Duck.ai. Das Spiel wartet auf dich.</span><button type="button">Weiter spielen</button>';
    d.querySelector("button").addEventListener("click",function(e){ e.stopPropagation(); clear(host); resume(); });
    host.insertBefore(d,ref||host.firstChild);
  }
  function hit(e){
    if(e.type==="auxclick"&&e.button!==1) return;
    var a=e.target&&e.target.closest&&e.target.closest("a[href]"); if(!a||!/(^|\.)duck\.ai$/.test(a.hostname)) return;
    L.forEach(function(f){ try{ f(); }catch(x){} });
  }
  document.addEventListener("click",hit,true); document.addEventListener("auxclick",hit,true);
  window.GWPause={on:function(f){ L.push(f); },note:note,clear:clear};
})();
var LETTERS=["A","B","C","D","E","F"];
var CSS=""
+".gsf{--gsf-bad:#FF7A7A;text-align:left;color:var(--text);font-family:var(--body)}"
+".gsf.gsf-card{padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);margin:0 0 16px}"
+".gsf-in{width:100%}"
+".gsf-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}"
+".gsf-badge{display:inline-flex;align-items:center;min-height:28px;padding:2px 10px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);font:600 12.5px/1.3 var(--display);letter-spacing:.02em;color:var(--text);max-width:100%;overflow-wrap:anywhere}"
+".gsf-badge.gsf-tag{color:var(--accent)}"
+".gsf-bar{flex:1 1 120px;height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;min-width:80px}"
+".gsf-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,var(--accent),var(--ok))}"
+".gsf-sec{font:500 13px var(--mono);color:var(--muted);white-space:nowrap}"
+".gsf-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+".gsf .gsf-btn{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:600 13.5px var(--body);cursor:pointer}"
+".gsf .gsf-btn:hover{border-color:var(--accent)}"
+".gsf .gsf-btn.gsf-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}"
+".gsf-task{margin:16px 0 8px;font-size:15px;color:var(--muted)}.gsf-task b{color:var(--text)}"
+".gsf-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent);box-shadow:0 0 26px rgba(0,178,202,.14)}"
+".gsf-q.gsf-rev{border-color:var(--ok);box-shadow:0 0 26px rgba(61,220,151,.2)}"
+".gsf-qt{font:500 clamp(20px,3.2vw,30px)/1.4 var(--body);color:var(--text);margin:0;overflow-wrap:anywhere}"
+".gsf-qt small{display:block;margin-top:8px;font-size:.62em;line-height:1.45;color:var(--muted)}.gsf-qt small b{color:var(--text);font-weight:500}"
+".gsf-term{font-family:var(--mono);font-size:1.15em;font-weight:600}"
+".gsf-gap{display:inline-block;min-width:3.4em;padding:0 .2em;border-bottom:3px solid var(--accent);color:var(--accent);text-align:center;line-height:1.15}"
+".gsf-gap.gsf-fill{border-color:var(--ok);color:var(--ok);font-weight:600}"
+".gsf-lines{display:grid;gap:8px}"
+".gsf-line{display:grid;grid-template-columns:minmax(120px,170px) 1fr;gap:6px 14px;align-items:baseline;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface)}"
+".gsf-line.gsf-miss{border:2px dashed var(--accent)}.gsf-line.gsf-got{border:2px solid var(--ok);background:rgba(61,220,151,.1)}"
+".gsf-kind{font:600 12.5px var(--display);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}"
+".gsf-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+".gsf-opts.gsf-one{grid-template-columns:1fr}"
+".gsf-opt{display:flex;align-items:center;gap:12px;min-height:62px;padding:8px 14px;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);font:500 clamp(17px,2.4vw,22px)/1.3 var(--body);min-width:0;overflow-wrap:anywhere}"
+".gsf-opt kbd{flex:0 0 28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--bg);border:1px solid var(--line);font:600 13px var(--mono);color:var(--accent)}"
+".gsf-opt.gsf-ok{border-color:var(--ok);background:rgba(61,220,151,.12)}.gsf-opt.gsf-ok kbd{background:var(--ok);color:#052014;border-color:var(--ok)}"
+".gsf-rev .gsf-opt:not(.gsf-ok){opacity:.35}"
+".gsf-ex{margin-top:14px;padding:14px 16px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok);font-size:clamp(15px,2vw,18px);overflow-wrap:anywhere}"
+".gsf-ex b{color:var(--ok)}.gsf-ex p{margin:8px 0 0}.gsf-ex p:first-child{margin-top:0}.gsf-ex a{color:var(--accent);text-decoration:underline;text-underline-offset:2px}"
+".gsf-ex .gsf-lab{display:block;font:600 11.5px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+".gsf-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}.gsf-keys kbd{font:500 12px var(--mono);padding:2px 6px;border-radius:5px;border:1px solid var(--line);background:var(--surface2);color:var(--text)}"
+".gsf.gsf-fs{position:fixed;inset:0;z-index:1000;margin:0;border:0;border-radius:0;overflow:auto;display:flex;flex-direction:column;padding:clamp(10px,3vh,30px) clamp(8px,2vw,28px);background:radial-gradient(1200px 600px at 50% 0%,#0f2230 0%,var(--bg) 70%)}"
+".gsf.gsf-fs .gsf-in{max-width:1120px;margin:auto}"
+".gsf.gsf-fs .gsf-qt{font-size:clamp(22px,3.4vw,34px)}"
+"@media (max-width:720px){.gsf-opts{grid-template-columns:1fr}.gsf-tools{margin-left:0}.gsf-keys{display:none}.gsf-line{grid-template-columns:1fr}.gsf.gsf-card{padding:12px}}";

function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function css(){ if(!document.getElementById("gsfCss")){ var st=document.createElement("style"); st.id="gsfCss"; st.textContent=CSS; document.head.appendChild(st); } }
function val(v){ return typeof v==="function"?v():v; }
var ALL=[];

function create(cfg){
  var st={on:false,paused:false,phase:"q",t:0,left:0,iv:0,card:null,wrap:null,fs:false,nat:false};
  function host(){ return typeof cfg.host==="function"?cfg.host():cfg.host; }
  function gameFull(){ return !!(cfg.isFull&&cfg.isFull()); }
  function total(){ return (st.phase==="q"?Q_SEC:A_SEC)*1000; }
  function draw(){ for(var i=0;i<25;i++){ var c=null; try{ c=cfg.next(); }catch(e){ c=null; } if(c) return c; } return null; }
  function shown(){ if(!st.wrap||!st.wrap.isConnected) return false; var p=st.wrap.closest("section.page"); return !(p&&p.hidden); }
  function setFs(on){
    st.fs=!!on; if(!st.fs) st.nat=false;
    if(st.wrap) st.wrap.classList.toggle("gsf-fs",st.fs);
    try{ document.documentElement.style.overflow=st.fs?"hidden":""; }catch(e){}
    try{
      if(st.fs&&st.wrap){ var rq=st.wrap.requestFullscreen||st.wrap.webkitRequestFullscreen; if(rq){ var pr=rq.call(st.wrap); if(pr&&pr.catch) pr.catch(function(){}); } }
      else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
    }catch(e){}
    var b=st.wrap&&st.wrap.querySelector('[data-gsf="full"]'); if(b){ b.textContent=st.fs?"Vollbild beenden":"Vollbild"; b.setAttribute("aria-pressed",st.fs?"true":"false"); }
  }
  function stop(){
    if(st.iv){ clearInterval(st.iv); st.iv=0; }
    if(st.fs) setFs(false);
    st.on=false; st.paused=false; st.card=null;
    if(st.wrap&&st.wrap.parentNode) st.wrap.parentNode.removeChild(st.wrap);
    st.wrap=null;
  }
  function off(){ var was=st.on; stop(); if(was&&cfg.onOff){ try{ cfg.onOff(); }catch(e){} } }
  function start(){
    css(); stop();
    var h=host(); if(!h) return false;
    var c=draw(); if(!c) return false;
    st.on=true; st.card=c; st.phase="q"; st.t=Date.now();
    h.innerHTML=""; st.wrap=document.createElement("div"); st.wrap.className="gsf"+(cfg.card?" gsf-card":""); h.appendChild(st.wrap);
    st.wrap.addEventListener("click",onClick);
    paint();
    st.iv=setInterval(tick,250);
    return true;
  }
  function advance(){ var c=draw(); if(!c){ off(); return; } st.card=c; st.phase="q"; st.t=Date.now(); paint(); }
  function tick(){
    if(!st.on) return;
    if(!st.wrap||!st.wrap.isConnected){ stop(); return; }
    if(st.paused) return;
    if(shown()) { if(window.GWSofaBeat) window.GWSofaBeat(); }   /* Punkte für die Zeit: rangliste.js */
    var tot=total(), left=Math.max(0,tot-(Date.now()-st.t));
    var b=st.wrap.querySelector("[data-gsf-bar]"), c=st.wrap.querySelector("[data-gsf-sec]");
    if(b) b.style.width=(left/tot*100)+"%"; if(c) c.textContent=Math.ceil(left/1000);
    if(left<=0){ if(st.phase==="q"){ st.phase="a"; st.t=Date.now(); paint(); } else advance(); }
  }
  function paint(){
    var c=st.card; if(!c||!st.wrap) return;
    var rev=st.phase==="a", opts=c.opts||null, ex=rev?val(c.ex):"";
    var full=cfg.tools?cfg.tools():'<button type="button" class="gsf-btn" data-gsf="full" aria-pressed="'+(st.fs?"true":"false")+'">'+(st.fs?"Vollbild beenden":"Vollbild")+'</button>';
    var h='<div class="gsf-in"><div class="gsf-top"><span class="gsf-badge">🛋 Sofa-Modus</span>'+(c.tag?'<span class="gsf-badge gsf-tag">'+esc(c.tag)+'</span>':'')
    +'<div class="gsf-bar" aria-hidden="true"><i data-gsf-bar></i></div><span class="gsf-sec"><span data-gsf-sec>'+(rev?A_SEC:Q_SEC)+'</span> s</span>'
    +'<div class="gsf-tools"><button type="button" class="gsf-btn" data-gsf="pause" aria-pressed="'+(st.paused?"true":"false")+'">'+(st.paused?"Weiter":"Pause")+'</button>'+full+'<button type="button" class="gsf-btn gsf-go" data-gsf="off">Sofa-Modus beenden</button></div></div>'
    +'<p class="gsf-task">'+(rev?(c.taskA||(opts?"Die <b>richtige Antwort</b> ist markiert.":"Hier ist die <b>Lösung</b>.")):((c.task?c.task+" ":"")+"Denk kurz nach: In <b>"+Q_SEC+" Sekunden</b> kommt die Auflösung."))+'</p>'
    +'<div class="gsf-q'+(rev?" gsf-rev":"")+'" aria-live="polite"><div class="gsf-qt">'+((rev&&c.qa!=null)?val(c.qa):c.q)+'</div>';
    if(opts) h+='<div class="gsf-opts'+(opts.length<3?" gsf-one":"")+'">'+opts.map(function(o,i){ return '<div class="gsf-opt'+(rev&&o.ok?" gsf-ok":"")+'"><kbd>'+LETTERS[i]+'</kbd><span>'+esc(o.label)+'</span></div>'; }).join("")+'</div>';
    h+='</div>';
    if(rev&&ex) h+='<div class="gsf-ex">'+ex+'</div>';
    h+='<p class="gsf-keys">Du musst nichts anklicken. Zum Beenden: <b>Sofa-Modus beenden</b> oder <kbd>Esc</kbd>, zum Anhalten <kbd>Leertaste</kbd>.</p></div>';
    st.wrap.innerHTML=h;
    var tot=total(), left=st.paused?st.left:Math.max(0,tot-(Date.now()-st.t)), b=st.wrap.querySelector("[data-gsf-bar]"), s=st.wrap.querySelector("[data-gsf-sec]");
    if(b) b.style.width=(left/tot*100)+"%"; if(s) s.textContent=Math.ceil(left/1000);
  }
  function pause(){
    if(!st.on) return;
    window.GWPause.clear(st.wrap);
    if(st.paused){ st.paused=false; st.t=Date.now()-(total()-st.left); }
    else { st.paused=true; st.left=Math.max(0,total()-(Date.now()-st.t)); }
    var bt=st.wrap&&st.wrap.querySelector('[data-gsf="pause"]'); if(bt){ bt.textContent=st.paused?"Weiter":"Pause"; bt.setAttribute("aria-pressed",st.paused?"true":"false"); }
  }
  function onClick(e){
    var b=e.target.closest("[data-gsf]"); if(!b) return; var a=b.getAttribute("data-gsf");
    if(a==="pause") pause(); else if(a==="off") off(); else if(a==="full") setFs(!st.fs);
  }
  var inst={
    start:start, stop:stop, off:off, pause:pause,
    on:function(){ return st.on; },
    refresh:function(){ if(st.on&&st.phase==="a") paint(); },
    _key:function(e){
      if(!st.on||!shown()||e.ctrlKey||e.metaKey||e.altKey) return;
      var tag=e.target&&e.target.tagName;
      if(e.key==="Escape"){ if(st.fs) setFs(false); else if(!gameFull()) off(); }
      else if(e.key===" "&&tag!=="BUTTON"&&tag!=="INPUT"&&tag!=="TEXTAREA"&&tag!=="SELECT"&&(tag!=="A"||st.paused)){ e.preventDefault(); pause(); }
    },
    _duck:function(){ if(!st.on||st.paused||!shown()) return; pause(); window.GWPause.note(st.wrap.querySelector(".gsf-in"),function(){ if(st.paused) pause(); },st.wrap.querySelector(".gsf-task")); },
    _hash:function(){ if(st.on&&!shown()) off(); },
    _fs:function(){
      var fe=document.fullscreenElement||document.webkitFullscreenElement;
      if(st.fs&&fe&&fe===st.wrap) st.nat=true; else if(st.fs&&st.nat&&!fe) setFs(false);
    }
  };
  ALL.push(inst);
  return inst;
}

document.addEventListener("keydown",function(e){ ALL.forEach(function(i){ i._key(e); }); });
window.GWPause.on(function(){ ALL.forEach(function(i){ i._duck(); }); });
window.addEventListener("hashchange",function(){ setTimeout(function(){ ALL.forEach(function(i){ i._hash(); }); },0); });
document.addEventListener("fullscreenchange",function(){ ALL.forEach(function(i){ i._fs(); }); });
document.addEventListener("webkitfullscreenchange",function(){ ALL.forEach(function(i){ i._fs(); }); });

window.GWSofa={create:create,Q:Q_SEC,A:A_SEC,esc:esc,
  /* fertiger Start-Knopf-Tooltip, damit alle Seiten denselben Text haben */
  tip:"Die Fragen laufen von selbst: "+Q_SEC+" Sekunden Frage, "+A_SEC+" Sekunden Auflösung. Für je 5 Minuten gibt es 10 Punkte"};
})();
