/* Mikrolernen (früher „Heute“, Adresse bleibt #heute, Container #htApp): drei Schritte für 15 Minuten: Wiederholen, ein Thema, Sprechen (28.12.2026).
   Niveaus A1 bis C2 (02.01.2027): TIP = Aufgabe beim Thema, SAY/TELL = Satzanfänge zum Thema und zum Nacherzählen, DLG = Dialoge, LAB = Auftrag im Praxislabor, alles je Niveau; Aufnahmen nach lv in hoeren.json.
   Der Plan hängt nur von Datum, Niveau, Lernfeld und den Würfeln ab, er bleibt also den ganzen Tag gleich. Niveau: eigene Wahl, sonst Ergebnis des Einstufungstests (tsRes1), sonst A2.
   Themen: dialogthemen/index.json (alle Themenpool-Themen). Aufnahmen: hoeren.json. Fälliges: merke.js.
   Speicher: htSet1 {lv, lf, d:{Tag, t, s} = heute gewürfelt}, htDay1 {Tag: Bitmaske der erledigten Schritte 1|2|4}. */
(function(){
"use strict";
var K=window.GWKit, esc=K.esc, root, TH=null, HO=null, NV=[], S=K.get("htSet1",{}), DAY=K.get("htDay1",{});
var LV={A1:"A1",A2:"A2",B1:"B1",B2:"B2",C1:"C1",C2:"C2"};
/* geschriebene Dialoge im Dialogtrainer je Niveau */
var DLG={A1:[["new-mouse","A New Mouse, Please"]],A2:[["locked-account","The Locked Account"],["no-network","No Network Before the Presentation"],["new-laptops","Ten New Laptops"]],B1:[["strange-email","The Strange E-Mail"],["shop-down","The Online Shop Is Down"],["hot-server-room","The Hot Server Room"]],B2:[["big-app","The App That Does Everything"],["delayed-migration","The Delayed Migration"],["lost-laptop","The Lost Laptop"]],C1:[["budget-cut","The Backup Budget"],["after-the-breach","After the Breach"]],C2:[["after-the-breach","After the Breach"],["budget-cut","The Backup Budget"]]};
var TIP={A1:"Lies die Begriffe laut. Beantworte dann zwei Fragen auf der Themenseite. Du darfst ein Wörterbuch benutzen.",
 A2:"Lies die Begriffe und beantworte die fünf Fragen auf der Themenseite. Schreib dir drei neue Wörter auf.",
 B1:"Beantworte die fünf Fragen auf der Themenseite. Erklär danach zwei Begriffe auf Englisch mit eigenen Worten.",
 B2:"Beantworte die fünf Fragen auf der Themenseite. Begründe bei zwei Fragen auf Englisch, warum die anderen Antworten nicht passen.",
 C1:"Beantworte die fünf Fragen zügig. Nenne danach auf Englisch eine Schwierigkeit bei diesem Thema und wäge zwei Lösungen ab.",
 C2:"Beantworte die fünf Fragen zügig. Such dir eine Antwort aus, die zu einfach ist, und formuliere sie auf Englisch so, dass auch Fachleute zustimmen."};
/* Gibt es zum Lernfeld eigene Fragen auf A1 und C1–C2 (gateway/niveau/, tools/build_niveau.py), führt ein zweiter Knopf direkt dorthin */
var TIP2={A1:"Öffne das Thema und lies die Begriffe laut. Beantworte danach die fünf einfachen Fragen.",C1:"Überflieg die Begriffe und beantworte die fünf Fragen für Fortgeschrittene. Nenne danach auf Englisch eine Schwierigkeit bei diesem Thema und wäge zwei Lösungen ab.",
 C2:"Überflieg die Begriffe und beantworte die fünf Fragen für Fortgeschrittene. Begründe danach eine deiner Antworten auf Englisch so, dass auch Fachleute zustimmen."};
function own(t){ return TIP2[lv()]&&NV.indexOf(t.lf)>-1; }
var TALK={A1:"Sag drei einfache Sätze zum Thema von heute.",A2:"Eine Kollegin fragt dich nach diesem Thema. Antworte laut in kurzen Sätzen.",B1:"Eine Kollegin fragt dich nach diesem Thema. Erklär laut, worum es geht und warum es wichtig ist.",B2:"Eine Kollegin fragt dich nach diesem Thema. Nenne Vorteile, Nachteile und deine Meinung.",
 C1:"Vertritt zwei Minuten lang einen Standpunkt zu diesem Thema. Geh dabei auf ein starkes Gegenargument ein.",C2:"Erklär das Thema zweimal: zuerst der Geschäftsführung, dann einer Person ohne Vorwissen. Wechsle bewusst den Ton."};
var SAY={A1:["This topic is about …","I know the word …","I think it is important."],A2:["This topic is about …","People use it when …","For example, …"],B1:["The main idea is that …","It is important because …","One problem can be that …"],B2:["The main advantage is that …, whereas …","It depends on whether …","If I had to choose, I would …"],
 C1:["There is a strong case for …, provided that …","Critics would argue that …, and they have a point.","On balance, I'm inclined to …"],C2:["What tends to get overlooked is …","That holds true only insofar as …","To put it in plain terms, …"]};
var HEAR={A1:"Hör die Aufnahme. Sag danach laut: Wer spricht? Was ist das Thema?",A2:"Hör die Aufnahme und fass sie danach laut in zwei oder drei kurzen Sätzen zusammen.",B1:"Hör die Aufnahme und fass sie danach laut in drei Sätzen zusammen.",B2:"Hör die Aufnahme, fass sie laut zusammen und sag, was du an dieser Stelle tun würdest.",
 C1:"Hör die Aufnahme und fass sie laut zusammen. Sag auch, was nur angedeutet wird.",C2:"Hör die Aufnahme und gib sie laut wieder. Beschreib auch Ton, Ironie und Absicht."};
var TELL={A1:["This is …","The problem is …","Now everything is okay."],A2:["Someone is calling because …","First …, then …","In the end, …"],B1:["The conversation is about …","She explained that …","They agreed to …"],B2:["The main issue seems to be …","He pointed out that …","In that situation, I would have …"],
 C1:["Reading between the lines, …","She conceded that …, but maintained that …","What was left unsaid is that …"],C2:["Beneath the courteous tone, …","He stopped short of saying that …","The irony is not lost on …"]};
var LAB={A2:"Sag danach laut in zwei Sätzen, was das Problem war.",B1:"Erklär danach laut auf Englisch, was du getan hast.",B2:"Erklär danach laut auf Englisch, was die Ursache war und wie man sie in Zukunft vermeidet.",C1:"Berichte danach laut wie in einer Nachbesprechung: Ursache, Lösung, verworfene Alternativen.",C2:"Erklär die Lösung danach zweimal laut: knapp für das Technikteam, diplomatisch für einen verärgerten Kunden."};
function today(){ return window.GWDue.today(); }
function test(){ var r=K.get("tsRes1",null), l=r&&r.lvl||""; return !r?"":l===""?"A1":LV[l]?l:""; }
function lv(){ return LV[S.lv]?S.lv:test()||"A2"; }
function lf(){ var o=TH.l.some(function(x){ return x[0]===S.lf; }); return o?S.lf:"LF1"; }
function rnd(){ if(!S.d||S.d.day!==today()) S.d={day:today(),t:0,s:0}; return S.d; }
function slug(s){ s=s.replace(/&/g," and ").replace(/C#/g,"c sharp").replace(/C\+\+/g,"c plus plus").replace(/ß/g,"ss").normalize("NFKD").replace(/[^\x00-\x7f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); return s.length>70?s.slice(0,71).replace(/-[^-]*$/,""):s; }
function topic(){ var x=TH.l.filter(function(y){ return y[0]===lf(); })[0], c=x[3].filter(function(t){ return t[0]==="core"; }); if(!c.length) c=x[3]; var t=c[(today()+rnd().t)%c.length]; return {lf:x[0],k:t[0]+"-"+t[1],t:t[2]}; }
function speak(){
  var L=lv(), n=today()+rnd().s, m=Math.floor(n/4), t=topic(), h=HO.filter(function(x){ return x.lv.indexOf(L)>-1; }), d=DLG[L];   /* n wählt die Art der Übung (vier), m die Aufgabe darin */
  var o=[
   function(){ var x=h[m%h.length]; return {b:"Hören und nacherzählen",d:HEAR[L],u:"#hoertrainer?"+x.id,l:x.t,p:TELL[L]}; },
   function(){ var x=d[m%d.length]; return {b:"Ein Gespräch führen",d:"Lies deine Antworten laut, bevor du sie anklickst.",u:"#dialoge?"+x[0],l:x[1]}; },
   function(){ /* die Themen-Dialoge sind A2–B1: A1, C1 und C2 üben deshalb mit Duck.ai auf ihrem Niveau */
    return {b:"Über das Thema von heute sprechen",d:TALK[L],u:/^(A1|C)/.test(L)?K.duck("Wir üben Englisch für den IT-Beruf auf dem Niveau "+L+". Thema: \""+t.t+"\". Meine Aufgabe: "+TALK[L]+" Sprich Englisch mit mir, genau auf dem Niveau "+L+(L==="A1"?", mit sehr kurzen Sätzen und einer deutschen Übersetzung in Klammern":", und fordere mich mit anspruchsvollen Nachfragen heraus")+". Stell immer nur eine Frage und warte auf meine Antwort. Korrigiere mich nach jeder Antwort kurz auf Deutsch. Beginne jetzt."):"#dialoge?"+t.lf+"-"+t.k,l:t.t,p:SAY[L]}; }];
  if(L==="A1") o.push(function(){ return {b:"Fachbegriffe nachsprechen",d:"Hör zehn Begriffe und sprich sie laut nach.",u:"#vocabviz",l:"Nachsprechen"}; });
  else o.push(function(){ return {b:"Etwas lösen und erklären",d:"Finde einen Fehler im Praxislabor. "+LAB[L],u:"#praxislabor?"+(m%2?"tickets":"terminal"),l:m%2?"Ticket-Desk":"Kommandozeile"}; });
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
  h+=step(2,2,5,"Ein Thema",'<p>'+(own(t)?TIP2:TIP)[lv()]+'</p><p class="ht-t" lang="en">'+esc(t.t)+'</p><div class="nk-row"><a class="nk-b key" href="../thema/'+t.lf.toLowerCase()+"/"+slug(t.t)+'/">Thema öffnen</a>'+(own(t)?'<a class="nk-b key" href="../quiz/#t-'+t.lf.toLowerCase()+"-"+t.k.replace(/^(.)[a-z]*-/,"$1")+(lv()==="A1"?"a":"c")+'-5">'+(lv()==="A1"?"Fragen auf A1":"Fragen auf C1–C2")+'</a>':"")+'<button type="button" class="nk-b" data-r="t">Anderes Thema</button></div>');
  h+=step(3,4,5,"Sprechen",'<p><b>'+s.b+'.</b> '+s.d+'</p><p class="ht-t" lang="en">'+esc(s.l)+'</p>'+(s.p?'<p class="nk-mu">Diese Satzanfänge helfen dir:</p><ul class="nk-v" lang="en">'+s.p.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join("")+'</ul>':"")+'<div class="nk-row"><a class="nk-b key" href="'+esc(s.u)+'"'+(s.u.charAt(0)==="#"?"":' target="_blank" rel="noopener"')+'>'+(s.u.charAt(0)==="#"?"Übung öffnen":"Mit Duck.ai sprechen")+'</a><button type="button" class="nk-b" data-r="s">Andere Übung</button></div>');
  if(m===7) h+='<div class="nk-p hi" role="status"><h2>Geschafft für heute!</h2><p>Komm morgen wieder. Kurz und oft lernen wirkt besser als einmal lange.</p></div>';
  h+='<div class="nk-p"><h2>Mehr Zeit?</h2><div class="nk-row"><a class="nk-b" href="#selbstlernen">Aufgaben für 15 bis 30 Minuten</a><a class="nk-b" href="#pruefung">Prüfungstrainer</a><a class="nk-b" href="#pool">Themenpool</a></div></div><h2>Auf einem anderen Gerät weiterlernen</h2><div data-gwp="ht"></div></div>';
  root.innerHTML=h;
}
/* Vokabeltrainer: BM- und ZQ-Module stehen dort in je einer Gruppe, ITSM und Basismodule haben keine eigene */
function cat(x){ return /^LF\d/.test(x)?x:/^BM/.test(x)?"BM":/^ZQ/.test(x)?"ZQ":"all"; }
K.start("heute",function(){
  root=document.getElementById("htApp"); if(!root) return; root.innerHTML="<p>Dein Plan wird geladen …</p>";
  var s=document.createElement("style"); s.textContent="#htApp .ht-set{margin:0 0 14px}#htApp .ht-w{display:flex;gap:6px}#htApp .ht-d{display:grid;place-items:center;width:38px;height:38px;border:1px solid var(--line);border-radius:50%;font:500 13.5px var(--body);color:var(--muted)}#htApp .ht-d.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}#htApp .ht-d.now{outline:2px solid var(--line);outline-offset:2px}#htApp .ht-s h2{display:flex;align-items:center;gap:12px;margin:0}#htApp .ht-s h2 i{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface2);font:600 17px var(--body);font-style:normal}#htApp .ht-s.on h2 i{background:var(--ok);color:#06281A}#htApp .ht-s>p{margin-top:10px}#htApp .ht-t{font:600 18px/1.35 var(--display,var(--body))}#htApp .ht-s .nk-ck{margin-top:10px}#htApp .ht-s .nk-v{margin:0 0 14px}"; document.head.appendChild(s);
  root.addEventListener("change",function(e){ var k=e.target.getAttribute("data-s"), b=+e.target.getAttribute("data-bit"); if(k){ S[k]=e.target.value; K.put("htSet1",S); paint(); } else if(b){ var d=today(); DAY[d]=e.target.checked?(DAY[d]|0)|b:(DAY[d]|0)&~b; if(!DAY[d]) delete DAY[d]; K.put("htDay1",DAY); if(e.target.checked&&window.GWAkt){ var ad=window.GWAkt.day(); window.GWAkt.add("ht-"+ad+"-"+b,10,"Mikrolernen: Schritt erledigt"); if((DAY[d]|0)===7) window.GWAkt.add("ht-"+ad+"-alle",20,"Mikrolernen: alle drei Schritte geschafft"); }   /* Aktivitäts-Punkte (geloest.js): 10 je Schritt, 20 für den ganzen Tag, je Tag einmal */ paint(); var n=root.querySelector('[data-bit="'+b+'"]'); if(n) n.focus({preventScroll:true}); } });
  root.addEventListener("click",function(e){ var b=e.target.closest("[data-r]"); if(!b) return; var r=b.getAttribute("data-r"); rnd()[r]++; K.put("htSet1",S); paint(); root.querySelector('[data-r="'+r+'"]').focus({preventScroll:true}); });
  Promise.all([K.json("dialogthemen/index.json"),K.json("hoeren.json"),K.json("niveau/index.json").catch(function(){ return {lfs:[]}; })]).then(function(r){ TH=r[0]; HO=r[1].list; NV=r[2].lfs; paint(); }).catch(function(){ root.innerHTML="<p>Der Plan konnte nicht geladen werden. Bitte lade die Seite neu.</p>"; });
},function(){ if(TH) paint(); });
window.GWHeute={slug:slug};
})();
