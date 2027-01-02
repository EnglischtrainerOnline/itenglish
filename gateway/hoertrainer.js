/* Hörtrainer (#hoertrainer, Container #hoApp): kurze Aufnahmen aus dem IT-Alltag mit Notizzettel und Verständnisfragen (28.12.2026).
   Texte: hoeren.json. Eintrag: id, k (call | voicemail | standup), lf, lv, t Titel, d Situation (Deutsch), sp {Kürzel:[Name, Rolle, m|f]}, l Zeilen [Kürzel, Text],
   n drei Notizfelder [Frage, [erlaubte Antworten]], q Fragen [Frage, richtig, falsch, falsch, falsch], x Redemittel [Englisch, Deutsch]. Neue Aufnahmen hinten anfügen.
   Die Stimmen kommen vom Browser (speechSynthesis); ohne Stimme lässt sich der Text lesen. Der Text erscheint sonst erst nach dem Auswerten.
   Speicher: hoProg1 {b:{id: bestes Ergebnis in %}}, hoSet1 {r Tempo}, due-ho Wiederholung (merke.js, ab 80 % gilt eine Aufnahme als geschafft). */
(function(){
"use strict";
var K=window.GWKit, root, D=null, cur=null, st=null, F={k:"",lv:""}, P=K.get("hoProg1",{v:1,b:{}}), S=K.get("hoSet1",{r:1}), esc=K.esc;
if(!P.b) P.b={}; if(!S.r) S.r=1;
var KIND={call:"Support-Gespräch",voicemail:"Sprachnachricht",standup:"Stand-up"};
var SS=window.speechSynthesis, TTS=!!SS&&typeof window.SpeechSynthesisUtterance==="function";
var FEM=/female|samantha|victoria|karen|moira|tessa|zira|aria|jenny|michelle|susan|hazel|sonia|libby|natasha|emma|ava|allison|google us english|kate|serena|fiona/i, MAL=/\bmale|daniel|alex|fred|tom\b|david|mark|guy|ryan|george|james|william|eric|roger|steffan|christopher|andrew|brian|arthur|aaron|google uk english male/i;
var PLAY={on:false,i:0,tok:0};
function voices(x){
  var v=[]; try{ v=SS.getVoices().filter(function(a){ return /^en/i.test(a.lang); }); }catch(e){}
  var us=v.filter(function(a){ return /^en[-_](US|GB|AU|IE|CA)/i.test(a.lang); }); if(us.length) v=us;
  v.sort(function(a,b){ return (/natural|google|premium|enhanced/i.test(b.name)?1:0)-(/natural|google|premium|enhanced/i.test(a.name)?1:0); });
  var used=[], out={};
  Object.keys(x.sp).forEach(function(k,i){ var g=x.sp[k][2], rx=g==="f"?FEM:MAL, no=g==="f"?MAL:FEM;
    var a=v.filter(function(y){ return used.indexOf(y)<0&&rx.test(y.name)&&!(g==="m"&&/female/i.test(y.name)); })[0], fit=!!a;
    if(!a) a=v.filter(function(y){ return used.indexOf(y)<0&&!no.test(y.name); })[0]||v[i%Math.max(1,v.length)];
    if(a) used.push(a); out[k]={v:a||null,p:fit?1:(g==="f"?1.25:.75)+i*.06}; });
  return out;
}
function stop(){ PLAY.on=false; PLAY.tok++; if(TTS) try{ SS.cancel(); }catch(e){} bar(); }
function play(from,one){
  if(!TTS){ st.txt=true; paint(); return; }
  stop(); PLAY.on=true; PLAY.i=from||0; var tok=++PLAY.tok, V=voices(cur), heard=false; if(!from&&!one) st.n++;
  (function next(){
    if(tok!==PLAY.tok) return; var l=cur.l[PLAY.i];
    if(!l){ PLAY.on=false; PLAY.i=0; bar(); return; }
    bar(); var u=new SpeechSynthesisUtterance(l[1]), v=V[l[0]]; u.lang="en-US"; if(v.v){ u.voice=v.v; u.lang=v.v.lang; } u.pitch=v.p; u.rate=.95*S.r;
    var t=setTimeout(function(){ if(tok===PLAY.tok&&!heard){ stop(); st.err=true; paint(); } },6000);
    u.onstart=function(){ heard=true; clearTimeout(t); }; u.onend=function(){ clearTimeout(t); if(tok!==PLAY.tok) return; if(one){ PLAY.on=false; PLAY.i=0; bar(); return; } PLAY.i++; setTimeout(next,cur.sp[l[0]]&&cur.k!=="voicemail"?380:260); };
    u.onerror=function(e){ clearTimeout(t); if(tok!==PLAY.tok||/interrupted|cancel/.test(e.error||"")) return; stop(); st.err=true; paint(); };
    try{ SS.speak(u); }catch(e){ clearTimeout(t); stop(); }
  })();
}
function bar(){
  var b=root&&root.querySelector("#hoBar"); if(!b||!cur) return; var pc=PLAY.on||PLAY.i?Math.round(PLAY.i/cur.l.length*100):0;
  b.querySelector(".nk-bar i").style.width=pc+"%"; var p=b.querySelector('[data-a="play"]'); p.textContent=PLAY.on?"Anhalten":PLAY.i?"Weiter anhören":st.n?"Noch einmal anhören":"Anhören";
  var w=b.querySelector("#hoWho"); if(w) w.textContent=PLAY.on?"Es spricht: "+cur.sp[cur.l[PLAY.i][0]][0]+" ("+cur.sp[cur.l[PLAY.i][0]][1]+")":st.n?st.n+(st.n===1?"-mal gehört":"-mal gehört"):"Hör zuerst einmal ganz zu. Lies danach die Aufgaben und hör noch einmal.";
  root.querySelectorAll("[data-line]").forEach(function(e){ e.classList.toggle("ho-now",PLAY.on&&+e.getAttribute("data-line")===PLAY.i); });
}
function norm(x){ return String(x).toLowerCase().replace(/uhr|o'clock|o’clock|euros?|€|degrees|grad/g,"").replace(/[\s.\-\/]+/g,"").replace(/^the/,"").trim(); }
function okNote(i){ var v=norm(st.note[i]||""); return !!v&&cur.n[i][1].some(function(a){ return norm(a)===v; }); }
function list(){
  stop(); cur=null; var due=window.GWDue?window.GWDue.list("ho",by):[], L=D.list.filter(function(x){ return (!F.k||x.k===F.k)&&(!F.lv||x.lv.indexOf(F.lv)>-1); });
  var chip=function(g,v,t){ return '<button type="button" class="nk-b" data-a="f" data-g="'+g+'" data-v="'+v+'" aria-pressed="'+(F[g]===v)+'">'+t+'</button>'; };
  root.innerHTML='<div class="nk">'+(due.length?window.GWDue.box("ho",by,"nk-b key"):"")+(TTS?"":'<p class="nk-p">Dieser Browser hat keine Vorlesestimme. Du kannst die Texte lesen und die Fragen trotzdem beantworten. Mit Chrome, Edge oder Safari hörst du sie.</p>')
  +'<div class="nk-row" style="margin:0 0 10px" role="group" aria-label="Art der Aufnahme">'+chip("k","","Alle")+Object.keys(KIND).map(function(k){ return chip("k",k,{call:"Support-Gespräche",voicemail:"Sprachnachrichten",standup:"Stand-ups"}[k]); }).join("")+'</div>'
  +'<div class="nk-row" style="margin:0 0 16px" role="group" aria-label="Niveau">'+chip("lv","","Jedes Niveau")+["A1","A2","B1","B2","C1","C2"].map(function(l){ return chip("lv",l,l); }).join("")+'</div>'
  +'<div class="nk-g">'+(L.map(function(x){ var b=P.b[x.id]; return '<button type="button" class="nk-c" data-a="open" data-id="'+x.id+'"><span><span class="nk-t">'+KIND[x.k]+'</span> <span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+esc(x.lf)+'</span></span><b lang="en">'+esc(x.t)+'</b><small>'+esc(x.d)+'</small>'+(b!=null?'<span class="nk-ok">Bestes Ergebnis: '+b+' %</span>':'')+'</button>'; }).join("")||'<p>Für diese Auswahl gibt es noch keine Aufnahme.</p>')+'</div><div data-gwp="ho"></div></div>';
}
function by(id){ return D&&D.list.filter(function(x){ return x.id===id; })[0]; }
function open(id){ cur=by(id); if(!cur){ list(); return; } stop(); PLAY.i=0; st={n:0,note:["","",""],a:{},done:false,txt:!TTS,err:false,o:cur.q.map(function(q){ return K.shuffle([1,2,3,4]); })}; paint(); K.top(root); }
function paint(){
  var x=cur, h='<div class="nk"><div class="nk-row b" style="margin:0 0 12px"><button type="button" class="nk-b" data-a="list">Alle Aufnahmen</button><span><span class="nk-t">'+KIND[x.k]+'</span> <span class="nk-t">'+x.lv+'</span> <span class="nk-t">'+esc(x.lf)+'</span></span></div>'
  +'<div class="nk-p hi" id="hoBar"><h2 lang="en">'+esc(x.t)+'</h2><p>'+esc(x.d)+'</p><div class="nk-bar" style="margin:0 0 12px"><i style="width:0"></i></div><div class="nk-row"><button type="button" class="nk-b key" data-a="play">Anhören</button><button type="button" class="nk-b" data-a="restart">Von vorn</button><span class="nk-row" role="group" aria-label="Tempo">'+[[.75,"Langsam"],[1,"Normal"],[1.15,"Schnell"]].map(function(r){ return '<button type="button" class="nk-b" data-a="rate" data-v="'+r[0]+'" aria-pressed="'+(S.r===r[0])+'">'+r[1]+'</button>'; }).join("")+'</span></div><p class="nk-mu" id="hoWho" style="margin:10px 0 0" role="status"></p>'
  +(st.err?'<p class="nk-fb no">Die Vorlesestimme antwortet nicht. Prüfe den Ton oder versuche einen anderen Browser. <button type="button" class="nk-b" data-a="text">Text zeigen</button></p>':'')+'</div>';
  if(st.done) h+=result();
  h+='<div class="nk-p"><h2>Notizzettel</h2><p class="nk-mu">Schreib auf, was du hörst. Zahlen gehen als Ziffern oder Wörter.</p><div class="nk-g" style="margin:0">'+x.n.map(function(n,i){ var ok=okNote(i); return '<label><span lang="en">'+esc(n[0])+'</span><input type="text" data-note="'+i+'" value="'+esc(st.note[i])+'" autocomplete="off" autocapitalize="off" spellcheck="false" lang="en"'+(st.done?" disabled":"")+'>'+(st.done?'<small class="'+(ok?"nk-ok":"")+'">'+(ok?"Richtig":"Richtig ist: <b>"+esc(n[1][0])+"</b>")+'</small>':"")+'</label>'; }).join("")+'</div></div>';
  h+='<div class="nk-p"><h2>Hast du alles verstanden?</h2>'+x.q.map(function(q,i){ return '<fieldset class="nk-q"><legend lang="en">'+(i+1)+". "+esc(q[0])+'</legend><div class="nk-os" lang="en">'+st.o[i].map(function(k,j){ var on=st.a[i]===k, c=st.done?(k===1?" ok":on?" no":""):""; return '<button type="button" class="nk-o'+c+'" data-a="ans" data-q="'+i+'" data-k="'+k+'" aria-pressed="'+on+'"'+(st.done?" disabled":"")+'><i>'+K.L[j]+'</i>'+esc(q[k])+'</button>'; }).join("")+'</div></fieldset>'; }).join("")
  +(st.done?'':'<div class="nk-row"><button type="button" class="nk-b key" data-a="done">Auswerten</button><span class="nk-mu" id="hoMsg" role="status"></span></div>')+'</div>';
  if(st.done||st.txt) h+='<div class="nk-p"><h2>Text zum Mitlesen</h2>'+(TTS?'<p class="nk-mu">Tippe auf eine Zeile, um nur sie noch einmal zu hören.</p>':"")+'<div class="ho-tx" lang="en">'+x.l.map(function(l,i){ return '<button type="button" data-a="line" data-line="'+i+'"><b>'+esc(x.sp[l[0]][0])+':</b> '+esc(l[1])+'</button>'; }).join("")+'</div></div>';
  if(st.done) h+='<div class="nk-p"><h2>Nützliche Sätze</h2><ul class="nk-v">'+x.x.map(function(p){ return '<li><b lang="en">'+esc(p[0])+'</b> = '+esc(p[1])+'</li>'; }).join("")+'</ul><h3>Jetzt du</h3><p>Fass die Aufnahme in drei englischen Sätzen laut zusammen: Wer spricht? Was ist das Problem oder Thema? Was passiert als Nächstes?</p><div class="nk-row"><a class="nk-b" href="'+esc(K.duck("Wir üben Englisch für den IT-Beruf (Niveau "+x.lv+"). Situation: \""+x.t+"\" ("+KIND[x.k]+"). "+x.d+" Spiel eine Person aus dieser Situation und sprich Englisch mit mir. Stell immer nur eine kurze Frage und warte auf meine Antwort. Korrigiere mich nach jeder Antwort kurz auf Deutsch. Beginne jetzt."))+'" target="_blank" rel="noopener">Situation mit Duck.ai spielen</a><button type="button" class="nk-b key" data-a="next">Nächste Aufnahme</button></div></div>';
  root.innerHTML=h+'</div>'; bar();
}
function result(){ var r=score(); return '<div class="nk-p hi" id="hoRes" tabindex="-1"><h2>'+r.ok+" von "+r.n+" richtig ("+r.pc+' %)</h2><p>'+(r.pc>=80?"Sehr gut, du hast fast alles verstanden.":r.pc>=50?"Das Wichtigste hast du verstanden. Lies den Text mit und hör noch einmal.":"Diese Aufnahme war noch schwer. Hör sie langsam noch einmal und lies dabei mit.")+(window.GWDue?" Sie kommt später zur Wiederholung zurück.":"")+'</p><button type="button" class="nk-b" data-a="again">Noch einmal versuchen</button></div>'; }
function score(){ var ok=0, n=cur.n.length+cur.q.length; cur.n.forEach(function(_,i){ if(okNote(i)) ok++; }); cur.q.forEach(function(_,i){ if(st.a[i]===1) ok++; }); return {ok:ok,n:n,pc:Math.round(ok/n*100)}; }
function finish(force){
  var miss=cur.q.filter(function(_,i){ return st.a[i]==null; }).length, m=root.querySelector("#hoMsg");
  if(miss&&!force&&!st.warn){ st.warn=1; m.textContent=(miss===1?"Eine Frage ist":miss+" Fragen sind")+" noch offen. Tippe noch einmal, um trotzdem auszuwerten."; return; }
  stop(); PLAY.i=0; st.done=true; var r=score(); P.b[cur.id]=Math.max(P.b[cur.id]||0,r.pc); K.put("hoProg1",P); if(window.GWDue) window.GWDue.hit("ho",cur.id,r.pc>=80);
  paint(); var e=root.querySelector("#hoRes"); e.scrollIntoView({block:"center"}); e.focus({preventScroll:true});
}
function click(e){
  var b=e.target.closest("[data-a],[data-act]"); if(!b||!root.contains(b)) return; var a=b.getAttribute("data-a");
  if(b.getAttribute("data-act")==="due"){ due(); return; }
  if(a==="f"){ F[b.dataset.g]=b.dataset.v; list(); } else if(a==="open") open(b.dataset.id); else if(a==="list"){ list(); K.top(root); }
  else if(a==="play"){ if(PLAY.on){ var i=PLAY.i; stop(); PLAY.i=i; bar(); } else play(PLAY.i); }
  else if(a==="restart"){ PLAY.i=0; play(0); } else if(a==="rate"){ S.r=+b.dataset.v; K.put("hoSet1",S); b.parentNode.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); }); if(PLAY.on) play(PLAY.i); }
  else if(a==="ans"){ var q=+b.dataset.q; st.a[q]=+b.dataset.k; b.parentNode.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); }); }
  else if(a==="done") finish(); else if(a==="again") open(cur.id); else if(a==="line") play(+b.dataset.line,true); else if(a==="text"){ st.txt=true; paint(); }
  else if(a==="next"){ var L=D.list, n=L.indexOf(cur), o=L.filter(function(x){ return P.b[x.id]==null&&x!==cur; })[0]||L[(n+1)%L.length]; open(o.id); }
}
function due(){ var l=window.GWDue.list("ho",by); if(l.length) open(l[0]); }
function route(){ var q=location.hash.split("?")[1]||""; if(window.GWDue&&window.GWDue.asked("hoertrainer")){ due(); return true; } if(by(q)){ open(q); return true; } }
K.start("hoertrainer",function(){
  root=document.getElementById("hoApp"); if(!root) return; root.innerHTML="<p>Die Aufnahmen werden geladen …</p>";
  var s=document.createElement("style"); s.textContent="#hoApp .ho-tx button{display:block;width:100%;padding:8px 10px;border:0;border-left:3px solid transparent;background:none;color:var(--text);font:400 16.5px/1.5 var(--body);text-align:left;cursor:pointer}#hoApp .ho-tx button:hover{background:var(--surface2)}#hoApp .ho-tx .ho-now{border-color:var(--accent);background:var(--surface2)}"; document.head.appendChild(s);
  if(TTS) try{ SS.getVoices(); }catch(e){}
  K.json("hoeren.json").then(function(d){ D=d; root.addEventListener("click",click); root.addEventListener("input",function(e){ var i=e.target.getAttribute("data-note"); if(i!=null) st.note[+i]=e.target.value; }); if(!route()) list(); }).catch(function(){ root.innerHTML="<p>Die Aufnahmen konnten nicht geladen werden. Bitte lade die Seite neu.</p>"; });
},function(){ if(D&&!route()) list(); });
window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!=="hoertrainer"&&PLAY.on) stop(); });
window.addEventListener("pagehide",function(){ if(PLAY.on) stop(); });
})();
