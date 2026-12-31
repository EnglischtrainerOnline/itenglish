/* Lesson task timer: a bar docked to the bottom of the window. Same file in every Gateway artifact.
   Hidden until the mouse reaches the bottom edge of the window or the clock tab (bottom centre, rising from the bottom edge like the
   menu tabs hang from the top edge; next to it the trophy tab of rangliste.js); it goes away again when the
   mouse leaves it. The tick box "Fixieren" locks it so that it always shows. On touch screens a tap on the clock tab opens it, a tap elsewhere closes it.
   Both tabs are 40px high so that they end below the page footers; in the corners they lay over the footer links in narrow windows.
   The time is kept in localStorage (ltRun1) and shared by all windows of the same page address. The lock is kept per window
   (sessionStorage ltPin1); a new window starts with the last choice (localStorage ltPin1).
   --lt-h on <html> = height of the bar while it is visible. Class lt-on = locked: only then the page, posters and frames make room for it;
   a bar that is only there for the mouse lies over the page, so nothing jumps.
   Looks and works the same on every site: full width, own font (lesson-timer-600/700.woff2 = Outfit), designs and colours from lesson-themes.js,
   which this file loads if the page has not done so. Accent colour: --th-a from lesson-themes.js.
   Other scripts: window.LessonTimer = {shown,show,state,set}, where shown/show mean locked; events lt:change and lt:show on window. */
