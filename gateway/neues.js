/* Neuigkeiten (#neues, Kasten #nwApp), 2.1.2027, Wunsch von Kip: neue Werkzeuge und Inhalte kompakt auf einen Blick.
   Einträge: gateway/neues.json, neueste zuerst, eine Zeile je Neuheit:
     d = Datum · k = w Werkzeug, s Spiel, i Inhalt, v Verbessert · i = Symbol (IC unten) · t = Titel · x = ein kurzer Satz · u = Ziel ("#seite" oder "ordner/") · top:1 = oben hervorgehoben (die ersten drei)
   Datum „Zuletzt aktualisiert“, Zahlen und Gruppen entstehen daraus; tools/check_site.py prüft die Datei. Die neuesten Blogbeiträge kommen von selbst aus blog/feed.json.
   „Neu für dich“: nwSeen1 merkt sich in diesem Browser, welche Einträge beim letzten Besuch schon da waren. */
(function(){
"use strict";
var K=window.GWKit, esc=K.esc, A=[], F="", B=[], NEW={}, back=false;
var KIND={w:["Werkzeuge","Werkzeug"],s:["Spiele","Spiel"],i:["Inhalte","Inhalt"],v:["Verbessert","Verbessert"]};
var IC={
slot:'<rect x="3" y="5" width="15" height="14" rx="2"/><path d="M8 5v14M13 5v14M18 12h3V7"/><circle cx="21" cy="5.500" r="1.500"/>',
play:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9v6l5-3z"/>',
list:'<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
msg:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
term:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
quiz:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 16.500h.01"/>',
book:'<path d="M12 7c-2-2-5-2-9-2v13c4 0 7 0 9 2 2-2 5-2 9-2V5c-4 0-7 0-9 2zM12 7v13"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
sheet:'<path d="M6 3h9l4 4v14H6zM15 3v4h4"/><path d="M9 12h7M9 16h5"/>',
dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h10"/>',
swap:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
pad:'<path d="M7 7h10a5 5 0 0 1 5 6l-1 4c-.5 2-3 2-4 0l-1-2H8l-1 2c-1 2-3.500 2-4 0l-1-4a5 5 0 0 1 5-6z"/><path d="M8 10v3M6.500 11.500h3M16 10.500h.01M18 12.500h.01"/>',
flag:'<path d="M6 21V4h12l-3 4 3 4H6"/>',
sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 11h2v3h14v-3h2v7H3zM6 18v2M18 18v2"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M15 9a4 4 0 1 0 0 6M7 11h6M7 13h6"/>',
pen:'<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>',
ear:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="7" rx="1.500"/><rect x="17" y="13" width="4" height="7" rx="1.500"/>',
wrench:'<path d="M14 7a4 4 0 0 1 5-4l-2 3 2 2 3-2a4 4 0 0 1-5 5L8 20a2.100 2.100 0 0 1-3-3z"/>'
};
var s=document.createElement("style"); s.id="nwCss";
s.textContent="#nwApp{margin-top:22px;color:var(--text);font:400 15px/1.4 var(--body)}#nwApp a{color:var(--text);text-decoration:none}#nwApp p{margin:0}"
+".nw-i{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:var(--surface2);color:var(--accent)}.nw-i svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}"
+".nw-top{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.nw-top a{display:flex;gap:14px;align-items:center;padding:16px;border:1px solid var(--accent);border-radius:16px;background:var(--surface)}.nw-top .nw-i{width:56px;height:56px;border-radius:14px;background:var(--accent);color:var(--accent-ink)}.nw-top .nw-i svg{width:32px;height:32px}.nw-top b{display:block;font:600 19px/1.25 var(--display,var(--body))}"
+".nw-k{display:block;font:500 12.5px/1.5 var(--body);color:var(--accent)}.nw-x{display:block;color:var(--muted);font-size:14px;line-height:1.35}"
+".nw-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:18px 0 0}.nw-f .vt-seg{min-height:40px}.nw-f p{margin-left:auto;color:var(--ok);font-weight:600;font-size:14.5px}"
+".nw-h{display:flex;gap:10px;align-items:baseline;margin:20px 0 8px;font:600 17px/1.3 var(--display,var(--body))}.nw-h small{font:400 14px var(--body);color:var(--muted)}"
+".nw-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.nw-r{display:flex;gap:11px;align-items:center;min-width:0;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}.nw-r>span:last-child{min-width:0}.nw-r b{font-weight:600;font-size:15.5px;line-height:1.3;overflow-wrap:anywhere}"
+".nw-top a:hover,.nw-r:hover{border-color:var(--text)}.nw-r:hover{border-color:var(--accent)}#nwApp a:focus-visible,.nw-m:focus-visible{outline:2px solid var(--text);outline-offset:2px}"
+".nw-n{display:inline-block;margin-left:7px;padding:0 7px;border-radius:999px;background:var(--ok);color:#04140C;font:600 11.5px/1.6 var(--body);vertical-align:2px}"
+".nw-m{display:block;margin:20px 0 0;min-height:44px;padding:9px 18px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--text);font:500 15px var(--body);cursor:pointer}.nw-m:hover{border-color:var(--accent)}"
+"@media (max-width:1000px){.nw-g{grid-template-columns:repeat(2,minmax(0,1fr))}.nw-top a{flex-direction:column;align-items:flex-start;gap:10px}}"
+"@media (max-width:720px){.nw-top,.nw-g{grid-template-columns:minmax(0,1fr)}.nw-top{gap:8px}.nw-top a{flex-direction:row;align-items:center;padding:11px 12px}.nw-top .nw-i{width:44px;height:44px}.nw-top .nw-i svg{width:26px;height:26px}.nw-top b{font-size:17px}.nw-f{gap:6px}.nw-f .vt-seg{padding:8px 12px}.nw-f p{margin:2px 0 0;width:100%}}";
document.head.appendChild(s);
var MON=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
function day(d,y){ var p=d.split("-"); return +p[2]+". "+MON[p[1]-1]+(y?" "+p[0]:""); }
function rel(d){ var p=d.split("-"), t=new Date(), n=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(+p[0],p[1]-1,+p[2]))/864e5); return n===0?"Heute":n===1?"Gestern":n>1&&n<7?"Vor "+n+" Tagen":""; }
function id(e){ return e.d+"|"+e.t; }
function icon(n){ return '<span class="nw-i" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">'+(IC[n]||IC.list)+"</svg></span>"; }
function to(u){ return u.charAt(0)==="#"?'href="'+esc(u)+'"':'href="../'+esc(u)+'" target="_top"'; }
function neu(e){ return NEW[id(e)]?'<span class="nw-n">neu für dich</span>':""; }
function row(e){ return '<a class="nw-r" '+to(e.u)+">"+icon(e.i)+"<span><b>"+esc(e.t)+"</b>"+neu(e)+'<span class="nw-x">'+esc(e.x)+"</span></span></a>"; }
function groups(l){ var o="", i=0; while(i<l.length){ var d=l[i].d, g=[]; while(i<l.length&&l[i].d===d) g.push(l[i++]); var r=rel(d); o+='<h2 class="nw-h">'+(r||day(d,1))+(r?" <small>"+day(d,1)+"</small>":"")+'</h2><div class="nw-g">'+g.map(row).join("")+"</div>"; } return o; }
function draw(){
  var box=document.getElementById("nwApp"); if(!box) return;
  var top=A.filter(function(e){ return e.top; }).slice(0,3), rest=A.filter(function(e){ return top.indexOf(e)<0; }), n=Object.keys(NEW).length;
  var o='<div class="nw-top">'+top.map(function(e){ return "<a "+to(e.u)+">"+icon(e.i)+'<span><span class="nw-k">'+KIND[e.k][1]+" · "+day(e.d)+"</span><b>"+esc(e.t)+neu(e)+'</b><span class="nw-x">'+esc(e.x)+"</span></span></a>"; }).join("")+"</div>";
  o+='<div class="nw-f" role="group" aria-label="Neuheiten filtern">'+[""].concat(Object.keys(KIND)).map(function(k){ var c=k?A.filter(function(e){ return e.k===k; }).length:A.length; return c?'<button type="button" class="vt-seg" data-k="'+k+'" aria-pressed="'+(F===k)+'">'+(k?KIND[k][0]:"Alle")+" "+c+"</button>":""; }).join("")+(n?'<p role="status">'+(n===1?"1 Neuheit":n+" Neuheiten")+" seit deinem letzten Besuch</p>":"")+"</div>";
  /* ungefiltert: ganze Tage, bis mindestens 15 Einträge stehen (Handy: sechs Einträge), der Rest hinter dem Knopf; gefiltert: alles, auch die hervorgehobenen */
  var l=F?A.filter(function(e){ return e.k===F; }):rest, cut=l.length;
  if(!F&&!back){ if(innerWidth<=720) cut=Math.min(cut,6); else if(cut>15){ cut=15; while(cut<l.length&&l[cut].d===l[cut-1].d) cut++; } }
  o+=groups(l.slice(0,cut));
  if(cut<l.length) o+='<button type="button" class="nw-m">Weitere Neuheiten zeigen ('+(l.length-cut)+")</button>";
  if(!F&&B.length) o+='<h2 class="nw-h">Neu im Blog</h2><div class="nw-g">'+B.map(function(b){ return '<a class="nw-r" href="../'+esc(b.url.replace(/^.*?\/(?=blog\/)/,""))+'" target="_top">'+icon("book")+'<span><b lang="'+esc(b.language||"en")+'">'+esc(b.title)+'</b><span class="nw-x">'+day(b.date_published.slice(0,10))+"</span></span></a>"; }).join("")+"</div>";
  box.innerHTML=o;
}
K.start("neues",function(){
  var box=document.getElementById("nwApp"); if(!box) return;
  box.addEventListener("click",function(e){
    var b=e.target.closest("button"); if(!b) return;
    if(b.classList.contains("nw-m")){ var h=box.querySelectorAll(".nw-r").length-B.length; back=true; draw(); var x=box.querySelectorAll(".nw-r")[h]; if(x) x.focus({preventScroll:true}); return; }
    F=b.dataset.k; draw(); var c=box.querySelector('[data-k="'+F+'"]'); if(c) c.focus({preventScroll:true});
  });
  Promise.all([K.json("neues.json"),K.json("../blog/feed.json").catch(function(){ return {}; })]).then(function(r){
    A=r[0]; B=(r[1].items||[]).slice(0,3);
    var was=K.get("nwSeen1",null); if(Array.isArray(was)) A.forEach(function(e){ if(was.indexOf(id(e))<0) NEW[id(e)]=1; });
    K.put("nwSeen1",A.map(id));
    var t=document.querySelector("#page-neues .upd time"), d=[A[0].d].concat(B.map(function(b){ return b.date_published.slice(0,10); })).sort().pop();
    if(t){ t.dateTime=d; t.textContent=day(d,1); }
    draw();
  }).catch(function(){ box.innerHTML='<p class="empty">Die Neuigkeiten konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
});
})();
