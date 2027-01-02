/* Gruppennachricht (#nachricht, 2.1.2027): eine Nachricht an die Gruppe über Discord, MS Teams, Second Life oder WhatsApp.
   1. Für alle: Vorlage wählen, anpassen, kopieren, Discord oder Second Life öffnen, einfügen. Die Seite sendet dabei nichts.
   2. Für den Trainer: direkt senden. Erscheint nur mit der Adresse #nachricht?trainer oder auf einem Gerät mit gespeichertem Code, und nur mit SERVER.
      SERVER = Adresse der Web-App (endet mit /exec), Anleitung: tools/nachrichten/README.md. Leer = nur Teil 1.
   Geheimes (Discord-Webhook, Codes) steht nie hier, sondern in den Skripteigenschaften der Web-App.
   Neue Vorlage: eine Zeile in V [Name, Text]. [...] füllt man selbst aus. */
(function(){
"use strict";
var SERVER="";
var MAX=900, KEY="gwNaCode", app=document.getElementById("naApp"), W=window.GWDiscord; if(!app) return;
var V=[
 ["Treffen in Second Life","Hi everyone! We are meeting in Second Life at [time].\nPlace: Virtlantis, [place].\nAll levels are welcome. See you there!"],
 ["Sprechrunde auf Discord","Hi everyone! We are practicing speaking on Discord at [time].\nTopic: [topic]\nAll levels are welcome. Who would like to join?"],
 ["Treffen in MS Teams","Hi everyone! We are meeting in MS Teams at [time].\nTopic: [topic]\nAll levels are welcome. Who is coming?"],
 ["Unterricht beginnt","Good morning, everyone! Our lesson starts at [time]. See you there!"],
 ["Pause","Break time! We will be back at [time]."],
 ["Aufgabe","Here is our next task: [task]\nPlease finish it by [time]. Questions are always welcome."],
 ["Quiz","Quiz time! We are starting at [time]. The topic is [topic]. Good luck!"],
 ["Neuer Termin","Please note: our meeting has moved to [day] at [time]. Thank you for understanding!"],
 ["Frage an alle","Hi everyone! I have a question about [topic]: [question]\nThank you for any ideas!"]
];
var esc=function(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
var css=document.createElement("style"); css.textContent=
'#naApp .na-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:18px}#naApp .na-two .nk-p{display:flex;flex-direction:column;margin:0}#naApp ol{margin:0 0 14px;padding-left:22px}#naApp li{margin:0 0 6px}#naApp .na-two .nk-row{margin-top:auto}'+
'#naApp textarea{min-height:170px}#naApp .na-c{margin:8px 0 0;font-size:14.5px;color:var(--muted)}#naApp .na-bad{color:var(--warn,#F7A541);font-weight:600}#naApp .na-st{min-height:1.5em;margin:12px 0 0;font-weight:600}#naApp .na-w{display:flex;gap:10px;align-items:center;min-height:44px;font-weight:500}#naApp .na-w input{width:20px;height:20px;accent-color:var(--accent);margin:0}#naApp .na-h{margin:0 0 18px}#naApp input[type=password]{display:block;width:100%;max-width:420px;box-sizing:border-box;min-height:44px;margin-top:4px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--text);font:400 16px/1.5 var(--body)}#naApp a:not([class]){color:var(--accent);text-decoration:underline;text-underline-offset:3px}';
document.head.appendChild(css);

function load(){ try{ return localStorage.getItem(KEY)||sessionStorage.getItem(KEY)||""; }catch(e){ return ""; } }
function save(c,stay){ try{ localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); if(c) (stay?localStorage:sessionStorage).setItem(KEY,c); }catch(e){} }
var code=load(), info=null, sid="", busy=false;
function size(t){ return new TextEncoder().encode(t).length; }
function el(i){ return document.getElementById(i); }
function text(){ return el("naText").value.replace(/\r\n?/g,"\n").trim(); }
function say(t,bad){ var s=el("naSt"); if(s){ s.textContent=t; s.classList.toggle("na-bad",!!bad); } }

app.innerHTML='<div class="nk"><h2>1. Nachricht schreiben</h2><p class="nk-mu">Wähle eine Vorlage oder schreib selbst. Ersetze alles in eckigen Klammern.</p>'+
 '<div class="nk-row na-h" role="group" aria-label="Vorlagen">'+V.map(function(v,i){ return '<button type="button" class="nk-b" data-v="'+i+'">'+esc(v[0])+'</button>'; }).join("")+'</div>'+
 '<label for="naText">Deine Nachricht auf Englisch</label><textarea id="naText" lang="en" spellcheck="true"></textarea><p class="na-c" id="naCount" aria-live="polite"></p>'+
 '<div class="nk-row" style="margin:12px 0 28px"><button type="button" class="nk-b key" id="naCopy">Nachricht kopieren</button></div>'+
 '<div id="naTr"></div>'+
 '<h2>2. An die Gruppe senden</h2><p class="nk-mu">Jeder Knopf kopiert deine Nachricht gleich mit. Schreib bitte immer an die ganze Gruppe, nicht an einzelne Personen.</p>'+
 '<div class="na-two">'+(W&&W.on?'<section class="nk-p"><h3 style="margin-top:0">Discord</h3><ol><li>Öffne den Kanal'+(W.homeName?' #'+esc(W.homeName):'')+'.</li><li>Füge die Nachricht ein (Strg+V) und drück Enter.</li></ol><p class="nk-mu">Noch nicht Mitglied? '+W.join("Server beitreten","na-join")+'</p><div class="nk-row" data-copy>'+W.meet("nk-b")+'</div></section>':'')+
 (W&&W.aim?'<section class="nk-p"><h3 style="margin-top:0">MS Teams</h3><ol><li>Öffne das Teilen-Fenster von Teams und melde dich an, wenn nötig.</li><li>Wähle den Gruppenchat oder den Kanal deines Kurses und teile die Nachricht.</li></ol><p class="nk-mu">Am besten am Computer mit Chrome oder Edge. Mit einem Gastkonto geht das Fenster nicht: Füge die Nachricht dann in Teams selbst ein (Strg+V).</p><div class="nk-row" data-copy><a class="nk-b" data-ch="teams" href="https://teams.microsoft.com/" target="_blank" rel="noopener noreferrer">In MS Teams teilen ↗</a></div></section>':'')+
 '<section class="nk-p"><h3 style="margin-top:0">Second Life</h3><ol><li>Starte Second Life. Du landest auf Virtlantis.</li><li>Öffne im Viewer die Liste deiner Gruppen und dann den Chat der Virtlantis-Gruppe.</li><li>Füge die Nachricht ein (Strg+V) und drück Enter.</li></ol><p class="nk-mu">Du brauchst ein Konto, den Viewer und die Mitgliedschaft in der Gruppe. Ein anderes Ziel findest du auf der Seite <a href="#virtual-world">Virtlantis</a>.</p><div class="nk-row" data-copy><a class="nk-b" href="'+(W&&W.sl||"secondlife://Virtlantis/128/128/23")+'">Second Life starten</a></div></section>'+
 (W&&W.aim?'<section class="nk-p"><h3 style="margin-top:0">WhatsApp</h3><ol><li>Öffne WhatsApp. Am Computer verbindest du WhatsApp Web beim ersten Mal mit deinem Handy.</li><li>Wähle deine Gruppe und sende die Nachricht.</li></ol><p class="nk-mu">In einer WhatsApp-Gruppe sehen alle deine Telefonnummer. Die Teilnahme ist freiwillig.</p><div class="nk-row" data-copy><a class="nk-b" data-ch="whats" href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">WhatsApp öffnen ↗</a></div></section>':'')+'</div></div>';
[].forEach.call(app.querySelectorAll(".na-join"),function(a){ a.removeAttribute("class"); });

/* ---- Trainer: direkt senden ---- */
function trainer(){
  var box=el("naTr"), want=/^#nachricht\?trainer/.test(location.hash)||!!code; if(!want){ box.innerHTML=""; return; }
  if(!SERVER){ box.innerHTML='<div class="nk-p hi"><h2>Direkt senden (Trainer)</h2><p>Das direkte Senden ist noch nicht eingerichtet. Die Anleitung dauert etwa zehn Minuten: <a href="https://github.com/EnglischtrainerOnline/itenglish/blob/main/tools/nachrichten/README.md" target="_blank" rel="noopener">Gruppennachrichten einrichten ↗</a></p></div>'; return; }
  if(!info){ box.innerHTML='<form class="nk-p hi" id="naLog"><h2>Direkt senden (Trainer)</h2><label for="naCode">Trainer-Code</label><input type="password" id="naCode" autocomplete="current-password" required><label class="na-w"><input type="checkbox" id="naStay">Auf diesem Gerät merken</label><div class="nk-row"><button class="nk-b key">Anmelden</button></div><p class="na-st" id="naSt" role="status"></p></form>'; if(code) login(code,null); return; }
  var s=info.sl; box.innerHTML='<div class="nk-p hi"><h2>Direkt senden (Trainer)</h2>'+
   '<label class="na-w"><input type="checkbox" id="naDc"'+(info.dc?' checked':' disabled')+'>Discord'+(info.dc?'':' (Webhook fehlt noch)')+'</label>'+
   '<label class="na-w"><input type="checkbox" id="naSl"'+(s<0?'':' checked')+'>Second Life ('+(s<0?'Gruppenbote meldet sich gerade nicht':s===1?'1 Empfänger':s+' Empfänger')+')</label>'+
   '<div class="nk-row" style="margin-top:10px"><button type="button" class="nk-b key" id="naSend">Senden</button><button type="button" class="nk-b" id="naNo" hidden>Abbrechen</button><button type="button" class="nk-b" id="naOut">Abmelden</button></div><p class="na-st" id="naSt" role="status"></p></div>';
}
function call(q){ var a=new AbortController(), t=setTimeout(function(){ a.abort(); },40000); return fetch(SERVER,{method:"POST",body:JSON.stringify(q),signal:a.signal}).then(function(r){ return r.json(); }).finally(function(){ clearTimeout(t); }); }
function login(c,stay){ say("Wird geprüft …"); call({a:"test",c:c}).then(function(r){
    if(r.ok){ code=c; if(stay!==null) save(c,stay); info=r; trainer(); return; }
    if(r.err==="code"){ code=""; save(""); } say(r.err==="code"?"Der Code stimmt nicht.":"Der Server hat einen Fehler gemeldet. Versuch es bitte noch einmal.",true);
  },function(){ say("Keine Verbindung zum Server. Versuch es bitte noch einmal.",true); }); }
var ERR={empty:"Die Nachricht ist leer.",long:"Die Nachricht ist zu lang.",many:"Das waren sehr viele Nachrichten in einer Stunde. Bitte warte etwas.",busy:"Der Server ist beschäftigt. Versuch es gleich noch einmal.",code:"Der Code gilt nicht mehr. Melde dich neu an."};
function ask(y){ var b=el("naSend"); if(!b) return; b.dataset.y=y?"1":""; el("naNo").hidden=!y;
  b.textContent=y?"Ja, an "+[el("naDc").checked&&"Discord",el("naSl").checked&&"Second Life"].filter(Boolean).join(" und ")+" senden":"Senden"; }
function check(){ var t=text(); if(!t) return ERR.empty; if(size(t)>MAX) return ERR.long; if(/\[[^\]\n]+\]/.test(t)) return "Ersetze zuerst alles in eckigen Klammern."; if(!el("naDc").checked&&!el("naSl").checked) return "Wähle Discord, Second Life oder beides."; return ""; }
function send(){
  var t=text(), dc=el("naDc").checked?1:0, sl=el("naSl").checked?1:0, b=el("naSend"); if(busy) return; busy=true; b.disabled=true; ask(false); say("Wird gesendet …");
  if(!sid) sid=(Date.now().toString(36)+Math.random().toString(36).slice(2,10)).slice(0,18);      /* bleibt bei Abbruch gleich: Der Server sendet nicht doppelt */
  call({a:"send",c:code,t:t,dc:dc,sl:sl,id:sid}).then(function(r){
    if(r.err){ if(r.err!=="server") sid=""; return [ERR[r.err]||"Der Server hat einen Fehler gemeldet. Schau in Discord nach, bevor du noch einmal sendest.",true]; }
    sid=""; if(r.again) return ["Diese Nachricht war schon beim Server. Schau in Discord nach, ob sie angekommen ist.",true];
    var S=r.sl?"Second Life: unterwegs, kommt in etwa einer Minute an.":"";
    function end(d){ return [[d==="ok"?"Discord: gesendet.":d?"Discord: "+({gone:"Der Webhook gilt nicht mehr. Leg einen neuen an.",none:"Der Webhook fehlt noch."}[d]||"nicht sicher angekommen. Schau im Kanal nach."):"",S].filter(Boolean).join(" "),!!d&&d!=="ok"]; }
    if(r.dc==="self"&&r.hook) return fetch(r.hook+"?wait=true",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({content:t,username:"IT English Gateway",allowed_mentions:{parse:[]}})}).then(function(x){ return end(x.ok?"ok":"fail"); },function(){ return end("fail"); });
    return end(r.dc);
  },function(){ return ["Keine Antwort vom Server. Du kannst noch einmal auf Senden klicken, die Nachricht geht nicht doppelt hinaus.",true]; })
  .then(function(m){ busy=false; if(el("naSend")) el("naSend").disabled=false; say(m[0],m[1]); });
}
function count(){ var n=size(el("naText").value), c=el("naCount"); c.textContent=n+" von "+MAX+" Zeichen"+(n>MAX?". Das ist zu lang für Second Life, bitte kürzen.":""); c.classList.toggle("na-bad",n>MAX); if(W&&W.aim) W.aim(app,text()); }
function copy(b){ var t=text(); if(!t) return; function done(y){ if(!b) return; b.textContent=y?"Kopiert ✓":"Bitte selbst markieren und kopieren"; clearTimeout(b._t); b._t=setTimeout(function(){ b.textContent="Nachricht kopieren"; },2200); }
  function old(){ var a=el("naText"),r=false; a.focus(); a.select(); try{ r=document.execCommand("copy"); }catch(e){} done(r); }
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ done(true); },old); else old(); }
app.addEventListener("click",function(e){
  var b=e.target.closest("button,a"); if(!b) return;
  if(b.dataset.v){ el("naText").value=V[+b.dataset.v][1]; sid=""; ask(false); say(""); count(); var t=el("naText"),i=t.value.indexOf("["); t.focus(); if(i>-1) t.setSelectionRange(i,t.value.indexOf("]",i)+1); return; }
  if(b.id==="naCopy") copy(b); else if(b.closest("[data-copy]")) copy(el("naCopy"));
  else if(b.id==="naSend"){ var x=check(); if(x){ ask(false); say(x,true); return; } if(b.dataset.y) send(); else { ask(true); say(""); } }
  else if(b.id==="naNo") ask(false);
  else if(b.id==="naOut"){ code=""; info=null; save(""); if(!/\?trainer/.test(location.hash)) location.hash="nachricht?trainer"; else trainer(); }
});
app.addEventListener("change",function(e){ if(e.target.id==="naDc"||e.target.id==="naSl"){ sid=""; ask(false); } });
app.addEventListener("input",function(e){ if(e.target.id==="naText"){ count(); if(!busy) sid=""; ask(false); } });
app.addEventListener("submit",function(e){ e.preventDefault(); var c=el("naCode").value.trim(); if(c) login(c,el("naStay").checked); });
window.addEventListener("hashchange",function(){ if(/^#nachricht(\?|$)/.test(location.hash)&&!busy) trainer(); });
el("naText").value=V[0][1]; count(); trainer();
})();