(function(){
"use strict";
if(window.LessonTimer) return;
var DIR=((document.currentScript&&document.currentScript.src)||"").replace(/[^\/]*$/,"");   /* folder of this file: fonts and lesson-themes.js lie next to it */
var R=document.documentElement, KEY="ltRun1", VIS="ltPin1", MAX=359999000;
/* S.end = clock time of the end while running; S.left = ms left while paused; S.set = length that Reset returns to */
var S={set:6e5,left:6e5,end:0}, shown=false, peek=false, ended=false;   /* shown = locked, peek = visible for the mouse only */
function load(t){ try{ var o=JSON.parse(t||"null"); if(o&&o.set>=0&&o.left>=0&&o.end>=0){ S={set:+o.set,left:+o.left,end:+o.end}; if(S.end&&S.end<Date.now()-36e5) S={set:S.set,left:S.set,end:0}; } }catch(e){} }
try{ load(localStorage.getItem(KEY)); shown=(sessionStorage.getItem(VIS)||localStorage.getItem(VIS))==="1"; }catch(e){}
function left(){ return S.end?Math.max(0,S.end-Date.now()):S.left; }
function two(n){ return (n<10?"0":"")+n; }
function fmt(ms){ var s=Math.ceil(ms/1000), h=Math.floor(s/3600), m=Math.floor(s/60)%60; return (h?h+":"+two(m):two(m))+":"+two(s%60); }
function parse(v){ var a=v.trim().split(/[:.,\s]+/); if(!a[0]||a.length>3||a.some(function(x){ return !/^\d{1,4}$/.test(x); })) return null; a=a.map(Number); var s=a.length===1?a[0]*60:a.length===2?a[0]*60+a[1]:a[0]*3600+a[1]*60+a[2]; return Math.min(MAX,s*1000); }

/* accent colour of the Gateway: its CSS token, otherwise the lettering in its icon */
var cs=getComputedStyle(R), acc=(cs.getPropertyValue("--accent")||cs.getPropertyValue("--cyan")).trim();
if(!acc){ var ic=document.querySelector('link[rel~=icon]'), m=ic&&decodeURIComponent(ic.getAttribute("href")||"").match(/#[0-9a-f]{6}/gi); acc=m?m[m.length-1]:"#00B2CA"; }

var css=document.createElement("style"); css.dataset.nt="1"; css.textContent=
'@font-face{font-family:"Lesson Timer";font-weight:400 600;font-display:swap;src:url('+DIR+'lesson-timer-600.woff2) format("woff2")}@font-face{font-family:"Lesson Timer";font-weight:700;font-display:swap;src:url('+DIR+'lesson-timer-700.woff2) format("woff2")}'+
'.lt{--la:'+acc+';--ltf:"Lesson Timer",Outfit,system-ui,sans-serif;font-family:var(--ltf);font-style:normal;letter-spacing:normal;text-transform:none;line-height:1.4;color:#fff;color-scheme:dark;box-sizing:border-box}.lt *{box-sizing:border-box;letter-spacing:normal;text-transform:none}.lt[hidden]{display:none!important}'+
'.lt-tab{position:fixed;left:calc(50% - 50px);bottom:0;z-index:45;width:46px;height:calc(40px + env(safe-area-inset-bottom));margin:0;padding:0 0 env(safe-area-inset-bottom);display:flex;align-items:center;justify-content:center;border-radius:14px 14px 0 0;border:1.5px solid var(--la);border-bottom:0;background:#111923;color:var(--la);cursor:pointer;box-shadow:0 -4px 18px #0007}.lt-tab:hover{background:#1d2b38}.lt-tab svg{width:23px;height:23px}body:not(:has(.rl-tab)) .lt-tab{left:calc(50% - 23px)}'+
'.lt-bar{position:fixed;left:0;right:0;bottom:0;top:auto;z-index:99995;width:100%;max-width:none;height:auto;margin:0;border:0;border-top:2px solid var(--la);background:color-mix(in srgb,var(--la) 16%,#0A0F14);padding:8px max(16px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px;overflow:hidden}'+
'.lt-bar:before{content:"";position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--la);transform-origin:0 0;transform:scaleX(var(--p,1));pointer-events:none}'+
'.lt-bar>*{position:relative}'+
'input.lt-t.lt-t{width:5.1ch;flex:none;margin:0 0 0 -4px;padding:0 4px;border:0;border-radius:8px;background:none;color:#fff;font:700 clamp(40px,min(9vw,8vh),84px)/1.1 var(--ltf);font-variant-numeric:tabular-nums;letter-spacing:-.01em;cursor:text}input.lt-t.lt-t.h{width:7.2ch}input.lt-t.lt-t:hover{background:#ffffff14}input.lt-t.lt-t:focus{outline:2px solid var(--la);background:#111923}'+
'.lt-t,.lt-g{text-shadow:0 0 6px #0A0F14,0 0 3px #0A0F14}.lt-msg{display:none;margin-right:0;font-weight:600;font-size:clamp(18px,3vw,34px)}.lt-end .lt-msg{display:block}.lt-end:before{height:100%;background:color-mix(in srgb,var(--la) 55%,#0A0F14);animation:ltF 1.2s ease-in-out 8;opacity:.3;transform:none}@keyframes ltF{50%{opacity:.75}}'+
'.lt-c{display:flex;flex:1 1 0;min-width:min(100%,640px);flex-wrap:wrap;align-items:center;gap:6px 10px;transition:opacity .3s}.lt-g{display:flex;flex:1 1 auto;align-items:center;gap:4px;font-size:14px;color:#e6eff4}.lt-g>span{flex:none;padding:3px 7px;border-radius:7px;background:#0A0F14a6}'+
'button.lt-b.lt-b{flex:1 1 44px;min-width:44px;min-height:44px;margin:0;padding:0 8px;border-radius:10px;border:1px solid #2E4456;background:color-mix(in srgb,var(--la) 9%,#121b25);text-shadow:none;color:#fff;font:600 16px/1 var(--ltf);cursor:pointer;touch-action:manipulation}button.lt-b.lt-b:hover{border-color:var(--la)}button.lt-b.lt-b.go{min-width:76px;border-color:var(--la);box-shadow:inset 0 0 0 1px var(--la)}.lt :focus-visible,.lt-tab:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
'.lt-zone{position:fixed;left:0;right:0;bottom:0;height:14px;z-index:99994;clip-path:polygon(0 0,calc(50% - 58px) 0,calc(50% - 58px) 100%,calc(50% + 58px) 100%,calc(50% + 58px) 0,100% 0,100% 100%,0 100%)}@media(hover:none){.lt-zone{display:none}}.lt-bar.lt-in{box-shadow:0 -8px 28px #0009;animation:ltIn .18s ease-out}@keyframes ltIn{from{transform:translateY(100%)}}'+
'.lt-pin{flex:1 0 auto;min-height:44px;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 10px;border-radius:10px;border:1px solid #2E4456;background:color-mix(in srgb,var(--la) 9%,#121b25);text-shadow:none;color:#fff;font:600 15px/1 var(--ltf);cursor:pointer;white-space:nowrap}.lt-pin:hover,.lt-pin:has(:checked){border-color:var(--la)}.lt-pin input{appearance:auto;flex:none;width:20px;height:20px;margin:0;accent-color:var(--la);cursor:pointer}'+
'.lt-pin svg{display:none;width:18px;height:18px;flex:none}@media(min-width:1100px) and (max-width:1420px){.lt-pin{padding:0 5px;gap:3px}.lt-pin span{display:none}.lt-pin svg{display:block}}'+
'.lt-pill{position:fixed;inset:auto auto 14px 14px;z-index:99996;margin:0;padding:4px 14px;border:1.5px solid var(--la);border-radius:12px;background:#0A0F14e6;font-weight:700;font-size:28px;line-height:1.25;font-variant-numeric:tabular-nums;pointer-events:none}.lt-pill.lt-end{color:var(--la)}'+
/* the page makes room for the bar */
'body{padding-bottom:var(--tab-pad,0px)}html.lt-on body{padding-bottom:calc(var(--lt-h) + var(--tab-pad,0px))}html.lt-on #f{height:calc(100vh - var(--lt-h))!important;height:calc(100dvh - var(--lt-h))!important}html.lt-on body:has(>#f){padding-bottom:0}'+
'html.lt-on .toTopBtn{bottom:calc(var(--lt-h) + 14px)}html.lt-on .an-full{bottom:var(--lt-h)}'+
/* a poster is open: no round button, and the bar shows only the time while the mouse rests */
'html:has(.an-full) .lt-tab{display:none}html:has(.an-full.idle) .lt-c:not(:focus-within):not(:hover){opacity:0}html:has(.an-full.idle) .lt-bar:not(:hover){cursor:none}'+
'@media(min-width:701px) and (max-width:1700px){.lt-end .lt-msg{width:min-content;line-height:1.05;font-size:22px;text-align:center}}'+
'@media(max-width:700px){.lt-bar{justify-content:center;text-align:center}input.lt-t.lt-t{margin:0;text-align:center}.lt-msg{margin:0}.lt-c{justify-content:center;gap:6px 10px}}'+
'@media print{.lt{display:none!important}body,html.lt-on body{padding-bottom:0}}@media(prefers-reduced-motion:reduce){.lt-end:before,.lt-bar.lt-in{animation:none}}';
document.head.appendChild(css);

function el(tag,cls,html){ var e=document.createElement(tag); e.className="lt "+cls; e.innerHTML=html||""; return e; }
function btn(a,txt,lab){ return '<button type="button" class="lt-b" data-a="'+a+'" aria-label="'+lab+'" title="'+lab+'">'+txt+'</button>'; }
var tab=el("button","lt-tab",'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6M18 6.5l1.5-1.5"/></svg>');
tab.type="button"; tab.title="Timer einblenden"; tab.setAttribute("aria-label","Timer einblenden");
var bar=el("section","lt-bar",'<input class="lt-t" id="ltTime" type="text" inputmode="text" autocomplete="off" spellcheck="false" aria-label="Restzeit, zum Ändern anklicken" title="Anklicken und Zeit eintippen, z. B. 12 oder 7:30"><span class="lt-msg" role="status" lang="en"></span><div class="lt-c">'+
 '<div class="lt-g" role="group" aria-label="Minuten">'+btn("-60","−","1 Minute weniger")+'<span>Min.</span>'+btn("60","+","1 Minute mehr")+'</div>'+
 '<div class="lt-g" role="group" aria-label="Sekunden">'+btn("-10","−","10 Sekunden weniger")+'<span>10 Sek.</span>'+btn("10","+","10 Sekunden mehr")+'</div>'+
 '<div class="lt-g">'+[5,10,15,20,30].map(function(n){ return btn("s"+n,n,"Auf "+n+" Minuten stellen"); }).join("")+'</div>'+
 '<div class="lt-g"><button type="button" class="lt-b go" data-a="go"></button>'+btn("reset","↺","Zurücksetzen")+'<label class="lt-pin" title="Angehakt: Die Leiste bleibt immer sichtbar. Ohne Haken erscheint sie nur, wenn die Maus am unteren Rand ist."><input type="checkbox" id="ltPin" aria-label="Leiste fixieren: immer sichtbar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Fixieren</span></label></div></div>');
bar.setAttribute("aria-label","Timer");
var pill=el("div","lt-pill"); pill.hidden=true;
var zone=el("div","lt-zone"); zone.setAttribute("aria-hidden","true");
var PIN=bar.querySelector("#ltPin");
var T=bar.querySelector(".lt-t"), GO=bar.querySelector(".go"), MSG=bar.querySelector(".lt-msg");

function fire(n){ window.dispatchEvent(new Event(n)); }
function put(e,v){ if(e.textContent!==v) e.textContent=v; }
function draw(){
  var l=left(), t=fmt(l);
  if(document.activeElement!==T&&T.value!==t) T.value=t;
  T.classList.toggle("h",T.value.length>5);
  ended=!!S.end&&l<=0;
  bar.classList.toggle("lt-end",ended); pill.classList.toggle("lt-end",ended);
  put(MSG,ended?"Time’s up!":""); put(pill,t); put(GO,S.end&&!ended?"Pause":"Start");
  bar.style.setProperty("--p",S.set?Math.min(1,l/S.set):0);
}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} draw(); fire("lt:change"); }
function start(ms){ S.end=Date.now()+ms; S.left=ms; }
function set(ms,run){ ms=Math.max(0,Math.min(MAX,ms)); S.set=ms; S.left=ms; S.end=0; if(run&&ms) start(ms); save(); }
function add(ms){
  var l=left(), n=Math.max(0,Math.min(MAX,l+ms)), run=S.end&&!ended;
  if(ended&&ms<0) return;
  S.set=l?Math.max(n,S.set+(n-l)):n; S.left=n;
  if(run||ended) S.end=Date.now()+n;             /* also after the end: +1 minute simply runs on */
  save();
}
function size(){ var on=!bar.hidden; R.classList.toggle("lt-on",on&&shown); R.style.setProperty("--lt-h",on?bar.getBoundingClientRect().height+"px":"0px"); }
/* A quiz or tool in real fullscreen covers everything outside it: there the time shows as a small pill in the top layer. */
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement; }
function layer(){
  var f=fsEl(), small=!!f&&f!==R;
  var vis=shown||peek; tab.hidden=zone.hidden=vis; bar.hidden=!vis; bar.classList.toggle("lt-in",vis&&!shown); PIN.checked=shown; pill.hidden=!(shown&&small);
  if(pill.showPopover){ try{ if(pill.matches(":popover-open")) pill.hidePopover(); if(!pill.hidden){ pill.popover="manual"; pill.showPopover(); } else pill.removeAttribute("popover"); }catch(e){} }
  size(); if(window.GWTabGap) window.GWTabGap();
}
function show(v){ shown=!!v; if(shown) peek=held=false; else if(over) peek=true; try{ sessionStorage.setItem(VIS,shown?"1":"0"); localStorage.setItem(VIS,shown?"1":"0"); }catch(e){} draw(); layer(); fire("lt:show"); }

/* visible for the mouse only. over = mouse is on the bar; held = opened by tap or keyboard, stays until a tap elsewhere or until the focus leaves */
var over=false, held=false, inT=0, outT=0;
function open(h){ clearTimeout(inT); clearTimeout(outT); if(h) held=true; if(shown||peek) return; peek=true; draw(); layer(); }
function busy(){ return over||held||bar.contains(document.activeElement)||!!(window.GWThemes&&GWThemes.opened&&GWThemes.opened()); }
function leave(){ clearTimeout(outT); if(!peek) return; outT=setTimeout(function(){ if(!peek) return; if(busy()){ leave(); return; } peek=false; layer(); },500); }
[zone,tab].forEach(function(z){
  z.addEventListener("pointerenter",function(e){ if(e.pointerType==="touch") return; clearTimeout(inT); inT=setTimeout(function(){ open(); leave(); },120); });
  z.addEventListener("pointerleave",function(){ clearTimeout(inT); });
});
bar.addEventListener("pointerenter",function(e){ if(e.pointerType!=="touch"){ over=true; held=false; } });
bar.addEventListener("pointerleave",function(){ over=false; leave(); });
bar.addEventListener("focusout",function(){ if(!over) setTimeout(function(){ if(!bar.contains(document.activeElement)&&document.hasFocus()&&key){ held=false; leave(); } },0); });
var key=false;                                   /* held was set with the keyboard */
document.addEventListener("pointerdown",function(e){ if(held&&!bar.contains(e.target)&&!tab.contains(e.target)&&!(e.target.closest&&e.target.closest(".th-p"))){ held=false; leave(); } },true);
window.addEventListener("blur",function(){ over=false; held=false; if(document.activeElement===T) T.blur(); leave(); });   /* also a click into the page frame of the other Gateways */
PIN.addEventListener("change",function(){ var m=bar.matches(":hover"); if(!PIN.checked&&!m){ peek=true; held=!key; } show(PIN.checked); if(m) PIN.blur(); leave(); });
tab.addEventListener("click",function(e){ key=!e.detail; open(true); if(key) GO.focus({preventScroll:true}); });
bar.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return; var a=b.dataset.a;
  if(e.detail) b.blur();                         /* mouse click: give the keyboard back to the page */
  if(a==="reset") set(S.set,false);
  else if(a==="go"){ if(S.end&&!ended){ S.left=left(); S.end=0; } else { var l=ended||!S.left?S.set:S.left; if(!l) return; start(l); } save(); }
  else if(a.charAt(0)==="s") set(+a.slice(1)*6e4,!!S.end&&!ended);
  else add(+a*1000);
});
/* typing a time: 12 = 12 minutes, 7:30, 1:15:00 */
var was="";
T.addEventListener("focus",function(){ was=T.value; T.select(); });
T.addEventListener("blur",function(){ if(T.value!==was){ var v=parse(T.value); if(v!=null) set(v,!!S.end&&!ended); } T.value=""; draw(); });
bar.addEventListener("keydown",function(e){ e.stopPropagation(); if(e.target!==T) return; if(e.key==="Enter") T.blur(); else if(e.key==="Escape"){ T.value=was; T.blur(); } });
window.addEventListener("storage",function(e){ if(e.key===KEY&&e.newValue){ load(e.newValue); draw(); fire("lt:change"); } });
["fullscreenchange","webkitfullscreenchange"].forEach(function(n){ document.addEventListener(n,layer); });
window.addEventListener("resize",size);

