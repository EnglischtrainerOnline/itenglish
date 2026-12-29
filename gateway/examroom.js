(function(){
"use strict";
/* Prüfungsraum: Aussehen des Prüfungstrainers (Seite #pruefung). prexam.js funktioniert auch ohne diese Datei.
   GWExamRoom.build(arena, stage) setzt Wand, Uhr, Whiteboard, PC-Plätze und den Kopf des Prüfungsbogens ein,
   GWExamRoom.show(state, data) aktualisiert Whiteboard und Bogenkopf: "start", "exam", "train", "result", "sofa".
   Der Bogen (.px-stage) ist helles Papier: Er bekommt eigene Werte für die Farbvariablen, alles darin passt sich an.
   Farben folgen dem Farbwechsler: überall --accent verwenden, Papier- und Tintentöne neutral lassen. */
var X="#xExam ";
var CSS=""
+"#xExam{--xr-acc:var(--accent);--xr-wall:color-mix(in srgb,var(--accent) 9%,var(--surface));--xr-desk:color-mix(in srgb,var(--accent) 16%,var(--surface2))}"
/* Wand */
+X+".xr{position:relative;height:206px;overflow:hidden;border:1px solid var(--line);border-bottom:0;border-radius:16px 16px 0 0;background:linear-gradient(180deg,var(--xr-wall),var(--surface))}"
+X+".xr-in{position:relative;display:flex;justify-content:center;gap:clamp(14px,4vw,56px);padding:14px 18px 0}"
+X+".xr-clock{flex:0 0 92px;width:92px;height:92px;margin-top:4px}"
+X+".xr-clock .f{fill:#F7F7F2;stroke:var(--muted);stroke-width:5}"+X+".xr-clock .t{stroke:#2A2C27;stroke-width:2.4}"
+X+".xr-clock .h{stroke:#2A2C27;stroke-width:5;stroke-linecap:round}"+X+".xr-clock .m{stroke:#2A2C27;stroke-width:3.4;stroke-linecap:round}"+X+".xr-clock .s{stroke:#C0322F;stroke-width:1.8}"+X+".xr-clock .d{fill:#C0322F}"
+X+".xr-board{flex:0 1 520px;min-width:0;height:112px;padding:9px 18px 8px;border-radius:6px;background:#F7F7F2;color:#22241F;border:5px solid var(--muted);box-shadow:0 8px 0 -3px rgba(0,0,0,.35);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 18px;align-content:center}"
+X+".xr-board b{grid-column:1/-1;font:700 20px/1.25 var(--display);color:color-mix(in srgb,var(--xr-acc) 50%,#000);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+X+".xr-board span{font:500 15.5px/1.55 var(--body);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+X+".xr-board span:nth-of-type(even){font-family:var(--mono);font-size:14.5px;text-align:right}"
+X+".xr-sign{flex:0 0 auto;align-self:flex-start;margin-top:16px;padding:10px 14px;border-radius:6px;background:var(--accent);color:var(--accent-ink);font:700 16px/1.2 var(--display);text-align:center}"
+X+".xr-sign small{display:block;font:500 13px/1.3 var(--body)}"
+X+".xr-seats{position:absolute;left:0;bottom:0;width:100%;height:92px;display:block}"
+X+".xr-seats .a{fill:color-mix(in srgb,var(--accent) 24%,var(--bg))}"+X+".xr-seats .b{fill:color-mix(in srgb,var(--accent) 62%,var(--bg))}"
+X+".xr-seats .c{fill:color-mix(in srgb,var(--accent) 12%,var(--bg))}"+X+".xr-seats .e{fill:var(--bg)}"+X+".xr-seats .k{fill:color-mix(in srgb,var(--accent) 34%,var(--surface2))}"
+X+".xr-seats .g{fill:none;stroke:var(--bg);stroke-width:2.6;stroke-linecap:round}"
/* Tisch */
+X+".px-arena:not(.px-full){padding-bottom:0}"
+X+".xr-desk{padding:18px clamp(8px,2.4vw,30px) 26px;border:1px solid var(--line);border-top:7px solid color-mix(in srgb,var(--accent) 40%,var(--surface2));border-radius:0 0 16px 16px;background:linear-gradient(180deg,var(--xr-desk),var(--surface))}"
+X+".xr-desk .px-fshint{border-style:solid;border-color:var(--line);background:var(--bg);font-size:14.5px;margin-bottom:14px}"
/* Papier */
+X+".xr-form,"+X+".px-stage{--bg:#FFFFFF;--surface:#FAFAF6;--surface2:#EEEEE8;--line:#C6C7BE;--text:#22241F;--muted:#5A5D54;--ok:#16733F;--px-bad:#B3261E;--gsf-bad:#B3261E;--px-gold:#855300;--accent:color-mix(in srgb,var(--xr-acc) 50%,#000);color-scheme:light;color:var(--text);background-color:#FAFAF6}"
+X+".xr-form{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,2fr) repeat(2,auto);width:100%;max-width:1100px;margin:0 auto;border-radius:4px 4px 0 0;border-bottom:2px solid #22241F}"
+X+".xr-form div{padding:7px 14px 6px;border-right:1px solid var(--line);min-width:0}"+X+".xr-form div:last-child{border-right:0}"
+X+".xr-form small{display:block;font:500 13px/1.3 var(--body);color:var(--muted)}"
+X+".xr-form b{display:block;font:600 15.5px/1.35 var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+X+".px-stage{border:0;border-radius:0 0 4px 4px;padding:20px 22px 22px 54px;box-shadow:0 10px 22px rgba(0,0,0,.35);background-image:radial-gradient(circle at 22px 50%,var(--xr-desk) 8px,transparent 9px),linear-gradient(90deg,transparent 42px,color-mix(in srgb,var(--xr-acc) 45%,transparent) 42px,color-mix(in srgb,var(--xr-acc) 45%,transparent) 43px,transparent 43px);background-size:44px 220px,100% 100%;background-repeat:repeat-y,no-repeat}"
+X+".px-stage .px-go:not(:disabled),"+X+".px-stage .gsf-go{color:#fff!important}"
+X+".px-stage .px-go:disabled{background:var(--surface2);border-color:#A9ABA1;color:#5A5D54;opacity:1}"
+X+".px-stage .px-info b,"+X+".px-stage .gwi-de{color:var(--text)}"
/* Aufgabenhefte */
+X+".px-mode{position:relative;padding:0 16px 16px;border-radius:3px;border-color:#A9ABA1;box-shadow:3px 3px 0 #E3E3DB,4px 4px 0 #A9ABA1,7px 7px 0 #E3E3DB,8px 8px 0 #A9ABA1}"
+X+".px-modes{gap:22px;margin:20px 8px 10px 0}"
+X+".px-mode.px-first{border-color:var(--accent);box-shadow:3px 3px 0 #E3E3DB,4px 4px 0 var(--accent),7px 7px 0 #E3E3DB,8px 8px 0 var(--accent)}"
+X+".px-mode h2{margin:0 -16px 2px;padding:13px 16px 12px;font-size:20px;background:var(--surface2);border-bottom:1px solid #A9ABA1}"
+X+".px-mode.px-first h2{background:var(--accent);color:#fff;border-color:var(--accent)}"
+X+".px-mode::before,"+X+".px-mode::after{content:'';position:absolute;left:-4px;width:9px;height:26px;border:2px solid #85877D;border-right:0;border-radius:3px 0 0 3px;z-index:1}"
+X+".px-mode::before{top:28%}"+X+".px-mode::after{bottom:22%}"
/* Frage: Kästchen zum Ankreuzen */
+X+".px-q{border-width:1px;border-color:#A9ABA1;border-radius:4px}"+X+".px-q.px-good,"+X+".px-q.px-bad{border-width:2px}"
+X+".px-opt{border-radius:4px;border-bottom-width:1px;background:#fff}"+X+".px-opt:hover:not(:disabled){background:var(--surface)}"
+X+".px-opt kbd,"+X+".px-stage .gsf-opt kbd{position:relative;flex:0 0 32px;width:32px;height:32px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:2px solid #22241F;border-radius:3px;background:#fff;color:#22241F;font:600 14px var(--mono)}"
+X+".px-opt[aria-pressed=true] kbd{color:#B9BAB2}"
+X+".px-opt[aria-pressed=true] kbd::after{content:'';position:absolute;inset:-5px;background:linear-gradient(47deg,transparent 47%,#1F3A93 47%,#1F3A93 53%,transparent 53%),linear-gradient(-43deg,transparent 47%,#1F3A93 47%,#1F3A93 53%,transparent 53%)}"
+X+".px-opt.px-ok{background:#E3F3E8}"+X+".px-opt.px-no{background:#FBE7E4}"
+X+".px-fb,"+X+".px-confirm,"+X+".px-resume,"+X+".px-score,"+X+".px-rev,"+X+".px-own{border-radius:4px}"
+X+".px-stage .px-clock{background:#22241F;border-color:#22241F;color:#F7F7F2;border-radius:5px}"+X+".px-stage .px-clock.px-low{background:#B3261E;border-color:#B3261E;color:#fff}"
/* Antwortbogen */
+X+".px-grid{border-top:2px dashed #A9ABA1;gap:7px}"
+X+".px-grid::before{content:'Antwortbogen';flex:1 0 100%;font:600 15.5px var(--display);color:var(--text)}"
+X+".px-n{border-radius:3px;border-color:#85877D;color:var(--text)}"+X+".px-n.px-gok{background:#CBE9D5}"+X+".px-n.px-gno{background:#F6CFCA}"
/* Stempel */
+X+".xr-stamp{margin:8px 0 6px;padding:5px 14px 4px;border:4px double currentColor;border-radius:6px;color:var(--ok);font:700 21px/1.2 var(--display);letter-spacing:.04em;transform:rotate(-6deg)}"
+X+".px-fail .xr-stamp{color:var(--px-bad);font-size:18px}"
+"@media (prefers-reduced-motion:no-preference){"+X+".xr-stamp{animation:xrStamp .38s cubic-bezier(.2,.9,.3,1) .25s backwards}}@keyframes xrStamp{from{opacity:0;transform:rotate(-14deg) scale(1.9)}}"
/* Prüfungsakte und Aushang */
+X+".px-card.xr-file{position:relative;margin-top:54px;border-top:4px solid var(--accent);border-radius:0 12px 12px 12px}"
+X+".px-card.xr-file>h3{position:absolute;left:-1px;top:-38px;margin:0!important;padding:9px 18px 8px;border-radius:10px 10px 0 0;background:var(--accent);color:var(--accent-ink);letter-spacing:0;text-transform:none;font-size:16px}"
/* Vollbild */
+X+".px-full .xr{display:none}"+X+".px-full .xr-desk{display:contents}"+X+".px-arena.px-full{background:linear-gradient(180deg,var(--xr-desk),var(--bg))}"
+X+".px-full .xr-form{flex:0 0 auto}"+X+".px-arena.px-full .px-stage{padding:14px 20px 16px 54px}"
+"@media (max-width:860px){"+X+".xr-sign{display:none}}"
+"@media (max-width:640px){"+X+".xr{height:176px}"+X+".xr-busy .xr{display:none}"+X+".xr-busy .xr-desk{border-radius:16px}"+X+".xr-in{padding:12px 10px 0;gap:10px}"+X+".xr-clock{flex-basis:58px;width:58px;height:58px}"+X+".xr-board{padding:6px 10px;height:98px;gap:0 8px;flex:1 1 0}"+X+".xr-board b{font-size:16px}"+X+".xr-board span{font-size:13.5px}"+X+".xr-board span:nth-of-type(even){font-size:13px}"+X+".xr-seats{height:72px}"
+X+".xr-form{grid-template-columns:minmax(0,1fr) auto}"+X+".xr-form div{padding:6px 10px 5px}"+X+".xr-form div:nth-child(2){grid-column:1/-1;grid-row:2;border-top:1px solid var(--line);border-right:0}"+X+".xr-form div:nth-child(3){display:none}"
+X+".px-stage,"+X+".px-arena.px-full .px-stage{padding:14px 12px 16px;background-image:none}}";

/* PC-Plätze: hinten fünf Reihenplätze, vorn Prüflinge von hinten; ein Platz ist frei */
function seats(){
  var h='',i,x;
  for(i=-1;i<13;i++){ x=i*92+16; h+='<rect class="c" x="'+x+'" y="26" width="52" height="33" rx="3"/><rect class="k" x="'+(x+3)+'" y="29" width="46" height="26" rx="1"/><rect class="c" x="'+(x+22)+'" y="58" width="8" height="8"/>'; }
  h+='<rect class="c" x="-40" y="64" width="1240" height="5"/>';
  for(i=0;i<7;i++){ x=i*160+80;
    h+='<rect class="a" x="'+(x-46)+'" y="10" width="92" height="58" rx="5"/><rect class="b" x="'+(x-41)+'" y="15" width="82" height="48" rx="2"/>'
      +'<path class="g" d="M'+(x-33)+' 24h30M'+(x-33)+' 32h44M'+(x-33)+' 40h22"/>';
    if(i!==3) h+='<path class="e" d="M'+(x-37)+' 92c0-22 12-31 26-33v-6h22v6c14 2 26 11 26 33z"/><ellipse class="e" cx="'+x+'" cy="39" rx="17" ry="20"/>'
      +(i%3===1?'<path class="e" d="M'+(x-17)+' 36c-4 16-4 26-1 30h36c3-4 3-14-1-30z"/>':'');
    else h+='<rect class="e" x="'+(x-24)+'" y="72" width="48" height="30" rx="7"/><rect class="a" x="'+(x-9)+'" y="67" width="18" height="6"/>'; }
  return '<svg class="xr-seats" viewBox="0 0 1120 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+h+'</svg>';
}
function clock(){
  var h='',i; for(i=0;i<12;i++) h+='<line class="t" x1="50" y1="9" x2="50" y2="'+(i%3?14:18)+'" transform="rotate('+i*30+' 50 50)"/>';
  return '<svg class="xr-clock" viewBox="0 0 100 100" role="img" aria-label="Wanduhr"><circle class="f" cx="50" cy="50" r="46"/>'+h+'<line class="h" x1="50" y1="54" x2="50" y2="28"/><line class="m" x1="50" y1="56" x2="50" y2="17"/><line class="s" x1="50" y1="60" x2="50" y2="14"/><circle class="d" cx="50" cy="50" r="3.4"/></svg>';
}
var root=null, board=null, form=null, hands=null;
function two(n){ return (n<10?"0":"")+n; }
function hm(d){ return two(d.getHours())+":"+two(d.getMinutes()); }
function day(){ var d=new Date(); return two(d.getDate())+"."+two(d.getMonth()+1)+"."+d.getFullYear(); }
function tick(){
  if(!hands||!hands[0].getClientRects().length) return;
  var d=new Date(), s=d.getSeconds(), m=d.getMinutes()+s/60, a=[(d.getHours()%12+m/60)*30,m*6,s*6];
  for(var i=0;i<3;i++) hands[i].setAttribute("transform","rotate("+a[i]+" 50 50)");
}
/* Text immer über textContent: Lernfeldnamen kommen aus Dateien */
function put(box,sel,list){ var n=box.querySelectorAll(sel); for(var i=0;i<n.length;i++) n[i].textContent=list[i]||""; }
function show(st,d){
  if(!board) return; d=d||{}; var t,a,f,e;
  root.classList.toggle("xr-busy",st==="exam"||st==="train"||st==="sofa");   /* Handy: während der Aufgaben ohne Wand, damit die Frage oben steht */
  if(st==="exam"){ e=d.left?new Date(Date.now()+d.left*1000):0; t="Prüfung läuft"; a=[d.name,e?"Ende "+hm(e)+" Uhr":"Ohne Zeitlimit","Bearbeitet",d.done+" von "+d.n]; f=["Prüfungsbogen",d.name]; }
  else if(st==="train"){ t=d.title; a=["Mit Lösung und Erklärung","","Frage",(d.i+1)+" von "+d.n]; f=["Übungsbogen",d.topic]; }
  else if(st==="result"){ t="Prüfung beendet"; a=[d.name,d.pct+" von 100 Punkten","Richtig",d.ok+" von "+d.n]; f=["Ergebnisbogen",d.name]; }
  else if(st==="done"){ t="Runde beendet"; a=["Richtig",d.ok+" von "+d.n,"",""]; f=["Übungsbogen",d.title]; }
  else if(st==="sofa"){ t="Sofa-Modus"; a=["Zurücklehnen und mitraten","","",""]; f=["Übungsbogen","Sofa-Modus"]; }
  else { t="IT-Prüfung: Fachenglisch"; a=d.lines||[d.name,d.n+" Fragen","Bearbeitungszeit",d.min+" Minuten"]; f=["Anmeldebogen",d.name]; }
  board.querySelector("b").textContent=t; put(board,"span",a); put(form,"b",[f[0],f[1],"12",day()]);
}
function build(arena,stage){
  if(!document.getElementById("xrCss")){ var s=document.createElement("style"); s.id="xrCss"; s.textContent=CSS; document.head.appendChild(s); }
  var w=document.createElement("div"); w.className="xr"; w.setAttribute("aria-hidden","true");
  w.innerHTML='<div class="xr-in">'+clock()+'<div class="xr-board"><b></b><span></span><span></span><span></span><span></span></div><div class="xr-sign">Ruhe bitte<small>Prüfung</small></div></div>'+seats();
  var desk=document.createElement("div"); desk.className="xr-desk";
  form=document.createElement("div"); form.className="xr-form";
  form.innerHTML='<div><small>Unterlage</small><b></b></div><div><small>Prüfungsbereich</small><b></b></div><div><small>Platz</small><b></b></div><div><small>Datum</small><b></b></div>';
  var hint=arena.querySelector(".px-fshint");
  arena.insertBefore(w,hint||stage); arena.insertBefore(desk,hint||stage);
  if(hint) desk.appendChild(hint); desk.appendChild(form); desk.appendChild(stage);
  root=arena; board=w.querySelector(".xr-board"); hands=[".h",".m",".s"].map(function(q){ return w.querySelector(".xr-clock "+q); });
  tick(); setInterval(tick,1000);
}
window.GWExamRoom={build:build,show:show};
})();
