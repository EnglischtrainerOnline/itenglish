(function(){
"use strict";
/* Rückmeldungen für Fallprüfung (fallpruefung.js) und Englischtexte (englischtext.js), damit man ohne Hilfe mit IT-Wissen lernen kann.
   Daten in faelle/*.json und englischtexte.json, alle Felder freiwillig:
     fb.ok = was auch richtig ist, fb.no = häufiger Fehler, fb.th = [Seite unter thema/, Titel] (bei Englischtexten steht th am Text)
     fb.w  = [Feld, falscher Wert, Erklärung] für typische Rechenfehler
     rub[].k = [Anzahl, Gruppe, Gruppe, …]: So viele Gruppen sollen vorkommen. Gruppe = Wortanfänge als Regex (a|b), "?" zählt Fragezeichen.
   Der Stichwort-Abgleich ist nur ein Hinweis. Punkte vergibt immer der Mensch. */
var B="(?:^|[^a-zäöüß0-9]|(?=[^a-zäöüß0-9\\s]))", X="#xExam ";
var CSS=X+".fb-n{margin:0 0 14px;padding:0;list-style:none;font-size:16px}"+X+".fb-n li{padding:5px 0 5px 26px;position:relative;overflow-wrap:anywhere}"+X+".fb-n li:before{position:absolute;left:0;top:5px;width:20px;font-weight:700;text-align:center}"
 +X+".fb-n .fb-y:before{content:'✓';color:#1B6E3C}"+X+".fb-n .fb-x:before{content:'!';color:#B3261E}"+X+".fb-n .fb-t:before{content:'→';color:var(--accent)}"
 +X+".fp-c small.fb-h{margin-top:3px}"+X+".fp-c small.fb-h b{color:#1B6E3C}"+X+".fp-c small.fb-w{margin-top:3px;color:#8C1D18}"
 +X+".fb-next{margin:0 0 18px;padding:14px 18px;background:#FFF6CF;border-radius:3px;color:#22241F;font-size:16px}"+X+".fb-next h3{margin:0 0 6px;font:600 17px var(--display);color:#22241F}"+X+".fb-next ul{margin:6px 0 0;padding-left:20px}"+X+".fb-next li{padding:3px 0}"+X+".fb-next a{color:#0B4F5C}"
 +X+".fb-tips{margin:0 0 12px}";
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function style(){ if(document.getElementById("fbCss")) return; var s=document.createElement("style"); s.id="fbCss"; s.textContent=CSS; document.head.appendChild(s); }

/* Stichwörter: {n: gesucht, f: gefundene Wörter} oder null */
function scan(k,text){
  if(!Array.isArray(k)||k.length<2) return null; var s=String(text||""), f=[];
  try{
    for(var i=1;i<k.length;i++){
      if(k[i]==="?"){ var q=(s.match(/\?/g)||[]).length; for(var j=0;j<Math.min(q,k[0]);j++) f.push("?"); continue; }
      var r=new RegExp(B+"("+k[i]+")","i").exec(s); if(!r) continue;
      var end=r.index+r[0].length, w=(r[1]+(/^[a-zäöüß0-9]*/i.exec(s.slice(end))||[""])[0]).replace(/\s+/g," ").trim();
      f.push(w.length>38?w.slice(0,36)+" …":w);
    }
  }catch(e){ return null; }
  return {n:k[0],f:f};
}
function hint(k,text){
  var r=scan(k,text); if(!r) return "";
  if(!r.f.length) return '<small class="fb-h">Nicht erkannt. Steht es mit anderen Worten da? Dann zählt es.</small>';
  var ask=r.f[0]==="?"&&k[1]==="?", w=ask?(r.f.length===1?"1 Frage":r.f.length+" Fragen"):r.f.slice(0,5).map(function(x){ return "„"+esc(x)+"“"; }).join(", ");
  return '<small class="fb-h">'+(r.f.length>=r.n?'<b>✓ Erkannt:</b> ':'Erkannt ('+r.f.length+' von '+r.n+'): ')+w+'</small>';
}
/* Hinweise unter der Musterlösung */
function notes(fb,th){
  fb=fb||{}; th=fb.th||th; var h="";
  if(fb.ok) h+='<li class="fb-y"><b>Auch richtig:</b> '+esc(fb.ok)+'</li>'; if(fb.no) h+='<li class="fb-x"><b>Häufiger Fehler:</b> '+esc(fb.no)+'</li>';
  if(th) h+='<li class="fb-t"><b>Thema nachlesen:</b> '+link(th)+'</li>';
  return h?'<ul class="fb-n">'+h+'</ul>':"";
}
function link(th){ return '<a href="../thema/'+esc(th[0])+'/" target="_blank" rel="noopener" lang="en">'+esc(th[1])+'</a>'; }
/* Warum ist ein Ergebnis falsch? f = Felder, nums = numbers() aus fallpruefung.js, name = Beschriftung eines Feldes */
function why(i,k,v,nums,name){
  v=String(v==null?"":v).trim(); if(!v) return ""; var f=i.f[k], w=i.fb&&i.fb.w||[], x, j;
  function flat(s){ return String(s).toLowerCase().replace(/\s+/g,""); }
  if(f.txt){ for(j=0;j<w.length;j++) if(w[j][0]===k&&flat(w[j][1])===flat(v)) return w[j][2]; 
    for(j=0;j<i.f.length;j++) if(j!==k&&i.f[j].txt&&i.f[j].a.some(function(a){ return flat(a)===flat(v); })) return "Das ist die Antwort zu „"+name(j)+"“.";
    return "Vergleiche deine Eingabe Zeichen für Zeichen mit der Lösung. Meinst du dasselbe, gib dir die Punkte."; }
  x=nums(v); if(!x.length) return "Das konnte das Programm nicht als Zahl lesen. Ist deine Zahl richtig, gib dir die Punkte.";
  function near(a,b,t){ return Math.abs(a-b)<=Math.max(0.006,Math.abs(b)*t); }
  function any(b,t){ return x.some(function(a){ return near(a,b,t); }); }
  for(j=0;j<w.length;j++) if(w[j][0]===k&&any(w[j][1],0.0004)) return w[j][2];
  for(j=0;j<i.f.length;j++) if(j!==k&&!i.f[j].txt&&i.f[j].a.some(function(a){ return any(a,0.0004); })) return "Das ist der Wert für „"+name(j)+"“.";
  var r=f.a[0], u=[].concat(f.u||"").join(" ");
  if(r){ if(any(r,0.02)) return "Fast richtig. Prüfe, ob du zu früh gerundet hast.";
    if(any(-r,0.0004)) return "Der Betrag stimmt, nur das Vorzeichen nicht.";
    if([10,100,1000,1e4,1e5,1e6].some(function(p){ return any(r*p,0.0004)||any(r/p,0.0004); })) return "Die Ziffern stimmen, aber Komma oder Einheit nicht.";
    if(/bit|[KMGT]B/i.test(u)&&(any(r*8,0.0004)||any(r/8,0.0004))) return "Bit und Byte verwechselt: 8 Bit sind 1 Byte.";
    if(/minut|hour|stund|second|sekund/i.test(u)&&[60,3600].some(function(p){ return any(r*p,0.0004)||any(r/p,0.0004); })) return "Einheit prüfen: Sekunden, Minuten oder Stunden?"; }
  return "Vergleiche deine Rechnung Schritt für Schritt mit dem Lösungsweg. Wo weicht sie zum ersten Mal ab?";
}
/* fachliche Prüfung bei Duck.ai: Aufgabe, Musterlösung und Punkteplan sind dabei, deshalb kann die KI vergleichen */
function ask(o){
  var p='Du prüfst Antworten in der IT-Ausbildung (IHK). Bewerte nur den fachlichen Inhalt, nicht Rechtschreibung oder Grammatik. Andere richtige Lösungen zählen genauso wie die Musterlösung. Sei ehrlich und lobe nichts, was falsch ist.\n\nAufgabe: '+o.q+'\n\nMusterlösung:\n'+String(o.sol).slice(0,1400)+'\n\nPunkteplan:\n'+o.rub.map(function(r){ return "- "+r[0]+" ("+r[1]+")"; }).join("\n")+'\n\nMeine Antwort:\n"""\n'+String(o.a).trim().slice(0,2000)+'\n"""\n\nAntworte auf Deutsch in höchstens 120 Wörtern:\n1. Punkte für jede Zeile des Punkteplans, mit kurzem Grund.\n2. Was fehlt oder ist falsch? Erkläre es einfach, ich bin noch in der Ausbildung.\n3. Ein Satz, mit dem meine Antwort besser wird'+(o.en?' (auf Englisch, Niveau A2–B1).':'.');
  return '<a class="px-btn" target="_blank" rel="noopener noreferrer" href="https://duck.ai/?q='+esc(encodeURIComponent(p))+'">Inhalt bei Duck.ai prüfen ↗</a>';
}
/* schwache Themen nach dem Ergebnis: l = [{th, p, m}] */
function next(l){
  var by={}, o=[]; l.forEach(function(x){ if(!x.th||x.p>=x.m*0.6) return; var k=x.th[0]; if(!by[k]){ by[k]={th:x.th,d:0,q:[]}; o.push(by[k]); } by[k].d+=x.m-x.p; by[k].q.push(x.id); });
  if(!o.length) return ""; o.sort(function(a,b){ return b.d-a.d; });
  return '<div class="fb-next"><h3>Das bringt dir jetzt am meisten</h3><p style="margin:0">Hier hast du Punkte verloren. Lies das Thema nach, mach die fünf Übungsfragen dort und versuch die Aufgabe noch einmal.</p><ul>'+o.slice(0,5).map(function(x){ return '<li>'+link(x.th)+' <small>(Aufgabe '+x.q.map(esc).join(", ")+')</small></li>'; }).join("")+'</ul></div>';
}
window.GWFeed={style:style,scan:scan,hint:hint,notes:notes,why:why,ask:ask,next:next};
})();