document.body.appendChild(zone); document.body.appendChild(tab); document.body.appendChild(bar); document.body.appendChild(pill);
if(window.ResizeObserver) new ResizeObserver(size).observe(bar);
window.LessonTimer={ size:size, shown:function(){ return shown; }, show:show, set:set, state:function(){ return {running:!!S.end&&S.end>Date.now(),end:S.end,left:left(),set:S.set}; } };
draw(); layer(); fire("lt:show"); fire("lt:ready");
/* Room for the tabs at the end of the page (same block in lesson-timer.js and rangliste.js; the first one loaded wins).
   The clock tab and the trophy tab stand at the bottom centre. At the very end of a page they must not lie on footer links or text.
   fit() looks only at what reaches into the last few pixels of the page under the tabs. If something does, the page ends up to about 46px
   lower: an empty block (.gw-tabgap, height --tab-gap) at the end of <body>, or bottom padding (--tab-pad) where <body> is a flex or grid box.
   Pages that already have enough room under their footer get 0. */
if(!window.GWTabGap) window.GWTabGap=(function(){
  var D=document, R=D.documentElement, cur="", t=0, lastS=0, gap=D.createElement("div");
  gap.className="gw-tabgap"; gap.setAttribute("aria-hidden","true");
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=".gw-tabgap{height:var(--tab-gap,0px);margin:0;padding:0;border:0;pointer-events:none}@media print{.gw-tabgap{display:none}}"; D.head.appendChild(st);
  function fit(){
    var B=D.body; if(!B) return;
    var bs=getComputedStyle(B), block=/^(block|flow-root)$/.test(bs.display);
    if(block){ var z=B.lastElementChild; while(z&&z!==gap&&(!z.offsetWidth||/^(fixed|absolute)$/.test(getComputedStyle(z).position))) z=z.previousElementSibling; if(z!==gap) B.appendChild(gap); }   /* keep it the last block of the page */
    else if(gap.parentNode) gap.remove();
    var tabs=[].filter.call(D.querySelectorAll(".lt-tab,.rl-tab,.gwcB"),function(e){ return e.offsetWidth; }), need=0;
    if(tabs.length){
      var x0=1e9, x1=0, h=0; tabs.forEach(function(e){ var r=e.getBoundingClientRect(); x0=Math.min(x0,r.left-6); x1=Math.max(x1,r.right+6); h=Math.max(h,r.height+6); });
      var sy=window.pageYOffset||R.scrollTop||0, H=R.scrollHeight, P=(parseFloat(bs.paddingBottom)||0)+(block?gap.offsetHeight:0), top=H-P-h, low=0, rg=D.createRange();
      var hit=function(r,clip){ var b=Math.min(r.bottom+sy,clip); if(r.width&&r.right>x0&&r.left<x1&&b>top) low=Math.max(low,b); };
      (function walk(p,clip){
        for(var n=p.firstChild;n;n=n.nextSibling){
          if(n.nodeType===3){ if(/\S/.test(n.nodeValue)){ rg.selectNodeContents(n); var q=rg.getClientRects(); for(var i=0;i<q.length;i++) hit(q[i],clip); } continue; }
          if(n.nodeType!==1||n===gap||/^(SCRIPT|STYLE|DIALOG|TEMPLATE|NOSCRIPT)$/.test(n.tagName)||n.classList.contains("lt")||n.classList.contains("rl-tab")||n.classList.contains("gwcB")) continue;
          var r=n.getBoundingClientRect(), s;
          if(!r.width&&!r.height){ if(getComputedStyle(n).display==="contents") walk(n,clip); continue; }
          if(r.bottom+sy<=top) continue;
          s=getComputedStyle(n); if(s.position==="fixed"||s.position==="sticky"||s.visibility==="hidden"||+s.opacity===0) continue;
          if(n.matches("a,button,input,select,textarea,img,svg,canvas,video,iframe")) hit(r,clip);
          else walk(n,s.overflowY==="visible"?clip:Math.min(clip,r.bottom+sy));
        }
      })(B,H-P);
      if(low) need=Math.max(0,Math.min(Math.ceil(h),Math.ceil(h-(H-P-low))));
    }
    var k=(block?"g":"p")+need;
    if(k!==cur){ cur=k; R.style.setProperty("--tab-gap",(block?need:0)+"px"); R.style.setProperty("--tab-pad",(block?0:need)+"px"); }
  }
  function soon(){ clearTimeout(t); t=setTimeout(fit,90); }
  function run(){ soon(); [500,1600,4000].forEach(function(ms){ setTimeout(fit,ms); }); }
  window.addEventListener("load",run); window.addEventListener("hashchange",run); window.addEventListener("resize",soon); window.addEventListener("lt:show",soon);
  window.addEventListener("scroll",function(){ var n=Date.now(); if(n-lastS<400||R.scrollHeight-(window.pageYOffset||R.scrollTop||0)-window.innerHeight>400) return; lastS=n; soon(); },{passive:true});
  run();
  return soon;
})();
window.GWTabGap();
if(!window.GWThemes&&!document.querySelector('script[src*="lesson-themes"]')){ var ls=document.createElement("script"); ls.src=DIR+"lesson-themes.js"; document.body.appendChild(ls); }
setInterval(function(){ if(shown||peek) draw(); },200);
})();
