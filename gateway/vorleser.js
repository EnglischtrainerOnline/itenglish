/* Vorleser (#page-vorleser, Container #vlApp): liest englische (und deutsche) Texte laut vor, zum Hörtraining.
   Quellen: fertige Texte zu allen Lernfeld-Themen (vorlesen/*.json, gebaut von tools/build_vorleser.py; Direktlink #vorleser?LF3-core-5), eingefügter Text, Datei, Link (textsource.js, auch für den Lesetrainer). Nichts wird vor dem Klick gesendet.
   Stimme: speechSynthesis des Browsers, Satz für Satz (lange Sätze in Stücken, sonst bricht Chrome nach etwa 15 s ab).
   Pause = abbrechen und den Satz später neu beginnen, weil pause() auf Android nicht funktioniert.
   Sprache: jeder Satz ist Englisch oder Deutsch (langOf, clear), oder der Nutzer legt eine Sprache fest (set.l). Je Sprache eine eigene Stimme (set.v, set.vd), nach Varianten gruppiert (VAR).
   Einstellungen in vlSet1, die letzten Texte mit Lesestelle in vlTexts1 (nur im Browser). */
(function(){
"use strict";
var root=document.getElementById("vlApp"); if(!root) return;
var SS=window.speechSynthesis,TTS=!!SS&&typeof window.SpeechSynthesisUtterance==="function";
var MAX=200000,KEEP=8,KS="vlSet1",KT="vlTexts1";
var X=window.GWText,tidy=X.tidy,paras=X.paras,sents=X.sents,words=X.words,langOf=X.langOf,clear=X.clear,titleOf=X.titleOf;   /* textsource.js */
function $(s){ return root.querySelector(s); }
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function svg(d,f){ return '<svg viewBox="0 0 24 24" fill="'+(f?"currentColor":"none")+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; }
var I={play:svg("M7 4.5v15l12-7.5z",1),pause:svg("M7 5h3v14H7zM14 5h3v14h-3z",1),prev:svg("M18 5l-9 7 9 7zM5 5v14"),next:svg("M6 5l9 7-9 7zM19 5v14"),again:svg("M4 12a8 8 0 108-8c-2.6 0-4.8 1.2-6.3 3M5 3v4.5h4.5"),full:svg("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"),x:svg("M6 6l12 12M18 6L6 18")};

/* ---------- Beispiele ---------- */
var DEMO=[
["A2 · A call to the help desk","A2","Lena works at the IT help desk of a small company. It is Monday morning, and the phone is ringing.\n\nThe caller is Mr. Braun from the sales team. He cannot print his documents. The printer is on, but nothing happens.\n\nLena asks a few simple questions. Is there paper in the printer? Is the network cable connected? Mr. Braun looks behind the printer. The cable is on the floor!\n\nHe plugs it in again and waits for one minute. Then the printer starts to work. Mr. Braun is happy and says thank you.\n\nLena writes a short note in the ticket system. Then she closes the ticket and gets a cup of coffee."],
["B1 · Why backups matter","B1","Every company depends on its data. Customer records, invoices and project files are stored on servers, and people need them every day. But what happens if a hard drive fails or if malware encrypts the files?\n\nA good backup strategy answers this question. Many administrators follow the 3-2-1 rule. They keep three copies of their data on two different types of storage, and one of the copies is kept in another place. If there is a fire in the office, the data is still safe.\n\nHowever, making backups is only half of the job. A backup is only useful if it can be restored. That is why professionals test their backups regularly. They restore a few files, check them carefully and write down how long it took.\n\nIt may sound boring, but on a bad day, a tested backup can save a whole company."],
["B2 · Trust nobody, check everything","B2","For many years, company networks were protected like castles. A strong firewall kept attackers outside, and everyone inside the walls was trusted. This model worked reasonably well as long as people used company computers in company buildings.\n\nToday, the situation is different. Employees work from home, applications run in the cloud, and data is accessed from laptops, tablets and phones. As a result, there is no longer a clear border between inside and outside.\n\nThis is where the zero trust approach comes in. Its basic idea is simple: no user and no device is trusted automatically, no matter where the request comes from. Every access has to be verified, and users only receive the permissions they actually need for their work.\n\nIntroducing zero trust is not a matter of buying a single product. It requires careful planning, strong authentication and, above all, a good overview of all systems. Although this takes time, it limits the damage considerably if an attacker manages to steal a password."],
["Deutsch · Warum Updates wichtig sind","","Fast jedes Programm bekommt regelmäßig Updates. Viele Menschen klicken die Meldung einfach weg, weil sie gerade keine Zeit haben. Das kann gefährlich sein.\n\nEin Update bringt nicht nur neue Funktionen. Oft schließt es eine Sicherheitslücke, die Angreifer schon kennen. Wer zu lange wartet, macht es ihnen leicht.\n\nIn Unternehmen kümmert sich meistens die IT-Abteilung darum. Sie testet ein Update zuerst auf wenigen Rechnern und verteilt es danach an alle. So fällt ein Fehler auf, bevor er die ganze Firma betrifft."]
];

/* ---------- Einstellungen und gespeicherte Texte ---------- */
var set={m:"lesen",r:1,w:1,f:22,l:"auto",v:"",vd:"",lf:"LF1",k:"e"};
try{ var q=JSON.parse(localStorage.getItem(KS)||"{}"); if(/^(lesen|hoeren|sprechen)$/.test(q.m)) set.m=q.m; if(q.r>=.5&&q.r<=1.5) set.r=+q.r; if(q.w>=1&&q.w<=3) set.w=Math.round(q.w); if(q.f>=16&&q.f<=44) set.f=+q.f; if(/^(en|de)$/.test(q.l)) set.l=q.l; if(typeof q.v==="string") set.v=q.v; if(typeof q.vd==="string") set.vd=q.vd; if(typeof q.lf==="string") set.lf=q.lf; if(/^[edw]$/.test(q.k)) set.k=q.k; }catch(e){}
function save(){ try{ localStorage.setItem(KS,JSON.stringify(set)); }catch(e){} }
var texts=[]; try{ texts=(JSON.parse(localStorage.getItem(KT)||"[]")||[]).filter(function(t){ return t&&typeof t.x==="string"&&t.x; }); }catch(e){ texts=[]; }
function store(){ for(;;){ try{ localStorage.setItem(KT,JSON.stringify(texts)); return; }catch(e){ if(texts.length<2) return; texts.pop(); } } }

/* Für die Stimme: gleiche Länge wie der sichtbare Text, damit die Wortmarkierung stimmt */
function voiceText(s){ return s.replace(/(?:https?:\/\/|www\.)[^\s)\]]+/g,function(u){ var e=/[.,;:!?]$/.test(u)?u.slice(-1):""; return ("link"+e+Array(u.length).join(" ")).slice(0,u.length); }).replace(/[•·●▪*_#|<>=~^]/g," "); }
function chunks(s){ var out=[],i=0,L=210; while(s.length-i>L){ var c=s.slice(i,i+L),k=Math.max(c.lastIndexOf(", "),c.lastIndexOf("; "),c.lastIndexOf(": "),c.lastIndexOf(" – ")); if(k<70) k=c.lastIndexOf(" "); if(k<20) k=L-1; out.push([i,s.slice(i,i+k+1)]); i+=k+1; } if(s.slice(i).trim()) out.push([i,s.slice(i)]); return out; }

/* ---------- Oberfläche ---------- */
var st=document.createElement("style"); st.textContent=
"#vlApp{margin-top:22px;scroll-margin-top:84px}#vlApp [hidden]{display:none!important}.vl-c{border:1px solid var(--line);border-radius:18px;background:var(--surface);padding:20px}.vl-c h2{font:600 21px/1.25 var(--display);margin:0 0 4px}.vl-c p{margin:0}"+
".vl-mut{color:var(--muted);font-size:14.5px}"+
".vl-b{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--text);font:600 15px/1.2 var(--body);cursor:pointer;touch-action:manipulation}.vl-b:hover{border-color:var(--accent)}.vl-b svg{width:20px;height:20px;flex:none}.vl-b:disabled{opacity:.45;cursor:default}.vl-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}.vl-go:hover{filter:brightness(1.1)}"+
".vl-tabs{display:flex;gap:4px;margin:16px 0 14px;border-bottom:1px solid var(--line)}.vl-tabs button{flex:0 1 auto;min-height:46px;padding:8px 16px;border:0;border-bottom:3px solid transparent;margin-bottom:-1px;background:none;color:var(--muted);font:600 16px/1.2 var(--body);cursor:pointer}.vl-tabs button[aria-selected=true]{color:var(--text);border-bottom-color:var(--accent)}"+
".vl-in{width:100%;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:400 17px/1.55 var(--body);padding:12px 14px}textarea.vl-in{min-height:220px;resize:vertical;display:block}.vl-in::placeholder{color:var(--muted);opacity:.85}"+
".vl-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.vl-lk{display:grid;grid-template-columns:1fr auto;gap:10px}.vl-pane .vl-mut{margin-top:10px}.vl-pane>.vl-row{margin-top:12px}"+
".vl-drop{border:2px dashed var(--line);border-radius:14px;padding:34px 16px;text-align:center;background:var(--bg)}.vl-drop.over{border-color:var(--accent)}"+
".vl-msg{margin-top:12px!important;font-weight:600}.vl-msg.err{color:#FF9A8F}.vl-msg:empty{display:none}"+
".vl-sub{margin-top:22px}.vl-sub h3{font:600 16px/1.3 var(--display);margin:0 0 8px}.vl-list{display:grid;gap:8px;margin:0;padding:0;list-style:none}.vl-list li{display:flex;gap:8px}.vl-list li>button:first-child{flex:1;min-width:0;justify-content:space-between;text-align:left;font-weight:500}.vl-list b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.vl-list small{color:var(--muted);white-space:nowrap;font-size:13.5px}"+
".vl-hd{display:flex;flex-wrap:wrap;gap:10px 16px;justify-content:space-between;align-items:flex-start;margin-bottom:14px}.vl-hd>div:first-child{flex:1 1 260px;min-width:0}.vl-hd h2{overflow-wrap:anywhere}"+
".vl-seg{display:flex;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}.vl-seg button{flex:1;min-height:44px;padding:6px 16px;border:0;background:none;color:var(--muted);font:600 15px/1.2 var(--body);white-space:nowrap;cursor:pointer}.vl-seg button+button{border-left:1px solid var(--line)}.vl-seg button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink)}.vl-seg button:focus-visible{outline-offset:-3px}"+
".vl-tx{position:relative;height:min(52vh,520px);overflow:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:14px;background:var(--bg);padding:22px clamp(16px,4vw,40px);font-weight:400;line-height:1.65}.vl-tx:focus-visible{outline-offset:-2px}.vl-tx p{margin:0 auto .85em;max-width:34em;overflow-wrap:anywhere}.vl-s{cursor:pointer;border-radius:5px;padding:.08em 0;-webkit-box-decoration-break:clone;box-decoration-break:clone}.vl-s:hover{text-decoration:underline;text-decoration-color:var(--accent);text-decoration-thickness:2px;text-underline-offset:.22em}.vl-s.on{background:color-mix(in srgb,var(--accent) 26%,transparent);box-shadow:0 0 0 .14em color-mix(in srgb,var(--accent) 26%,transparent)}"+
"::highlight(vl-word){background-color:var(--accent);color:var(--accent-ink)}"+
".vl-tx.hid .vl-s:not(.show){color:transparent;text-shadow:0 0 .55em color-mix(in srgb,var(--text) 55%,transparent);user-select:none;-webkit-user-select:none}.vl-tx.hid .vl-s.on:not(.show){text-shadow:0 0 .55em var(--accent)}"+
".vl-ctl{padding:12px 0 2px}.vl-pg{width:100%;accent-color:var(--accent);height:28px;margin:0;cursor:pointer}.vl-inf{display:flex;justify-content:space-between;gap:12px;color:var(--muted);font:500 13.5px/1.3 var(--mono);min-height:18px;margin-bottom:8px}.vl-inf .you{color:var(--accent);font-weight:600}"+
".vl-tr{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center}.vl-tr .vl-go{min-height:56px;min-width:148px;font-size:17px;border-radius:999px}.vl-tr .vl-i{width:50px;height:50px;padding:0;border-radius:50%}"+
".vl-op{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px 16px;margin-top:16px;padding-top:16px;border-top:1px solid var(--line)}.vl-f{display:block;font:600 14px/1.3 var(--body);color:var(--muted);min-width:0}.vl-f>span{display:block;margin-bottom:6px}.vl-f output{color:var(--text)}.vl-f select{width:100%;min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:500 15px/1.2 var(--body);padding:8px 10px}.vl-f input[type=range]{width:100%;height:44px;margin:0;accent-color:var(--accent)}.vl-vo{grid-column:span 2}.vl-st{display:flex;gap:8px}.vl-st .vl-b{flex:1}"+
".vl-note{margin-top:14px!important}"+
".vl-pick{display:grid;grid-template-columns:2fr 1fr 1.4fr;gap:12px 16px}.vl-pick input{width:100%;min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:500 15px/1.2 var(--body);padding:8px 12px}.vl-tps{display:grid;gap:8px;margin:14px 0 0;padding:0;list-style:none;max-height:min(56vh,560px);overflow:auto}.vl-tps button{width:100%;display:flex;gap:12px;align-items:center;min-height:50px;padding:9px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface2);color:var(--text);text-align:left;font:500 15px/1.35 var(--body);cursor:pointer}.vl-tps button:hover{border-color:var(--accent)}.vl-tps button:focus-visible{outline-offset:-3px}.vl-tps svg{width:18px;height:18px;flex:none;color:var(--accent)}.vl-tps span{flex:1;min-width:0}.vl-tps b{display:block;font-weight:600}.vl-tps i{display:block;font-style:normal;color:var(--muted);font-size:13.5px;margin-top:2px}.vl-tps small{color:var(--muted);white-space:nowrap;font-size:13.5px}.vl-nx{display:flex;justify-content:center;margin-top:12px}.vl-nx .vl-b{max-width:100%}.vl-nx b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"+
"#vlApp.full{position:fixed;inset:0;z-index:7000;margin:0;background:var(--bg);display:flex}#vlApp.full .vl-rd{flex:1;display:flex;flex-direction:column;min-height:0;min-width:0;border:0;border-radius:0;padding:14px clamp(14px,3vw,36px)}#vlApp.full .vl-tx{flex:1;height:auto;min-height:0}#vlApp.full .vl-op,#vlApp.full .vl-note,#vlApp.full .vl-ed{display:none}#vlApp.full .vl-hd{margin-bottom:10px;flex-wrap:nowrap}#vlApp.full .vl-hd>div:first-child{flex:1 1 0}#vlApp.full .vl-hd h2{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#vlApp.full .vl-seg{align-self:center;width:min(460px,100%);margin-bottom:10px;flex:none}"+
".vl-seg{margin-bottom:12px;max-width:460px}"+
"@media(max-width:600px){.vl-c{padding:16px 14px}.vl-tabs button{flex:1 1 auto;padding:8px 4px;font-size:15px}.vl-pick{grid-template-columns:1fr}.vl-lk{grid-template-columns:1fr}.vl-seg{max-width:none}.vl-seg button{padding:6px 4px}.vl-vo{grid-column:auto}.vl-op{grid-template-columns:1fr}.vl-tx{height:34vh;min-height:210px;padding:16px 14px}#vlApp{scroll-margin-top:152px}.vl-hd .vl-row{gap:6px;flex-wrap:nowrap}.vl-hd .vl-b{padding:8px 10px;font-size:14px;gap:6px}.vl-hd .vl-b svg{width:17px;height:17px}.vl-tr{gap:8px}.vl-tr .vl-go{min-width:118px}.vl-tr .vl-i{width:46px;height:46px}.vl-list small{display:none}}";
document.head.appendChild(st);

root.innerHTML=
'<div class="vl-c vl-src"><h2>Welchen Text möchtest du hören?</h2><p class="vl-mut">Englisch oder Deutsch, auch gemischt. Der Vorleser erkennt die Sprache.</p>'+
'<div class="vl-tabs" role="tablist" aria-label="Quelle des Texts">'+[["topic","Lernfelder"],["paste","Einfügen"],["file","Hochladen"],["link","Link"]].map(function(t,i){ return '<button type="button" role="tab" id="vlT-'+t[0]+'" aria-controls="vlP-'+t[0]+'" data-tab="'+t[0]+'" aria-selected="'+!i+'" tabindex="'+(i?-1:0)+'">'+t[1]+'</button>'; }).join("")+'</div>'+
'<div class="vl-pane" role="tabpanel" id="vlP-topic" aria-labelledby="vlT-topic"><div class="vl-pick"><label class="vl-f"><span>Lernfeld</span><select id="vlLf"></select></label><label class="vl-f"><span>Was möchtest du hören?</span><select id="vlKind"><option value="e">Erklärung</option><option value="d">Dialog</option><option value="w">Fachbegriffe</option></select></label><label class="vl-f"><span>Thema suchen (alle Lernfelder)</span><input type="search" id="vlFind" autocomplete="off" placeholder="zum Beispiel firewall"></label></div><p class="vl-mut" id="vlTpn" role="status"></p><ul class="vl-tps" id="vlTps"></ul></div>'+
'<div class="vl-pane" role="tabpanel" id="vlP-paste" aria-labelledby="vlT-paste" hidden><textarea class="vl-in" id="vlText" aria-label="Text zum Vorlesen" placeholder="Kopiere einen Text und füge ihn hier ein …" spellcheck="false"></textarea><div class="vl-row"><button type="button" class="vl-b vl-go" data-a="use">'+I.play+'Text vorlesen</button><button type="button" class="vl-b" data-a="clear">Feld leeren</button></div></div>'+
'<div class="vl-pane" role="tabpanel" id="vlP-file" aria-labelledby="vlT-file" hidden><div class="vl-drop"><button type="button" class="vl-b vl-go" data-a="pick">Datei wählen</button><p class="vl-mut">oder hierher ziehen: PDF, Word (.docx) oder Textdatei (.txt, .md)</p></div><input type="file" id="vlFile" accept=".pdf,.docx,.txt,.md" aria-label="Datei wählen" hidden><p class="vl-mut">Die Datei wird nur in deinem Browser gelesen und nicht hochgeladen.</p></div>'+
'<form class="vl-pane" role="tabpanel" id="vlP-link" aria-labelledby="vlT-link" hidden novalidate><div class="vl-lk"><input class="vl-in" id="vlUrl" type="url" inputmode="url" autocomplete="off" aria-label="Link zum Text" placeholder="https://…"><button type="submit" class="vl-b vl-go">Text holen</button></div><p class="vl-mut">Für öffentliche Webseiten, Wikipedia-Artikel, freigegebene Google Docs und PDF-Links. Webseiten holt der Dienst Jina Reader. Er bekommt dafür den Link, also bitte keine privaten Links verwenden.</p></form>'+
'<p class="vl-msg" id="vlMsg" role="status"></p>'+
'<div class="vl-sub" id="vlLast"></div>'+
'<div class="vl-sub"><h3>Beispieltexte</h3><ul class="vl-list">'+DEMO.map(function(d,i){ return '<li><button type="button" class="vl-b" data-demo="'+i+'"><b lang="'+(d[1]?"en":"de")+'">'+esc(d[0])+'</b><small>ca. '+Math.max(1,Math.round(words(d[2])/150))+' Min.</small></button></li>'; }).join("")+'</ul></div></div>'+
'<div class="vl-c vl-rd" hidden><div class="vl-hd"><div><h2 id="vlTitle" tabindex="-1"></h2><p class="vl-mut" id="vlMeta"></p></div><div class="vl-row"><button type="button" class="vl-b vl-ed" data-a="edit">Bearbeiten</button><button type="button" class="vl-b vl-ed" data-a="new">Anderer Text</button><button type="button" class="vl-b" data-a="full" id="vlFull"></button></div></div>'+
'<div class="vl-seg" role="group" aria-label="Übungsart"><button type="button" data-m="hoeren">Nur hören</button><button type="button" data-m="lesen">Mitlesen</button><button type="button" data-m="sprechen">Nachsprechen</button></div>'+
'<div class="vl-tx" id="vlTx" tabindex="0" role="region" aria-label="Text"></div>'+
'<div class="vl-ctl"><input type="range" class="vl-pg" id="vlPg" min="0" value="0" step="1" aria-label="Stelle im Text"><div class="vl-inf"><span id="vlPos"></span><span id="vlLeft"></span></div>'+
'<div class="vl-tr"><button type="button" class="vl-b vl-i" data-a="prev" aria-label="Voriger Satz" title="Voriger Satz (Pfeil links)">'+I.prev+'</button><button type="button" class="vl-b vl-i" data-a="again" aria-label="Satz noch einmal hören" title="Satz noch einmal hören (R)">'+I.again+'</button><button type="button" class="vl-b vl-go" data-a="toggle" id="vlPlay"></button><button type="button" class="vl-b vl-i" data-a="next" aria-label="Nächster Satz" title="Nächster Satz (Pfeil rechts)">'+I.next+'</button><button type="button" class="vl-b" data-a="show" id="vlShow">Satz zeigen</button></div><div class="vl-nx" id="vlNx" hidden></div></div>'+
'<div class="vl-op"><label class="vl-f"><span>Sprache</span><select id="vlLang"><option value="auto">Automatisch erkennen</option><option value="en">Alles auf Englisch</option><option value="de">Alles auf Deutsch</option></select></label><label class="vl-f vl-vo"><span>Englische Stimme</span><select id="vlVen" data-v="en"></select></label><label class="vl-f vl-vo"><span>Deutsche Stimme</span><select id="vlVde" data-v="de"></select></label><label class="vl-f"><span>Tempo: <output id="vlRo"></output></span><input type="range" id="vlRate" min="0.5" max="1.5" step="0.05"></label><label class="vl-f"><span>Jeden Satz</span><select id="vlRep"><option value="1">1-mal vorlesen</option><option value="2">2-mal vorlesen</option><option value="3">3-mal vorlesen</option></select></label><div class="vl-f" role="group" aria-label="Schriftgröße"><span>Schriftgröße</span><div class="vl-st"><button type="button" class="vl-b" data-a="fless" aria-label="Schrift kleiner">A−</button><button type="button" class="vl-b" data-a="fmore" aria-label="Schrift größer">A+</button></div></div></div>'+
'<p class="vl-mut vl-note" id="vlNote"></p></div>';
var src=$(".vl-src"),rd=$(".vl-rd"),ta=$("#vlText"),fi=$("#vlFile"),url=$("#vlUrl"),msg=$("#vlMsg"),tx=$("#vlTx"),pg=$("#vlPg"),drop=$(".vl-drop"),pos=$("#vlPos"),left=$("#vlLeft");
function say(t,err){ msg.textContent=t||""; msg.classList.toggle("err",!!err); }

/* ---------- Quellen ---------- */
var doc=null,S=[],busy=0,editing=null;
function tab(n,foc){ [].forEach.call(root.querySelectorAll("[data-tab]"),function(b){ var on=b.dataset.tab===n; b.setAttribute("aria-selected",on); b.tabIndex=on?0:-1; $("#vlP-"+b.dataset.tab).hidden=!on; if(on&&foc) b.focus(); }); busy++; say(""); }
/* id: gespeicherter Text wird fortgesetzt statt neu angelegt */
function open(x,title,at,old,k){
  x=tidy(x).trim(); if(!/[\wÀ-ž]/.test(x)){ say("Hier ist noch kein Text zum Vorlesen.",true); return false; }
  var cut=x.length>MAX; if(cut) x=x.slice(0,MAX).replace(/\s+\S*$/,"");
  stop(); texts=texts.filter(function(t){ return t!==old&&t.x!==x; }); doc={x:x,t:title||titleOf(x),i:at||0}; if(k=k||(old&&old.x===x&&old.k)) doc.k=k; texts.unshift(doc); texts=texts.slice(0,KEEP); store();
  doc.l=doc.k?"en":langOf(x); Object.defineProperty(doc,"l",{enumerable:false}); editing=null; build(); say("");
  src.hidden=true; rd.hidden=false; $("#vlTitle").textContent=doc.t; $("#vlTitle").lang=doc.l; var n=words(x);
  $("#vlMeta").textContent=(doc.k?doc.k.split("|")[0]+" · "+KIND[doc.k.split("|")[2]]+" · ":"")+n.toLocaleString("de-DE")+(n===1?" Wort":" Wörter")+(cut?" · Der Text war sehr lang. Er wurde nach etwa 200.000 Zeichen gekürzt.":""); fillVoices(); draw(); nextB(); try{ $("#vlTitle").focus({preventScroll:true}); }catch(e){} root.scrollIntoView({block:"start"}); return true; }
function build(){ S=[]; var h=""; paras(doc.x).forEach(function(p){ var pl=doc.k?"en":clear(p,doc.l); h+="<p>"; sents(p,pl).forEach(function(s){ var l=doc.k?"en":clear(s,pl); h+='<span class="vl-s" lang="'+l+'" data-i="'+S.length+'">'+esc(s)+"</span>"; S.push({s:s,w:words(s),l:l}); }); h+="</p>"; }); tx.innerHTML=h; tx.lang=doc.l; tx.scrollTop=0; var nodes=tx.querySelectorAll(".vl-s"); S.forEach(function(o,i){ o.e=nodes[i]; }); if(doc.i>=S.length) doc.i=0; pg.max=Math.max(0,S.length-1); }
function back(){ stop(); full(false); rd.hidden=true; src.hidden=false; last(); say(""); root.scrollIntoView({block:"start"}); }
function last(){ $("#vlLast").innerHTML=texts.length?'<h3>Zuletzt gehört</h3><ul class="vl-list">'+texts.map(function(t,i){ return '<li><button type="button" class="vl-b" data-last="'+i+'"><b>'+esc(t.t)+'</b><small>'+(t.i?"weiter ab Satz "+(t.i+1):"von Anfang an")+'</small></button><button type="button" class="vl-b" data-del="'+i+'" aria-label="Aus der Liste löschen: '+esc(t.t)+'" title="Aus der Liste löschen">'+I.x+'</button></li>'; }).join("")+'</ul>':""; $("#vlLast").hidden=!texts.length; }

/* ---------- Texte zu den Lernfeldern ---------- */
var KIND={e:"Erklärung",d:"Dialog",w:"Fachbegriffe"},LI=null,LD={},KI={e:0,d:1,w:2},lfS=$("#vlLf"),find=$("#vlFind"),tps=$("#vlTps"),tpn=$("#vlTpn");
function json(n){ return fetch("vorlesen/"+n+".json").then(function(r){ if(!r.ok) throw 0; return r.json(); }); }
function mins(w){ return "ca. "+Math.max(1,Math.round(w/150))+" Min."; }
function norm(s){ return s.toLowerCase().replace(/[^a-z0-9äöüß+#]+/g," ").trim(); }
function area(lf){ return LI.filter(function(b){ return b[0]===lf; })[0]; }
function shelf(){ if(LI) return Promise.resolve(); tpn.textContent="Die Themen werden geladen …"; return json("index").then(function(d){ LI=d.l; if(!area(set.lf)) set.lf="LF1"; var g="",h=""; LI.forEach(function(b){ if(b[2]!==g){ h+=(g?"</optgroup>":"")+'<optgroup label="'+esc(b[2])+'">'; g=b[2]; } h+='<option value="'+b[0]+'">'+b[0]+" · "+esc(b[1])+"</option>"; }); lfS.innerHTML=h+"</optgroup>"; lfS.value=set.lf; $("#vlKind").value=set.k; rows(); nextB(); },function(){ LI=null; tpn.innerHTML='Die Themen konnten nicht geladen werden. <button type="button" class="vl-b" data-a="shelf">Nochmal versuchen</button>'; }); }
function rows(){ if(!LI) return; var q=norm(find.value),qs=q.split(" "),out=[],no=0,c=KI[set.k];
  LI.forEach(function(b){ if(!q&&b[0]!==set.lf) return; b[3].forEach(function(r){ var s; if(q){ s=" "+norm(b[0]+" "+r[1]+" "+r[4].join(" ")); if(!qs.every(function(w){ return s.indexOf(" "+w)>=0; })) return; } if(r[2][c]) out.push([b[0],r]); else no++; }); });
  var all=out.length; out=out.slice(0,80);
  tpn.textContent=(all?all+(all===1?" Text":" Texte")+(all>80?", die ersten 80 stehen hier. Ein genaueres Suchwort hilft":""):q?"Kein Thema gefunden. Suche mit einem englischen Wort":"Keine Texte dieser Art")+"."+(no?" "+no+(no===1?" Thema hat":" Themen haben")+(set.k==="d"?" keinen Dialog, aber eine Erklärung.":" keine Liste mit Fachbegriffen, aber eine Erklärung."):"");
  tps.innerHTML=out.map(function(o){ var r=o[1]; return '<li><button type="button" data-tp="'+o[0]+"|"+r[0]+'">'+I.play+'<span lang="en"><b>'+(q?o[0]+" · ":"")+esc(r[1])+"</b>"+(r[4].length?"<i>"+r[4].map(esc).join(" · ")+"</i>":"")+"</span><small>"+mins(r[2][c])+"</small></button></li>"; }).join(""); tps.scrollTop=0; }
/* k: Lernfeld|Text|Art. Ist das Lernfeld schon geladen, läuft alles sofort (iOS verlangt für die Stimme einen direkten Klick) */
function topic(k,play){ var a=k.split("|"),b=area(a[0]),r=b&&b[3].filter(function(r){ return r[0]===a[1]||r[3].indexOf(a[1])>=0; })[0]; if(!r){ say("Dieses Thema gibt es nicht. Wähle eines aus der Liste.",true); return; } if(!r[2][KI[a[2]]]) a[2]="e";
  function show(d){ var x=d[r[0]][a[2]].join("\n\n"),key=a[0]+"|"+r[0]+"|"+a[2],o=texts.filter(function(t){ return t.x===x; })[0]; if(open(x,r[1],play?0:o&&o.i,o,key)&&play) go(0); }
  if(LD[a[0]]) return show(LD[a[0]]); var my=++busy; say("Der Text wird geladen …"); json(a[0]).then(function(d){ LD[a[0]]=d; if(my===busy) show(d); },function(){ if(my===busy) say("Der Text konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.",true); }); }
function following(){ if(!LI||!doc||!doc.k) return null; var a=doc.k.split("|"),b=area(a[0]); if(!b) return null; var l=b[3].filter(function(r){ return r[2][KI[a[2]]]; }),i=l.map(function(r){ return r[0]; }).indexOf(a[1]); return i>=0&&l[i+1]?[a[0]+"|"+l[i+1][0]+"|"+a[2],l[i+1][1]]:null; }
function nextB(){ var n=following(),e=$("#vlNx"); e.hidden=!n; e.innerHTML=n?'<button type="button" class="vl-b" data-a="nextt"><span>Nächstes Thema:</span> <b lang="en">'+esc(n[1])+"</b>"+I.next+"</button>":""; }
/* Direktlink #vorleser?LF3-core-5 */
function direct(){ var h=location.hash.slice(1).split("?"),m=h[0]==="vorleser"&&/^([A-Za-z0-9-]+?)-((?:core|extra|history)-\d+)(?:-(dialog|begriffe))?$/.exec(h[1]||""); if(!m) return; shelf().then(function(){ if(!LI) return; tab("topic"); if(area(m[1])){ set.lf=m[1]; lfS.value=m[1]; rows(); } topic(m[1]+"|"+m[2]+"|"+(m[3]==="dialog"?"d":m[3]?"w":"e")); }); }

function file(f){ if(!f) return; var my=++busy; say("„"+f.name+"“ wird gelesen …"); X.file(f).then(function(r){ if(my===busy) open(r.x,r.t); },function(e){ if(my===busy) say(e.message,true); }); }
function link(){ var my=++busy; say("Der Text wird geholt. Das kann bis zu 30 Sekunden dauern …"); X.link(url.value).then(function(r){ if(my===busy) open(r.x,r.t); },function(e){ if(my===busy) say(e.message,true); }); }

/* ---------- Stimmen ---------- */
var V=[],bad={};
/* Varianten: [Name, Sprachcodes]. Schweizer Stimmen (de-CH) sind auf Wunsch des Trainers ausgeblendet (list). Die ersten stehen immer in der Liste, auch wenn der Browser dafür keine Stimme hat. */
var VAR={en:[["USA",/^en-US/i,1],["Großbritannien",/^en-GB/i,1],["Australien",/^en-AU/i],["Kanada",/^en-CA/i],["Irland",/^en-IE/i],["Indien",/^en-IN/i],["Weitere",/^en/i]],
 de:[["Deutschland",/^de(-DE|$)/i,1],["Österreich",/^de-AT/i,1],["Weitere",/^de/i]]};
function code(v){ return v.lang.replace("_","-"); }
function part(v,l){ for(var i=0;i<VAR[l].length;i++) if(VAR[l][i][1].test(code(v))) return i; return 99; }
function rank(v,l){ return part(v,l)*10+(/natural|premium|enhanced/i.test(v.name)?0:/google/i.test(v.name)?1:/samantha|aria|jenny|guy|daniel|anna|katja|petra/i.test(v.name)?2:/eloquence|compact|espeak/i.test(v.name)?6:4); }
function list(l){ return V.filter(function(v){ return v.lang.slice(0,2).toLowerCase()===l&&!/^de-CH/i.test(code(v)); }).sort(function(a,b){ return rank(a,l)-rank(b,l); }); }
function chosen(l){ var a=list(l),k=l==="de"?set.vd:set.v; return a.filter(function(v){ return v.voiceURI===k&&!bad[k]; })[0]||a.filter(function(v){ return !bad[v.voiceURI]; })[0]||null; }
/* Sprache eines Satzes und alle Sprachen, die gerade gebraucht werden */
function lang(i){ return set.l==="auto"?S[i].l:set.l; }
function used(){ if(set.l!=="auto") return [set.l]; return ["en","de"].filter(function(l){ return S.some(function(o){ return o.l===l; }); }); }
function fillVoices(){ if(!TTS){ note(); return; } try{ V=SS.getVoices()||[]; }catch(e){ V=[]; } if(!doc) return; var u=used(); $("#vlLang").value=set.l;
  ["en","de"].forEach(function(l){ var s=$(l==="de"?"#vlVde":"#vlVen"),a=list(l); s.parentNode.hidden=u.indexOf(l)<0;
    s.innerHTML=(a.length?"":'<option value="">Standardstimme des Browsers</option>')+VAR[l].map(function(r,i){ var o=a.filter(function(v){ return part(v,l)===i; }); if(!o.length&&!r[2]) return "";
      return '<optgroup label="'+r[0]+'">'+(o.length?o.map(function(v){ return '<option value="'+esc(v.voiceURI)+'">'+esc(v.name.replace(/^Microsoft\s+/,"").replace(/\s+-\s+.*$/,"").replace(/\s+Online\s*\(Natural\)/i,""))+" · "+r[0]+(v.localService?"":" (online)")+"</option>"; }).join(""):'<option disabled>In diesem Browser nicht vorhanden</option>')+"</optgroup>"; }).join("");
    var c=chosen(l); s.value=c?c.voiceURI:""; }); note(); }
function note(t){ var u=doc?used():["en"],no=u.filter(function(l){ return !TTS||!chosen(l); }),on=u.some(function(l){ var c=TTS&&chosen(l); return c&&!c.localService; }),few=TTS&&u.indexOf("de")>=0&&!V.some(function(v){ return /^de-AT/i.test(code(v)); });
  $("#vlNote").textContent=t||(!TTS?"Dieser Browser kann nicht vorlesen. Öffne die Seite in Chrome, Edge, Firefox oder Safari.":no.length?"Auf diesem Gerät wurde keine "+no.map(function(l){ return l==="de"?"deutsche":"englische"; }).join(" und keine ")+" Stimme gefunden. Am einfachsten geht es mit Chrome oder Edge.":
    (few?"Stimmen aus Österreich bringt zum Beispiel der Browser Microsoft Edge mit. ":"")+(on?"„Online“ heißt: Der Browser sendet den Text zum Vorlesen an den Anbieter der Stimme, zum Beispiel Google oder Microsoft. Für vertrauliche Texte wähle eine Stimme ohne „online“.":"Die Stimmen kommen von deinem Gerät. Welche es gibt, hängt vom Gerät und vom Browser ab.")); }
if(TTS&&SS.addEventListener) SS.addEventListener("voiceschanged",fillVoices);

/* ---------- Vorlesen ---------- */
var on=false,tok=0,rep=0,guard=0,wait=0,tick=0,shown=-1,HL=window.CSS&&CSS.highlights&&window.Highlight;
function mark(from,to){ if(!HL) return; CSS.highlights.delete("vl-word"); if(from==null||set.m==="hoeren"&&shown!==doc.i) return; var n=S[doc.i].e.firstChild; try{ var r=document.createRange(); r.setStart(n,from); r.setEnd(n,Math.min(to,n.length)); CSS.highlights.set("vl-word",new Highlight(r)); }catch(e){} }
function quiet(){ tok++; clearTimeout(guard); clearTimeout(wait); clearInterval(tick); if(doc&&S.length) mark(); if(TTS&&(SS.speaking||SS.pending)){ try{ SS.cancel(); }catch(e){} return true; } return false; }
function stop(){ var was=on; on=false; rep=0; quiet(); if(was) store(); if(doc) draw(); }
function go(i){ if(!doc||!TTS) return; doc.i=Math.max(0,Math.min(S.length-1,i)); on=true; rep=0; shown=-1; run(); }
/* nach cancel() braucht Chrome einen Moment, sonst geht die nächste Ausgabe verloren; ohne cancel() sofort, weil iOS einen direkten Klick verlangt */
function run(){ var c=quiet(),my=tok; draw(true); if(c) wait=setTimeout(function(){ if(my===tok) one(my); },90); else one(my); }
function one(my){ var s=voiceText(S[doc.i].s),cs=chunks(s),k=0,t0=Date.now(); if(!/[\wÀ-ž]/.test(s)) return fin(my,0);
  (function part(){ if(my!==tok) return; if(k>=cs.length) return fin(my,Date.now()-t0); var off=cs[k][0],t=cs[k][1],u=new SpeechSynthesisUtterance(t),sl=lang(doc.i),v=chosen(sl),done=false; k++;
    u.lang=v?v.lang.replace("_","-"):sl==="de"?"de-DE":"en-US"; if(v) u.voice=v; u.rate=set.r;
    function end(){ if(done||my!==tok) return; done=true; clearTimeout(guard); part(); }
    u.onboundary=function(e){ if(my!==tok||(e.name&&e.name!=="word")) return; var m=/^[\wÀ-ž'’.-]*[\wÀ-ž]/.exec(t.slice(e.charIndex)),n=e.charLength||(m?m[0].length:0); if(n) mark(off+e.charIndex,off+e.charIndex+n); };
    u.onend=end;
    u.onerror=function(e){ if(done||my!==tok) return; done=true; clearTimeout(guard); if(e.error==="interrupted"||e.error==="canceled"||e.error==="not-allowed"){ stop(); return; }
      if(v&&!bad[v.voiceURI]){ bad[v.voiceURI]=1; if(chosen(sl)){ fillVoices(); run(); return; } } bad={}; stop(); note("Die Stimme hat nicht geantwortet. Wähle eine andere Stimme oder prüfe deine Internetverbindung."); };
    one.u=u;                                             /* Verweis halten, sonst verliert Chrome onend */
    guard=setTimeout(function(){ if(!done&&my===tok){ try{ SS.cancel(); }catch(e){} setTimeout(end,120); } },6000+t.length*170/set.r);
    try{ if(SS.paused) SS.resume(); SS.speak(u); if(window.GWAkt) window.GWAkt.add("vl-"+window.GWAkt.day(),10,"Text angehört"); }catch(e){ end(); } })(); }
function fin(my,ms){ if(my!==tok) return; mark(); rep++;
  var more=rep<set.w,pause=set.m==="sprechen"&&ms?Math.max(1800,ms*1.25+600):more?700:/[.!?:…]/.test(S[doc.i].s)?260:380;
  function nx(){ if(my!==tok) return; clearInterval(tick); if(more){ run(); return; } if(doc.i>=S.length-1){ on=false; rep=0; doc.i=0; store(); draw(); pos.textContent="Fertig!"; return; } rep=0; shown=-1; doc.i++; if(doc.i%5===0) store(); run(); }
  if(set.m==="sprechen"&&ms){ var e=Date.now()+pause; var f=function(){ pos.innerHTML='<span class="you">Jetzt du: Sprich nach ('+Math.max(1,Math.ceil((e-Date.now())/1000))+")</span>"; }; f(); tick=setInterval(f,250); }
  wait=setTimeout(nx,pause); }

/* ---------- Anzeige ---------- */
var hot=null;
function draw(scroll){ if(!doc||!S.length) return; var c=S[doc.i]; if(hot&&hot!==c.e) hot.classList.remove("on","show"); hot=c.e; hot.classList.add("on"); hot.classList.toggle("show",shown===doc.i); tx.classList.toggle("hid",set.m==="hoeren"); tx.style.fontSize=set.f+"px";
  [].forEach.call(root.querySelectorAll("[data-m]"),function(b){ b.setAttribute("aria-pressed",b.dataset.m===set.m); });
  $("#vlPlay").innerHTML=(on?I.pause:I.play)+"<span>"+(on?"Pause":doc.i?"Weiter":"Vorlesen")+"</span>"; $("#vlPlay").disabled=!TTS; $("#vlShow").hidden=set.m!=="hoeren"; $("#vlShow").textContent=shown===doc.i?"Satz verdecken":"Satz zeigen";
  pg.value=doc.i; pg.setAttribute("aria-valuetext","Satz "+(doc.i+1)+" von "+S.length); pos.textContent="Satz "+(doc.i+1)+" / "+S.length; var w=0; for(var i=doc.i;i<S.length;i++) w+=S[i].w; var m=w/(155*set.r)*set.w*(set.m==="sprechen"?2.4:1); left.textContent=m<1?"noch unter 1 Min.":"noch ca. "+Math.round(m)+" Min.";
  $("#vlRate").value=set.r; $("#vlRo").textContent=set.r.toLocaleString("de-DE",{minimumFractionDigits:2})+"×"; $("#vlRep").value=set.w;
  if(scroll){ var a=c.e.offsetTop,h=c.e.offsetHeight,y=tx.scrollTop,H=tx.clientHeight; if(a<y+10||a+h>y+H*.75) tx.scrollTo({top:Math.max(0,a-H*.28),behavior:window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); } }
function restart(){ if(on){ rep=0; run(); } else draw(); }
function move(d){ var i=Math.max(0,Math.min(S.length-1,doc.i+d)); if(on) go(i); else { quiet(); shown=-1; doc.i=i; draw(true); store(); } }
var isFull=false;
function full(v){ if(v===isFull) return; isFull=v; root.classList.toggle("full",v); document.documentElement.style.overflow=v?"hidden":""; fullB(); if(v){ if(root.requestFullscreen) root.requestFullscreen().catch(function(){}); } else if(document.fullscreenElement===root) document.exitFullscreen().catch(function(){}); if(doc) setTimeout(function(){ draw(true); },150); }
function fullB(){ $("#vlFull").innerHTML=(isFull?I.x:I.full)+"<span>"+(isFull?"Schließen":"Vollbild")+"</span>"; }
document.addEventListener("fullscreenchange",function(){ if(!document.fullscreenElement&&isFull) full(false); });

/* ---------- Bedienung ---------- */
root.addEventListener("click",function(e){ var b=e.target.closest("button"),s;
  if(!b){ s=e.target.closest(".vl-s"); if(s&&!String(window.getSelection())) go(+s.dataset.i); return; }
  if(b.dataset.tab) return tab(b.dataset.tab);
  if(b.dataset.tp) return topic(b.dataset.tp+"|"+set.k);
  if(b.dataset.demo){ var d=DEMO[+b.dataset.demo],o=texts.filter(function(t){ return t.x===d[2]; })[0]; return void open(d[2],d[0],o&&o.i,o); }
  if(b.dataset.last){ var t=texts[+b.dataset.last]; return void open(t.x,t.t,t.i,t); }
  if(b.dataset.del){ texts.splice(+b.dataset.del,1); store(); return last(); }
  if(b.dataset.m){ set.m=b.dataset.m; save(); shown=-1; mark(); return restart(); }
  switch(b.dataset.a){
    case "use": busy++; if(open(ta.value,editing&&editing.t,0,editing)) go(0); break;
    case "clear": ta.value=""; editing=null; say(""); ta.focus(); break;
    case "pick": fi.value=""; fi.click(); break;
    case "shelf": shelf(); break;
    case "nextt": var nt=following(); if(nt) topic(nt[0],on||doc.i===0&&pos.textContent==="Fertig!"); break;
    case "new": back(); ta.value=""; editing=null; break;
    case "edit": editing=doc; back(); tab("paste"); ta.value=doc.x; ta.focus(); ta.setSelectionRange(0,0); ta.scrollTop=0; break;
    case "full": full(!isFull); break;
    case "toggle": if(on) stop(); else go(doc.i); break;
    case "again": go(doc.i); break; case "prev": move(-1); break; case "next": move(1); break;
    case "show": shown=shown===doc.i?-1:doc.i; draw(); break;
    case "fless": set.f=Math.max(16,set.f-2); save(); draw(true); break; case "fmore": set.f=Math.min(44,set.f+2); save(); draw(true); break; } });
$(".vl-tabs").addEventListener("keydown",function(e){ var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0,a=["topic","paste","file","link"]; if(!d) return; e.preventDefault(); tab(a[(a.indexOf(e.target.dataset.tab)+d+4)%4],true); });
$("#vlP-link").addEventListener("submit",function(e){ e.preventDefault(); link(); });
lfS.addEventListener("change",function(){ set.lf=this.value; find.value=""; save(); rows(); });
$("#vlKind").addEventListener("change",function(){ set.k=this.value; save(); rows(); });
find.addEventListener("input",rows);
fi.addEventListener("change",function(){ file(fi.files[0]); });
["dragenter","dragover"].forEach(function(n){ drop.addEventListener(n,function(e){ e.preventDefault(); drop.classList.add("over"); }); });
["dragleave","drop"].forEach(function(n){ drop.addEventListener(n,function(e){ e.preventDefault(); drop.classList.remove("over"); }); });
drop.addEventListener("drop",function(e){ file(e.dataTransfer&&e.dataTransfer.files[0]); });
pg.addEventListener("input",function(){ var i=+pg.value; if(on) stop(); shown=-1; doc.i=i; draw(true); }); pg.addEventListener("change",function(){ store(); });
$("#vlLang").addEventListener("change",function(){ set.l=this.value; save(); fillVoices(); restart(); });
["#vlVen","#vlVde"].forEach(function(q){ $(q).addEventListener("change",function(){ set[this.dataset.v==="de"?"vd":"v"]=this.value; bad={}; save(); note(); restart(); }); });
$("#vlRate").addEventListener("input",function(){ set.r=+this.value; $("#vlRo").textContent=set.r.toLocaleString("de-DE",{minimumFractionDigits:2})+"×"; }); $("#vlRate").addEventListener("change",function(){ save(); restart(); });
$("#vlRep").addEventListener("change",function(){ set.w=+this.value; save(); restart(); });
function here(){ return root.offsetParent!==null||isFull; }
document.addEventListener("keydown",function(e){ if(!here()||rd.hidden||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented) return; if(e.key==="Escape"&&isFull){ full(false); return; }
  if(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable],nav,[role=dialog]")) return; var btn=e.target.closest&&e.target.closest("button,a");
  if(e.key===" "&&!btn){ e.preventDefault(); if(on) stop(); else go(doc.i); } else if(e.key==="ArrowLeft"){ e.preventDefault(); move(-1); } else if(e.key==="ArrowRight"){ e.preventDefault(); move(1); } else if(e.key==="r"||e.key==="R") go(doc.i); });
window.addEventListener("hashchange",function(){ if(location.hash.slice(1).split("?")[0]!=="vorleser"){ if(on) stop(); full(false); } else direct(); });
window.addEventListener("pagehide",function(){ if(on) stop(); });
fullB(); fillVoices(); last(); shelf(); direct(); if(!TTS) say("Dieser Browser kann nicht vorlesen. Öffne die Seite in Chrome, Edge, Firefox oder Safari.",true);
})();
