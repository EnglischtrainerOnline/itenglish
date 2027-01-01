(function(){
"use strict";
/* Mindmaps (27.12.2026): Thema -> Prompt -> Antwort der KI einfügen -> interaktive Mindmap als ganze Seite (Adresse #mindmap?karte).
   Anzeige: markmap.js (window.GWMarkmap). Die Antwort ist eine Gliederung, siehe FORMAT in buildPrompt; parse() versteht auch gewöhnliche Markdown-Listen.
   Ast anklicken = auf- und zuklappen, Begriff anklicken = Duck.ai. Die letzte Mindmap bleibt nur in diesem Tab (sessionStorage gwMind1). */

function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}

var SIZES={
  k:{b:"5",s:"2 to 3",extra:"Two levels only (main branches and sub-points)."},
  s:{b:"6",s:"3 to 4",extra:"Two levels (main branches and sub-points)."},
  a:{b:"8",s:"3 to 5",extra:"Two levels, plus 2 short details under about half of the sub-points."}
};
var LANGS={
  both:"Every line: the English term (American spelling), then \" | \", then the German translation with correct German capitalization.",
  en:"All labels are in English (American spelling). No translations and no \"|\".",
  de:"All labels are in German. No translations and no \"|\"."
};

function buildPrompt(topic,o){
  var sz=SIZES[o.size]||SIZES.s,lang=LANGS[o.lang]||LANGS.both,two=o.lang!=="en"&&o.lang!=="de",t=two?" | German":"";
  topic=String(topic||"").replace(/\s+/g," ").trim();
  var src=(o.src&&o.src.text&&window.SourceUpload)?window.SourceUpload.promptBlock(o.src):"";
  if(!topic)topic=src?"The main subject of the SOURCE MATERIAL at the end of this prompt.":"[HIER DEIN THEMA EINFÜGEN]";
  else if(src)topic+="\n(Base the mind map on the SOURCE MATERIAL at the end of this prompt.)";
  return ""+
"TASK\n"+
"Create the content of a mind map about the topic below as a plain text outline. I will paste your answer into a tool that draws the mind map. Do not draw anything, do not create a file or an image.\n\n"+
"TOPIC\n"+topic+"\n\n"+
"AUDIENCE\n"+
"German-speaking learners of English for IT, business or general purposes. Use clear, practical vocabulary, and keep every technical statement accurate.\n\n"+
"CONTENT\n"+
"- Exactly "+sz.b+" main branches, each with "+sz.s+" sub-points. "+sz.extra+"\n"+
"- Cover the topic logically: what it is, how it works, parts or types, uses and examples, advantages and disadvantages, risks or problems, related ideas. Adapt the branches to the topic.\n"+
"- "+lang+"\n"+
"- Every label is short: 1 to 4 words, no sentences, no duplicates, no vague filler.\n"+
"- Prefer real technical terms and natural collocations that learners can reuse when speaking.\n"+
"- Check spelling"+(two?" and translations":"")+" before you answer.\n\n"+
"FORMAT\n"+
"Answer with ONE code block and nothing else: no introduction, no comments. Use exactly this structure:\n"+
"```\n"+
"MINDMAP: Topic\n"+
"# Main branch"+t+"\n"+
"- Sub-point"+t+"\n"+
"  - Detail"+t+"\n"+
"- Sub-point"+t+"\n"+
"# Main branch"+t+"\n"+
"- Sub-point"+t+"\n"+
"```\n"+
"Main branches start with \"# \", sub-points with \"- \", details with two spaces and \"- \". No bold text, no numbering, no other symbols."+(src?"\n\n"+src:"");
}

/* ---------- Antwort der KI lesen ---------- */
function clean(x){return String(x).replace(/<br\s*\/?>/gi," ").replace(/\*\*|`/g,"").replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/\\([|*_#-])/g,"$1").replace(/\s+/g," ").trim();}
function node(raw){var p=clean(raw).split(/\s*\|\s*/),en=p[0].replace(/:$/,""),de=(p[1]||"").replace(/:$/,"");if(de.toLowerCase()===en.toLowerCase())de="";return {en:en.slice(0,160),de:de.slice(0,160),kids:[]};}
function fail(m){var e=new Error(m);e.own=true;return e;}
function parse(text){
  text=String(text||"").replace(/\r/g,"").replace(/[\u00a0\u2007\u202f]/g," ");
  if(!text.trim())throw fail("Das Feld ist noch leer. Füge hier zuerst die Antwort der KI ein.");
  if(/^\s*TASK\s*\n/.test(text)&&/\nFORMAT\s*\n/.test(text))throw fail("Das ist noch der Prompt. Füge ihn in ein KI-Tool ein und kopiere dann die Antwort hierher.");
  var f=text.match(/```[^\n]*\n([\s\S]*?)(?:```|$)/);if(f&&/^\s*(#|[-*+•])/m.test(f[1]))text=f[1];
  var lines=text.split("\n"),title="",list=[],head=0,m,n=0,marked=lines.some(function(l){return /^\s*(#{1,6}\s|[-*+•–]\s|\d+[.)]\s)/.test(l);});
  lines.forEach(function(l){
    l=l.replace(/\t/g,"    ").replace(/^\s*>\s?/,"");
    if(!l.trim()||/^\s*```/.test(l)||/^\s*([-*_])(\s*\1){2,}\s*$/.test(l))return;
    if((m=l.match(/^[\s*#_]*(?:MINDMAP|MIND MAP)\s*:\s*(.+)$/i))){title=clean(m[1]);return;}
    if((m=l.match(/^\s*(#{1,6})\s+(.+)$/))){head=m[1].length;list.push({d:head*1000,x:node(m[2])});}
    else if((m=l.match(/^(\s*)(?:[-*+•–]|\d+[.)])\s+(.+)$/)))list.push({d:head*1000+m[1].length+1,x:node(m[2])});
    else if(!marked){m=l.match(/^(\s*)(.+)$/);list.push({d:m[1].length+1,x:node(m[2])});}
  });
  list=list.filter(function(i){return i.x.en;}).slice(0,400);
  var root={en:title,de:"",kids:[]},st=[{d:0,x:root}];
  list.forEach(function(i){while(st.length>1&&st[st.length-1].d>=i.d)st.pop();st[st.length-1].x.kids.push(i.x);st.push(i);n++;});
  /* Überschrift der Mindmap steht als einziger oberster Punkt in der Liste */
  if(root.kids.length===1&&root.kids[0].kids.length>1){var o=root.kids[0];if(!title){root.en=o.en;root.de=o.de;}root.kids=o.kids;n--;}
  if(root.en.indexOf("|")>-1){m=node(root.en);root.en=m.en;root.de=m.de;}
  if(root.kids.length<2||n<4)throw fail("Ich finde keine Gliederung mit Ästen. Kopiere die ganze Antwort, am besten mit dem Kopieren-Knopf am Textblock der KI.");
  root.n=n;return root;
}

var EXAMPLE="MINDMAP: Firewall\n# Purpose | Zweck\n- control network traffic | Netzwerkverkehr kontrollieren\n- block unauthorized access | unbefugten Zugriff blockieren\n- separate network zones | Netzwerkzonen trennen\n- log suspicious activity | verdächtige Aktivitäten protokollieren\n# Types | Arten\n- packet filter | Paketfilter\n- stateful firewall | zustandsorientierte Firewall\n- application gateway | Anwendungs-Gateway\n- next-generation firewall | Next-Generation-Firewall\n# Rules | Regeln\n- source address | Quelladresse\n- destination address | Zieladresse\n- port number | Portnummer\n- action | Aktion\n  - allow | erlauben\n  - deny | verweigern\n# Placement | Platzierung\n- network perimeter | Netzwerkgrenze\n- demilitarized zone | demilitarisierte Zone\n- host-based firewall | hostbasierte Firewall\n- cloud firewall | Cloud-Firewall\n# Maintenance | Wartung\n- review rules regularly | Regeln regelmäßig prüfen\n- install firmware updates | Firmware-Updates installieren\n- analyze log files | Protokolldateien auswerten\n- document rule changes | Regeländerungen dokumentieren\n# Limits | Grenzen\n- encrypted traffic | verschlüsselter Datenverkehr\n- insider threats | Bedrohungen von innen\n- phishing e-mails | Phishing-E-Mails\n- misconfigured rules | falsch konfigurierte Regeln";

/* ---------- Mindmap als ganze Seite ---------- */
var KEY="gwMind1",HASH="#mindmap?karte";
/* je Ast eine Farbe: hell für den dunklen Bildschirm, kräftig für Bild und Druck */
var COL=["#4FD8EC","#FFB454","#9BE37A","#FF8FB1","#B9A2FF","#FFE066","#6FB2FF","#FF9C7A","#5FE3B5","#E59BF0"],INK=["#007E90","#B35F00","#3B7F1F","#C2185B","#6A45C9","#8A6D00","#1D5FB8","#C2411C","#0B7A55","#9427A3"];
function duck(t,ctx){return "https://duck.ai/?q="+encodeURIComponent('Erkläre den Begriff "'+t+'" (Thema: '+ctx+') kurz und verständlich, zuerst auf Englisch und danach auf Deutsch, jeweils auf dem Sprachniveau A2–B1. Verwende einfache Sätze, bleibe fachlich korrekt und gib in jeder Sprache einen kurzen Beispielsatz.');}
function wrap(t){var out=[],l="";t.split(" ").forEach(function(w){if(l&&(l+" "+w).length>38){out.push(l);l=w;}else l=l?l+" "+w:w;});out.push(l);return out;}
var CSS="#mmFull{position:fixed;inset:0;z-index:7000;display:flex;flex-direction:column;background:#0A0F14;color:#E8F0F5;font-family:var(--body,Outfit,system-ui,sans-serif)}#mmFull[hidden]{display:none}"
+"#mmFull .mk-top{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;padding:10px 72px 10px 16px;border-bottom:1px solid var(--accent,#00B2CA);background:#0E1722}"
+"#mmFull h2{margin:0 10px 0 0;font-size:22px;line-height:1.25;color:#fff;overflow-wrap:anywhere}"
+"#mmFull button{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:7px 14px;border-radius:10px;border:1px solid #35506A;background:#17232F;color:#E8F0F5;font:500 15px/1.2 var(--body,Outfit,system-ui,sans-serif);cursor:pointer}"
+"#mmFull button:hover,#mmFull button[aria-pressed=true]{border-color:var(--accent,#00B2CA);color:var(--accent,#00B2CA)}#mmFull :focus-visible{outline:3px solid #fff;outline-offset:2px}"
+"#mmFull .mk-x{position:absolute;top:9px;right:14px;width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #E8F0F5;background:#0b131b;color:#fff}#mmFull .mk-x:hover{background:#E5484D;border-color:#fff;color:#fff}#mmFull .mk-x svg{width:20px;height:20px}"
+"#mmFull .mk-tip{padding:7px 16px;font-size:15px;line-height:1.4;color:#B4C6D3}"
+"#mmFull .mk-box{flex:1;min-height:0;position:relative}#mmFull svg.markmap{display:block;width:100%;height:100%;touch-action:none;cursor:grab;--markmap-font:500 17px/23px var(--body,Outfit,system-ui,sans-serif);--markmap-text-color:#E8F0F5;--markmap-circle-open-bg:#0A0F14}"
+"#mmFull .markmap-foreign>div>div{white-space:nowrap}#mmFull .markmap-foreign,#mmFull .markmap-foreign>div{pointer-events:none}#mmFull .markmap-foreign>div>div{pointer-events:auto}"
+"#mmFull .mk-b{cursor:pointer;color:#fff;font-weight:600}#mmFull .mk-r{font-size:24px;line-height:31px;font-weight:700}#mmFull .markmap-foreign a{color:#E8F0F5;text-decoration:none}#mmFull .markmap-foreign a:hover{color:#fff;text-decoration:underline;text-underline-offset:3px}"
+"#mmFull .mk-de{color:#A9BDCB;font-weight:400;font-size:.94em}#mmFull:not(.de) .mk-de{display:none}"
+"@media(max-width:720px){#mmFull .mk-top{padding:8px 64px 8px 10px;gap:6px}#mmFull h2{width:100%;font-size:19px;line-height:1.3;min-height:36px}#mmFull button{padding:6px 11px;font-size:14px}#mmFull .mk-tip{padding:6px 10px;font-size:14px}#mmFull .mk-more{display:none}}";
var box=null,mm=null,map=null,shown="",last=null,run=0;
function ss(v){try{if(v===undefined)return sessionStorage.getItem(KEY)||"";sessionStorage.setItem(KEY,v);}catch(e){}return "";}
function narrow(){return window.innerWidth<=720;}
function data(){
  var id=0;
  function go(x,c,lv){
    var me=++id,kids=x.kids.map(function(k,i){return go(k,lv?c:i,lv+1);}),l=wrap(x.en).map(esc).join("<br>"),de=x.de?'<span class="mk-de" lang="de"> = '+esc(x.de)+'</span>':"";
    return {content:(kids.length?'<span class="mk-b'+(lv?"":" mk-r")+'" role="button" tabindex="0">'+l+de+'</span>':'<a href="'+esc(duck(x.en,map.en))+'" target="_blank" rel="noopener">'+l+de+'</a>'),children:kids,payload:{me:me,c:c,lv:lv,x:x}};
  }
  return go(map,0,0);
}
function each(f){(function w(n){f(n);n.children.forEach(w);})(mm.state.data);}
function aria(){box.querySelectorAll("g.markmap-node").forEach(function(g){var b=g.querySelector(".mk-b"),d=g.__data__;if(b&&d)b.setAttribute("aria-expanded",d.payload.fold?"false":"true");});}
function T(){return window.GWMarkmap.zoomTransform(mm.svg.node());}
/* nach dem Aufklappen: am Computer alles zeigen, wenn etwas hinausragt; am Handy den angetippten Ast nach links holen */
function look(n){
  var t=T(),r=mm.state.rect,b=mm.svg.node().getBoundingClientRect();
  if(narrow()&&n&&!n.payload.fold){var k=Math.max(.8,t.k),q=n.state.rect;return mm.transition(mm.svg).call(mm.zoom.transform,window.GWMarkmap.zoomIdentity.translate(14-q.x*k,b.height/2-(q.y+q.height/2)*k).scale(k));}
  if(r.x1*t.k+t.x<0||r.y1*t.k+t.y<0||r.x2*t.k+t.x>b.width||r.y2*t.k+t.y>b.height)mm.fit();
}
function fold(f){each(function(n){if(n.children.length)n.payload=Object.assign({},n.payload,{fold:f(n)?1:0});});return mm.renderData().then(function(){aria();return mm.fit();});}
function build(){
  if(box)return;
  var s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
  box=document.createElement("div");box.id="mmFull";box.hidden=true;box.setAttribute("role","dialog");box.setAttribute("aria-modal","true");box.setAttribute("aria-labelledby","mkTitle");
  box.innerHTML='<div class="mk-top"><h2 id="mkTitle"></h2><button type="button" data-k="open">Alles aufklappen</button><button type="button" data-k="shut">Alles zuklappen</button><button type="button" data-k="de" aria-pressed="false">Deutsch zeigen</button><button type="button" data-k="fit">Einpassen</button><button type="button" data-k="out" aria-label="Kleiner">−</button><button type="button" data-k="in" aria-label="Größer">+</button><button type="button" data-k="png">Bild speichern</button><button type="button" data-k="print">Drucken / PDF</button><button type="button" data-k="full">Vollbild</button>'
  +'<button type="button" class="mk-x" data-k="x" aria-label="Mindmap schließen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>'
  +'<div class="mk-tip" role="status">Ast anklicken: auf- und zuklappen. Begriff anklicken: Duck.ai erklärt ihn. <span class="mk-more">Ziehen verschiebt, Mausrad oder zwei Finger vergrößern.</span></div><div class="mk-box"></div>';
  document.body.appendChild(box);
  box.addEventListener("click",function(e){
    var b=e.target.closest("[data-k]"),n=e.target.closest(".mk-b");
    if(n)return void tap(n);
    if(!b||!mm)return;
    switch(b.getAttribute("data-k")){
      case "x": close();break;
      case "open": fold(function(){return false;});break;
      case "shut": fold(function(n){return n.payload.lv>0;});break;
      case "fit": mm.fit(1.6);break;
      case "in": mm.rescale(1.3);break;
      case "out": mm.rescale(1/1.3);break;
      case "de": german(!box.classList.contains("de"));setTimeout(function(){if(mm)look();},700);break;
      case "png": canvas().toBlob(function(f){var a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="mindmap-"+(map.en.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"thema")+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);});break;
      case "print": print();break;
      case "full": if(document.fullscreenElement)document.exitFullscreen();else if(box.requestFullscreen)box.requestFullscreen().catch(function(){});break;
    }
  });
  box.addEventListener("keydown",function(e){
    if(e.key==="Escape"){e.preventDefault();close();return;}
    if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("mk-b")){e.preventDefault();tap(e.target);return;}
    if(e.key==="Tab"){var l=[].filter.call(box.querySelectorAll("button,a[href],.mk-b"),function(x){return x.getClientRects().length;}),a=l[0],z=l[l.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
  });
  document.addEventListener("fullscreenchange",function(){var f=document.fullscreenElement===box;box.querySelector("[data-k=full]").textContent=f?"Vollbild beenden":"Vollbild";setTimeout(function(){if(mm)mm.fit();},150);});
  if(!box.requestFullscreen)box.querySelector("[data-k=full]").hidden=true;
  window.addEventListener("resize",function(){if(mm&&!box.hidden){clearTimeout(run);run=setTimeout(function(){if(mm&&!narrow())mm.fit();},200);}});
}
function tap(el){var g=el.closest("g.markmap-node");if(g&&g.__data__)mm.toggleNode(g.__data__);}
function german(on){box.classList.toggle("de",on);var b=box.querySelector("[data-k=de]");b.setAttribute("aria-pressed",on?"true":"false");b.textContent=on?"Deutsch ausblenden":"Deutsch zeigen";}
function open(text){
  if(shown===text&&box&&!box.hidden)return;
  map=parse(text);if(!map.en)map.en=(((document.getElementById("mmTopic")||{}).value)||"").trim()||"Mindmap";build();shown=text;last=document.activeElement;
  var K=window.GWMarkmap,h=box.querySelector(".mk-box"),still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
  if(mm){mm.destroy();mm=null;}
  h.innerHTML='<svg id="mkSvg" aria-label="Mindmap"></svg>';
  document.getElementById("mkTitle").textContent=map.en||"Mindmap";
  var hasDe=false;(function w(x){if(x.de)hasDe=true;x.kids.forEach(w);})(map);box.querySelector("[data-k=de]").hidden=!hasDe;german(false);
  box.hidden=false;document.documentElement.style.overflow="hidden";
  mm=new K.Markmap(h.firstChild,{duration:still?0:350,maxWidth:0,spacingHorizontal:70,spacingVertical:4,paddingX:9,fitRatio:.93,maxInitialScale:1.6,initialExpandLevel:narrow()?2:-1,color:function(n){return n.payload.lv?COL[n.payload.c%COL.length]:"#E8F0F5";},lineWidth:function(n){return n.payload.lv<2?3.5:2;}});
  var tg=mm.toggleNode.bind(mm);mm.toggleNode=function(n,r){return tg(n,r).then(function(){aria();look(n);});};
  var me=mm;
  mm.setData(data()).then(function(){
    if(mm!==me)return;aria();
    /* große Mindmap: lieber mit lesbaren Hauptästen beginnen als mit winziger Schrift */
    var r=mm.state.rect,b=mm.svg.node().getBoundingClientRect();
    if(Math.min(b.width/(r.x2-r.x1),b.height/(r.y2-r.y1))<.7&&!narrow())return fold(function(n){return n.payload.lv>0;});
    return mm.fit();
  });
  box.querySelector(".mk-x").focus({preventScroll:true});
}
function hide(){
  if(!box||box.hidden)return;
  if(document.fullscreenElement===box)document.exitFullscreen().catch(function(){});
  box.hidden=true;document.documentElement.style.overflow="";shown="";if(mm){mm.destroy();mm=null;}
  var b=document.getElementById("mmBuild");if(b&&location.hash.indexOf("#mindmap")===0)setTimeout(function(){b.scrollIntoView({block:"center"});b.focus({preventScroll:true});},60);
}
var pushed=false;
function start(text){parse(text);ss(text);if(location.hash===HASH)sync();else{pushed=true;location.hash=HASH.slice(1);}}
function close(){if(pushed){pushed=false;history.back();}else{location.replace("#mindmap");}}
function sync(){
  var t=location.hash===HASH?ss():"";
  if(!t){hide();return;}
  try{open(t);}catch(e){hide();}
}

/* Bild: zeichnet genau den aufgeklappten Stand, dunkle Schrift auf Weiß */
function canvas(){
  var r=mm.state.rect,P=40,F=34,w=r.x2-r.x1+P*2,h=r.y2-r.y1+P*2+F,k=Math.min(3,Math.sqrt(3e7/(w*h)),12000/w,12000/h),c=document.createElement("canvas"),g=c.getContext("2d"),de=box.classList.contains("de"),fam=getComputedStyle(box).fontFamily;
  c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);g.scale(k,k);g.fillStyle="#fff";g.fillRect(0,0,w,h);g.translate(P-r.x1,P-r.y1);g.lineCap="round";g.textBaseline="middle";
  function lw(n){return n.payload.lv<2?3.5:2;}
  function ink(n){return n.payload.lv?INK[n.payload.c%INK.length]:"#1C2B36";}
  (function draw(n){
    var a=n.state.rect,x=n.payload.x,lv=n.payload.lv,y=a.y+a.height+lw(n)/2,sz=lv?17:24,lh=lv?23:31,L=wrap(x.en),open=!n.payload.fold;
    if(open)n.children.forEach(function(m){var b=m.state.rect,x1=a.x+a.width,x2=b.x,y2=b.y+b.height+lw(m)/2,mx=(x1+x2)/2;g.strokeStyle=ink(m);g.lineWidth=lw(m);g.beginPath();g.moveTo(x1,y);g.bezierCurveTo(mx,y,mx,y2,x2,y2);g.stroke();draw(m);});
    g.strokeStyle=ink(n);g.lineWidth=lw(n);g.beginPath();g.moveTo(a.x,y);g.lineTo(a.x+a.width,y);g.stroke();
    if(n.children.length){g.beginPath();g.arc(a.x+a.width,y,5.5,0,7);g.fillStyle=open?"#fff":ink(n);g.fill();g.lineWidth=1.5;g.stroke();}
    L.forEach(function(t,i){
      var ty=a.y+lh*(i+.5);g.fillStyle="#14202A";g.font=(lv?n.children.length?600:500:700)+" "+sz+"px "+fam;g.fillText(t,a.x+9,ty);
      if(de&&x.de&&i===L.length-1){var o=g.measureText(t).width;g.fillStyle="#4A5B67";g.font="400 "+sz*.94+"px "+fam;g.fillText(" = "+x.de,a.x+9+o,ty);}
    });
  })(mm.state.data);
  g.fillStyle="#5B6B76";g.font="400 13px "+fam;g.fillText("IT English Learning Gateway · www.englischtraineronline.com",r.x1,r.y2+P+8);
  return c;
}
function print(){
  var c=canvas(),f=document.createElement("iframe"),wide=c.width>=c.height;f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(f);var d=f.contentDocument;d.open();d.write('<!DOCTYPE html><title>Mindmap: '+esc(map.en)+'</title><style>@page{size:A4 '+(wide?"landscape":"portrait")+';margin:10mm}html,body{margin:0;height:100%}img{display:block;margin:auto;max-width:100%;max-height:'+(wide?"188":"275")+'mm}</style><img alt="">');d.close();
  var i=d.querySelector("img");i.onload=function(){f.contentWindow.focus();f.contentWindow.print();setTimeout(function(){f.remove();},60000);};i.src=c.toDataURL("image/png");
}

function init(){
  var root=document.getElementById("xMind");
  if(!root||root.dataset.ready)return;
  root.dataset.ready="1";
  var st={lang:"both",size:"s",src:null};

  function seg(id,opts,cur){return '<div class="seg" id="'+id+'" role="group">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(o[0]===cur)+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
  var lab='style="margin:0 0 4px"';
  root.innerHTML=
  '<h2 class="sec" style="margin-top:0">1. Thema eingeben</h2>'+
  '<div class="search"><svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="mmTopic" type="text" maxlength="80" placeholder="z. B. Firewall, Conditional sentences, Project management …" autocomplete="off" aria-label="Thema für die Mindmap"></div>'+
  '<h2 class="sec">2. Sprache und Umfang wählen</h2>'+
  '<div style="display:flex;flex-wrap:wrap;gap:14px 22px">'+
    '<div><div class="hint" '+lab+'>Sprache der Begriffe</div>'+seg("mmLang",[["both","Englisch + Deutsch"],["en","Englisch"],["de","Deutsch"]],"both")+'</div>'+
    '<div><div class="hint" '+lab+'>Umfang</div>'+seg("mmSize",[["k","Kompakt"],["s","Standard"],["a","Ausführlich"]],"s")+'</div>'+
  '</div>'+
  '<h2 class="sec">3. Prompt kopieren</h2>'+
  '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">'+
    '<button type="button" class="btn key" id="mmCopy" style="min-height:46px;padding:10px 22px;font-size:16px">Prompt kopieren</button>'+
    '<span class="hint" id="mmStatus" role="status" aria-live="polite" style="margin:0"></span>'+
  '</div>'+
  '<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--accent)">Prompt anzeigen</summary>'+
  '<textarea id="mmOut" rows="14" readonly aria-label="Fertiger Prompt" style="width:100%;margin-top:8px;font:13px/1.5 var(--mono,monospace);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></textarea></details>'+
  '<h2 class="sec">4. In dein KI-Tool einfügen</h2>'+
  '<p class="hint" style="margin-top:0">Öffne einen neuen Chat, füge den Prompt ein (Strg+V) und sende ihn ab. Die KI antwortet mit einem Textblock.</p>'+
  '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px">'+
    '<a class="btn key" href="https://duck.ai" target="_blank" rel="noopener">* Duck.ai (kostenlos, ohne Anmeldung)</a>'+
    '<a class="btn" href="https://chatgpt.com/" target="_blank" rel="noopener">ChatGPT</a>'+
    '<a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Claude</a>'+
    '<a class="btn" href="https://copilot.microsoft.com/" target="_blank" rel="noopener">Copilot</a>'+
    '<a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini</a>'+
  '</div>'+
  '<h2 class="sec">5. Antwort der KI hier einfügen</h2>'+
  '<p class="hint" style="margin-top:0">Kopiere die ganze Antwort, am besten mit dem Kopieren-Knopf am Textblock. Nach dem Einfügen öffnet sich deine Mindmap von selbst.</p>'+
  '<textarea id="mmIn" rows="6" spellcheck="false" aria-label="Antwort der KI" placeholder="Hier die Antwort der KI einfügen (Strg+V)" style="width:100%;font:15px/1.5 var(--mono,monospace);padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"></textarea>'+
  '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px">'+
    '<button type="button" class="btn key" id="mmBuild" style="min-height:46px;padding:10px 22px;font-size:16px;cursor:pointer">Mindmap öffnen</button>'+
    '<button type="button" class="btn" id="mmDemo" style="min-height:46px;padding:10px 18px;font-size:15px;cursor:pointer">Beispiel ansehen (ohne KI)</button>'+
    '<span class="hint" id="mmMsg" role="status" aria-live="polite" style="margin:0"></span>'+
  '</div>'+
  '<p class="hint"><b>Tipp:</b> Klappe alle Äste zu und erkläre jeden Ast auf Englisch, bevor du ihn öffnest. KI macht Fehler: Prüfe wichtige Begriffe.</p>'+
  '<p class="hint" style="margin-top:18px;font-size:13px">Darstellung mit <a href="https://github.com/markmap/markmap" target="_blank" rel="noopener">Markmap</a> (MIT-Lizenz).</p>';

  var $=function(id){return document.getElementById(id);};
  function refresh(){$("mmOut").value=buildPrompt($("mmTopic").value,st);}
  function bindSeg(id,key){
    var s=$(id);
    s.addEventListener("click",function(e){
      var b=e.target.closest("button");if(!b)return;
      s.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false");});
      st[key]=b.getAttribute("data-v");refresh();
    });
  }
  bindSeg("mmLang","lang");bindSeg("mmSize","size");
  $("mmTopic").addEventListener("input",refresh);
  $("mmTopic").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();$("mmCopy").click();}});
  var srcW=document.createElement("div");srcW.innerHTML='<h2 class="sec" style="margin-top:28px">Oder: Eigene Datei als Grundlage</h2><div id="mmSrc"></div>';root.appendChild(srcW);
  if(window.SourceUpload)window.SourceUpload.mount($("mmSrc"),{lang:"de",maxChars:18000,onChange:function(r){st.src=r;refresh();}});
  refresh();
  function err(t){var m=$("mmMsg");m.textContent=t;m.style.color="#FF7A8A";}
  function make(t,demo){try{$("mmMsg").textContent="";start(t);if(!demo&&String(t).trim().length>80&&window.GWAkt)window.GWAkt.add("mm-"+window.GWAkt.day(),20,"Mindmap erstellt");}catch(e){if(!e.own)throw e;err(e.message);}}   /* Aktivitäts-Punkte: einmal am Tag, nicht für das Beispiel */
  $("mmBuild").addEventListener("click",function(){make($("mmIn").value);});
  $("mmDemo").addEventListener("click",function(){make(EXAMPLE,true);});
  $("mmIn").addEventListener("paste",function(){setTimeout(function(){make($("mmIn").value);},30);});
  $("mmIn").addEventListener("input",function(){$("mmMsg").textContent="";});
  if(location.hash===HASH&&ss()&&ss()!==EXAMPLE)$("mmIn").value=ss();

  var timer=null;
  function msg(t,err){var s=$("mmStatus");s.textContent=t;s.style.color=err?"#FF7A8A":"var(--ok)";clearTimeout(timer);timer=setTimeout(function(){s.textContent="";},6000);}
  function legacy(){
    var o=$("mmOut"),d=o.closest("details"),was=d.open;d.open=true;
    try{o.focus();o.select();o.setSelectionRange(0,o.value.length);var r=document.execCommand("copy");o.blur();d.open=was;return r;}catch(e){d.open=was;return false;}
  }
  function manual(){var d=$("mmOut").closest("details");d.open=true;$("mmOut").focus();$("mmOut").select();msg("Der Prompt ist unten markiert. Kopiere ihn mit Strg+C (am Handy: lange tippen, „Kopieren“).",true);}
  function ok(){var t=$("mmTopic").value.trim()||(st.src&&st.src.text);msg(t?"Kopiert ✓ Jetzt in dein KI-Tool einfügen.":"Kopiert. Ersetze noch [HIER DEIN THEMA EINFÜGEN] durch dein Thema.");}
  $("mmCopy").addEventListener("click",function(){
    refresh();var p=$("mmOut").value;
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(p).then(ok,function(){if(legacy())ok();else manual();});return;}}catch(e){}
    if(legacy())ok();else manual();
  });
}

if(typeof module!=="undefined"&&module.exports){module.exports={buildPrompt:buildPrompt,parse:parse,EXAMPLE:EXAMPLE};}
else{
  var done=false;
  function go(){if(!done&&location.hash.slice(1).split("?")[0]==="mindmap"){done=true;init();}}
  window.addEventListener("hashchange",function(){go();sync();});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){go();sync();});else{go();sync();}
}
})();
