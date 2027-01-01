/* Mikrolernen (früher „Heute“, Adresse bleibt #heute, Container #htApp): drei Schritte für 15 Minuten: Wiederholen, ein Thema, Sprechen (28.12.2026).
   Der Plan hängt nur von Datum, Niveau, Lernfeld und den Würfeln ab, er bleibt also den ganzen Tag gleich. Niveau: eigene Wahl, sonst Ergebnis des Einstufungstests (tsRes1), sonst A2.
   Themen: dialogthemen/index.json (alle Themenpool-Themen). Aufnahmen: hoeren.json. Fälliges: merke.js.
   Speicher: htSet1 {lv, lf, d:{Tag, t, s} = heute gewürfelt}, htDay1 {Tag: Bitmaske der erledigten Schritte 1|2|4}. */
(function(){
"use strict";
var K=window.GWKit, esc=K.esc, root, TH=null, HO=null, S=K.get("htSet1",{}), DAY=K.get("htDay1",{});
var LV={A1:"A1",A2:"A2",B1:"B1",B2:"B2 und höher"};
/* geschriebene Dialoge im Dialogtrainer je Niveau */
var DLG={A1:[["locked-account","The Locked Account"]],A2:[["locked-account","The Locked Account"],["no-network","No Network Before the Presentation"],["new-laptops","Ten New Laptops"]],B1:[["strange-email","The Strange E-Mail"],["shop-down","The Online Shop Is Down"],["hot-server-room","The Hot Server Room"]],B2:[["big-app","The App That Does Everything"],["delayed-migration","The Delayed Migration"],["lost-laptop","The Lost Laptop"]]};
function today(){ return window.GWDue.today(); }
function test(){ var r=K.get("tsRes1",null), l=r&&r.lvl||""; return !r?"":l===""?"A1":/^(B2|C)/.test(l)?"B2":l; }
function lv(){ return LV[S.lv]?S.lv:test()||"A2"; }
function lf(){ var o=TH.l.some(function(x){ return x[0]===S.lf; }); return o?S.lf:"LF1"; }
function rnd(){ if(!S.d||S.d.day!==today()) S.d={day:today(),t:0,s:0}; return S.d; }
function slug(s){ s=s.replace(/&/g," and ").replace(/C#/g,"c sharp").replace(/C\+\+/g,"c plus plus").replace(/ß/g,"ss").normalize("NFKD").replace(/[^\x00-\x7f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); return s.length>70?s.slice(0,71).replace(/-[^-]*$/,""):s; }
function topic(){ var x=TH.l.filter(function(y){ return y[0]===lf(); })[0], c=x[3].filter(function(t){ return t[0]==="core"; }); if(!c.length) c=x[3]; var t=c[(today()+rnd().t)%c.length]; return {lf:x[0],k:t[0]+"-"+t[1],t:t[2]}; }
function speak(){
  var L=lv(), n=today()+rnd().s, t=topic(), base=L==="A1"?"A2":L, h=HO.filter(function(x){ return x.lv.indexOf(base)>-1; }), d=DLG[L];
  var o=[
   function(){ var x=h[n%h.length]; return {b:"Hören und nacherzählen",d:"Hör die Aufnahme und fass sie danach laut in drei Sätzen zusammen.",u:"#hoertrainer?"+x.id,l:x.t}; },
   function(){ var x=d[n%d.length]; return {b:"Ein Gespräch führen",d:"Lies deine Antworten laut, bevor du sie anklickst.",u:"#dialoge?"+x[0],l:x[1]}; },
   function(){ return {b:"Über das Thema von heute sprechen",d:"Eine Kollegin fragt dich nach diesem Thema. Antworte laut.",u:"#dialoge?"+t.lf+"-"+t.k,l:t.t}; }];
  if(L==="A1") o.push(function(){ return {b:"Fachbegriffe nachsprechen",d:"Hör zehn Begriffe und sprich sie laut nach.",u:"#vocabviz",l:"Nachsprechen"}; });
  else o.push(function(){ return {b:"Etwas lösen und erklären",d:"Finde einen Fehler im Praxislabor. Erklär danach laut auf Englisch, was du getan hast.",u:"#praxislabor?"+(n%2?"tickets":"terminal"),l:n%2?"Ticket-Desk":"Kommandozeile"}; });
  return o[n%o.length]();
}
function mask(){ return DAY[today()]|0; }
function week(){ var d=today(), o=[], i, dt; for(i=6;i>=0;i--){ dt=new Date(Date.now()-i*864e5); o.push('<span class="ht-d'+(DAY[d-i]?" on":"")+(i?"":" now")+'" title="'+dt.toLocaleDateString("de-DE")+'">'+["So","Mo","Di","Mi","Do","Fr","Sa"][dt.getDay()]+'</span>'); } return o.join(""); }
function sel(id,l,o,v){ return '<label>'+l+'<select data-s="'+id+'">'+o.map(function(x){ return x[2]?'<optgroup label="'+esc(x[2])+'">'+x[3].map(function(y){ return '<option value="'+esc(y[0])+'"'+(y[0]===v?" selected":"")+'>'+esc(y[1])+'</option>'; }).join("")+'</optgroup>':'<option value="'+esc(x[0])+'"'+(x[0]===v?" selected":"")+'>'+esc(x[1])+'</option>'; }).join("")+'</select></label>'; }
function step(n,bit,time,title,html){ var on=mask()&bit; return '<section class="nk-p ht-s'+(on?" on":"")+'"><div class="nk-row b"><h2><i>'+n+'</i>'+title+'</h2><span class="nk-t">'+time+' Minuten</span></div>'+html+'<label class="nk-ck"><input type="checkbox" data-bit="'+bit+'"'+(on?" checked":"")+'><span>Erledigt</span></label></section>'; }
function paint(){
  var due=window.GWDue.all(), sum=due.reduce(function(n,x){ return n+x.due; },0), t=topic(), s=speak(), m=mask(), te=test(), gr={}, ge=[];
  TH.l.forEach(function(x){ var g=x[2]||"Weitere"; if(!gr[g]){ gr[g]=[]; ge.push(["","",g,gr[g]]); } gr[g].push([x[0],x[0]+" · "+x[1]]); });
  due.sort(function(a,b){ return b.due-a.due; });
  var h='<div class="nk"><div class="nk-p"><div class="nk-g ht-set">'+sel("lv","Mein Niveau",Object.keys(LV).map(function(k){ return [k,LV[k]+(te===k?" (dein Testergebnis)":"")]; }),lv())+sel("lf","Mein Lernfeld",ge,lf())+'</div><div class="nk-row b"><div class="ht-w" role="img" aria-label="Lerntage in den letzten sieben Tagen">'+week()+'</div>'+(te?"":'<a class="nk-b" href="#einstufung">Niveau testen</a>')+'</div></div>';
  h+=step(1,1,5,"Wiederholen",sum?'<p>Heute '+(sum===1?"ist ein Eintrag":"sind <b>"+sum.toLocaleString("de-DE")+"</b> Einträge")+' fällig. Eine Runde reicht für heute.</p><div class="nk-row">'+due.slice(0,3).map(function(x,i){ return '<a class="nk-b'+(i?"":" key")+'" href="'+esc(x.u.replace(/^gateway\//,"").replace(/^lernziele/,"../lernziele"))+'">'+esc(x.n)+': '+x.due.toLocaleString("de-DE")+" "+(x.due===1?x.one:x.many)+'</a>'; }).join("")+'</div>':'<p>Heute ist nichts fällig. Lern stattdessen zehn neue Begriffe aus '+esc(lf())+'. Sie kommen in drei Tagen zur Wiederholung zurück.</p><div class="nk-row"><a class="nk-b key" href="#lexicon?lf='+esc(cat(lf()))+'">Vokabelquiz öffnen</a></div>');
  h+=step(2,2,5,"Ein Thema",'<p>Lies die Begriffe und beantworte die fünf Fragen auf der Themenseite.</p><p class="ht-t" lang="en">'+esc(t.t)+'</p><div class="nk-row"><a class="nk-b key" href="../thema/'+t.lf.toLowerCase()+"/"+slug(t.t)+'/">Thema öffnen</a><button type="button" class="nk-b" data-r="t">Anderes Thema</button></div>');
  h+=step(3,4,5,"Sprechen",'<p><b>'+s.b+'.</b> '+s.d+'</p><p class="ht-t" lang="en">'+esc(s.l)+'</p><div class="nk-row"><a class="nk-b key" href="'+esc(s.u)+'">Übung öffnen</a><button type="button" class="nk-b" data-r="s">Andere Übung</button></div>');
  if(m===7) h+='<div class="nk-p hi" role="status"><h2>Geschafft für heute!</h2><p>Komm morgen wieder. Kurz und oft lernen wirkt besser als einmal lange.</p></div>';
  h+='<div class="nk-p"><h2>Mehr Zeit?</h2><div class="nk-row"><a class="nk-b" href="#selbstlernen">Aufgaben für 15 bis 30 Minuten</a><a class="nk-b" href="#pruefung">Prüfungstrainer</a><a class="nk-b" href="#pool">Themenpool</a></div></div><h2>Auf einem anderen Gerät weiterlernen</h2><div data-gwp="ht"></div></div>';
  root.innerHTML=h;
}
/* Vokabeltrainer: BM- und ZQ-Module stehen dort in je einer Gruppe, ITSM und Basismodule haben keine eigene */
function cat(x){ return /^LF\d/.test(x)?x:/^BM/.test(x)?"BM":/^ZQ/.test(x)?"ZQ":"all"; }
K.start("heute",function(){
  root=document.getElementById("htApp"); if(!root) return; root.innerHTML="<p>Dein Plan wird geladen …</p>";
  var s=document.createElement("style"); s.textContent="#htApp .ht-set{margin:0 0 14px}#htApp .ht-w{display:flex;gap:6px}#htApp .ht-d{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line);border-radius:50%;font:500 13.5px var(--body);color:var(--muted)}#htApp .ht-d.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}#htApp .ht-d.now{outline:2px solid var(--line);outline-offset:2px}#htApp .ht-s h2{display:flex;align-items:center;gap:12px;margin:0}#htApp .ht-s h2 i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface2);font:600 17px var(--body);font-style:normal}#htApp .ht-s.on h2 i{background:var(--ok);color:#06281A}#htApp .ht-s>p{margin-top:10px}#htApp .ht-t{font:600 18px/1.35 var(--display,var(--body))}#htApp .ht-s .nk-ck{margin-top:10px}"; document.head.appendChild(s);
  root.addEventListener("change",function(e){ var k=e.target.getAttribute("data-s"), b=+e.target.getAttribute("data-bit"); if(k){ S[k]=e.target.value; K.put("htSet1",S); paint(); } else if(b){ var d=today(); DAY[d]=e.target.checked?(DAY[d]|0)|b:(DAY[d]|0)&~b; if(!DAY[d]) delete DAY[d]; K.put("htDay1",DAY); if(e.target.checked&&window.GWAkt){ var ad=window.GWAkt.day(); window.GWAkt.add("ht-"+ad+"-"+b,10,"Mikrolernen: Schritt erledigt"); if((DAY[d]|0)===7) window.GWAkt.add("ht-"+ad+"-alle",20,"Mikrolernen: alle drei Schritte geschafft"); }   /* Aktivitäts-Punkte (geloest.js): 10 je Schritt, 20 für den ganzen Tag, je Tag einmal */ paint(); var n=root.querySelector('[data-bit="'+b+'"]'); if(n) n.focus({preventScroll:true}); } });
  root.addEventListener("click",function(e){ var b=e.target.closest("[data-r]"); if(!b) return; var r=b.getAttribute("data-r"); rnd()[r]++; K.put("htSet1",S); paint(); root.querySelector('[data-r="'+r+'"]').focus({preventScroll:true}); });
  Promise.all([K.json("dialogthemen/index.json"),K.json("hoeren.json")]).then(function(r){ TH=r[0]; HO=r[1].list; paint(); }).catch(function(){ root.innerHTML="<p>Der Plan konnte nicht geladen werden. Bitte lade die Seite neu.</p>"; });
},function(){ if(TH) paint(); });
window.GWHeute={slug:slug};
})();
