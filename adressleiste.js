/* Adress- und Suchleiste unter dem Menü, auf jeder Seite (Wunsch von Kip, 31.12.2026). Die Leiste hat zwei Seiten: Knopf links = im Web suchen (DuckDuckGo), Knopf rechts = im Gateway suchen. Eine Datei für alle Teile; geladen von suche.js.
   Eingabe = Suchbegriff: Enter oder der Knopf links sucht im Web (DuckDuckGo) im Such-Tab. Das ist EIN zweiter Tab mit festem Namen (WEBTAB): Jede weitere Suche landet im selben Tab, es entstehen nicht immer neue.
   Geht nur ohne "noopener" (sonst findet der Browser den Tab nicht wieder), wie beim Duck.ai-Tab in suche.js. Die Liste bietet außerdem die Suche im Gateway und Wikipedia (im Gateway-Browser).
   Die Lupe links in der Leiste öffnet die Suche im Gateway (suche.js, auch Strg+K). Sie stand bis 31.12.2026 als Reiter im Menü.
   Eingabe = Adresse: Die Website oder das YouTube-Video öffnet im Mini-Player (miniplayer.js), einem kleinen Fenster, das über der Seite schwebt und offen bleibt. Adressen des Gateways öffnen im selben Tab.
   Der Knopf mit dem Fenster-Symbol rechts im Feld öffnet und schließt den Mini-Player. Der frühere Gateway-Browser (Fenster über der ganzen Seite) ist nur noch Ersatz, falls miniplayer.js fehlt.
   Viele Websites verbieten die Anzeige in fremden Seiten. Bekannte stehen in NOFRAME und öffnen gleich in einem neuen Tab; bei allen anderen steht im Browser der Knopf „Neuer Tab“.
   Neue Website, die sich nicht einbetten lässt: Domain in NOFRAME ergänzen. Es wird nichts gespeichert, was jemand eingibt. Doku: Projektnotiz adressleiste-notes.md */
(function(){
"use strict";
var D=document;
if(window.GWAdresse) return;
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(/[?&]embed=/.test(location.search)) return;
var BASE=D.currentScript?D.currentScript.src.replace(/adressleiste\.js.*$/,""):"";
/* lassen sich nicht einbetten (X-Frame-Options oder frame-ancestors): gleich neuer Tab. Gilt auch für Subdomains. */
var NOFRAME="google.com google.de google.at google.ch youtube.com youtu.be github.com microsoft.com office.com live.com bing.com duckduckgo.com duck.ai linkedin.com facebook.com instagram.com x.com twitter.com reddit.com amazon.com amazon.de netflix.com stackoverflow.com stackexchange.com chatgpt.com openai.com claude.ai anthropic.com mozilla.org apple.com paypal.com gimkit.com quizlet.com wordwall.net gamma.app discord.com discord.gg whatsapp.com tiktok.com twitch.tv spotify.com dropbox.com zoom.us cisco.com heise.de golem.de w3schools.com geeksforgeeks.org tutorialspoint.com cloudflare.com".split(" ");
/* sehen aus wie Adressen, sind aber Fachbegriffe oder Dateinamen (node.js, index.html) */
var NOTLD=" js ts py php html htm css json exe txt pdf md sh cs java cpp sql xml yml yaml conf log ini bat ps1 dll zip csv c h go rb rs kt jar iso img bak tmp cfg ";
var bar,inp,list,msg,act=-1,O=[], win,frame,adr,newtab,hist=[],pos=-1,tm=0;
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
/* Adresse erkennen. Gibt die vollständige https-Adresse zurück oder "" */
function asUrl(s){
  s=String(s).trim(); if(!s||/\s/.test(s)) return "";
  if(/^(asp|vb|ado|ml)\.net$/i.test(s)) return "";
  var u=s; if(!/^https?:\/\//i.test(u)){ if(/^[a-z][a-z0-9+.-]*:/i.test(u)&&!/^[^\/]+:\d+(\/|$)/.test(u)) return ""; u="https://"+u; }
  try{ u=new URL(u); }catch(e){ return ""; }
  var h=u.hostname, p=h.split("."), tld=p[p.length-1];
  if(p.length<2||!/^[a-z]{2,}$/i.test(tld)||/^\d+$/.test(p[0])&&p.length===2) return "";
  if(!/^https?:\/\//i.test(s)&&!/^www\./i.test(s)&&u.pathname==="/"&&!u.search&&NOTLD.indexOf(" "+tld.toLowerCase()+" ")>-1) return "";
  return u.href;
}
function host(u){ try{ return new URL(u).hostname.replace(/^www\./,""); }catch(e){ return u; } }
function blocked(u){ var h=host(u); return NOFRAME.some(function(d){ return h===d||h.slice(-d.length-1)==="."+d; }); }
/* YouTube-Videos laufen im Player von youtube-nocookie.com (wie im Kino) */
function tube(u){ var m=String(u).match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/); return m?"https://www.youtube-nocookie.com/embed/"+m[1]+"?cc_load_policy=1&hl=en":""; }
function wiki(q){ return "https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(q); }
function web(q){ return "https://duckduckgo.com/?q="+encodeURIComponent(q); }
/* Websuche im Such-Tab: derselbe Tab für jede Suche. Ist er geschlossen, öffnet der Browser ihn neu. */
var WEBTAB="gw-websuche";
function search(q){
  var u=web(q), w=null; try{ w=window.open(u,WEBTAB); if(w) w.focus(); }catch(e){}
  say((w?"Die Websuche läuft im Such-Tab (DuckDuckGo). Jede weitere Suche erscheint im selben Tab.":"Dein Browser hat den Such-Tab nicht geöffnet.")+' <a href="'+esc(u)+'" target="'+WEBTAB+'" rel="opener">Zum Such-Tab ↗</a>');
}
function say(h){ clearTimeout(tm); msg.innerHTML=h; msg.hidden=!h; if(h) tm=setTimeout(function(){ msg.hidden=true; msg.innerHTML=""; },12000); }
function tab(u,why){
  var a=D.createElement("a"); a.href=u; a.target="_blank"; a.rel="noopener"; D.body.appendChild(a); a.click(); a.remove();
  say(esc(why)+' Nichts passiert? <a href="'+esc(u)+'" target="_blank" rel="noopener">Hier öffnen ↗</a>');
}
/* eine Adresse öffnen: Gateway im selben Tab, bekannte Verweigerer im neuen Tab, alles andere im Gateway-Browser */
function visit(u,fromWin){
  if(BASE&&u.indexOf(BASE)===0){ location.href=u; if(win&&win.open) win.close(); return; }
  var y=tube(u);
  if(!y&&blocked(u)){ if(fromWin){ adr.value=hist[pos]||""; note(host(u)+" lässt sich nicht einbetten.",u); } else tab(u,host(u)+" lässt sich nicht einbetten und öffnet in einem neuen Tab."); return; }
  show(u,true);
}
function note(t,u){ var n=win.querySelector(".gwaH"); n.innerHTML=esc(t)+' <a href="'+esc(u)+'" target="_blank" rel="noopener">In neuem Tab öffnen ↗</a>'; }
/* Eingabe ausführen: Adresse öffnen oder im Web suchen (Such-Tab) */
function go(raw,fromWin){
  raw=String(raw).trim(); if(!raw) return;
  var u=asUrl(raw); if(u){ visit(u,fromWin); return; }
  search(raw);
}
/* ---------- Gateway-Browser ---------- */
function buildWin(){
  win=D.createElement("dialog"); win.className="gwaW"; win.lang="de"; win.setAttribute("aria-label","Gateway-Browser");
  win.innerHTML='<div class="gwaTb"><button type="button" data-a="b" aria-label="Zurück" title="Zurück" disabled>←</button><button type="button" data-a="f" aria-label="Vorwärts" title="Vorwärts" disabled>→</button><button type="button" data-a="r" aria-label="Neu laden" title="Neu laden">↻</button>'+
    '<form class="gwaAf" autocomplete="off"><input type="text" inputmode="url" aria-label="Adresse oder Suchbegriff" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>'+
    '<a class="gwaN" target="_blank" rel="noopener">Neuer Tab ↗</a><button type="button" class="gwaX" data-a="x" aria-label="Browser schließen" title="Schließen">×</button></div>'+
    '<div class="gwaLd" hidden></div><p class="gwaH"></p><iframe title="Gateway-Browser: angezeigte Website" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation" allow="fullscreen; encrypted-media; picture-in-picture"></iframe>';
  D.body.appendChild(win); frame=win.querySelector("iframe"); adr=win.querySelector("input"); newtab=win.querySelector(".gwaN");
  frame.addEventListener("load",function(){ win.querySelector(".gwaLd").hidden=true; });
  win.querySelector("form").addEventListener("submit",function(e){ e.preventDefault(); go(adr.value,true); });
  win.addEventListener("click",function(e){
    if(e.target===win){ win.close(); return; }
    var b=e.target.closest("button[data-a]"); if(!b) return; var a=b.dataset.a;
    if(a==="x") win.close(); else if(a==="r") show(hist[pos],false); else if(a==="b"&&pos>0){ pos--; show(hist[pos],false); } else if(a==="f"&&pos<hist.length-1){ pos++; show(hist[pos],false); }
  });
  ["keydown","keyup","keypress"].forEach(function(n){ win.addEventListener(n,function(e){ e.stopPropagation(); }); });
  win.addEventListener("close",function(){ frame.removeAttribute("src"); frame.src="about:blank"; if(inp) inp.focus(); });
}
function show(u,push){
  if(window.GWMini&&GWMini.show){ GWMini.show(u); say(""); return; }
  if(!win) buildWin(); if(!win.showModal) { tab(u,"Dein Browser kann das Fenster nicht zeigen."); return; }
  if(push){ hist=hist.slice(0,pos+1); hist.push(u); pos=hist.length-1; }
  var y=tube(u); adr.value=u; newtab.href=u;
  note("Bleibt die Seite leer? Manche Websites lassen sich nicht einbetten. Die Adresse oben ändert sich nicht, wenn du in der Seite Links anklickst.",u);
  win.querySelector('[data-a="b"]').disabled=pos<1; win.querySelector('[data-a="f"]').disabled=pos>=hist.length-1;
  win.querySelector(".gwaLd").hidden=false; frame.src="about:blank"; setTimeout(function(){ frame.src=y||u; },30);
  if(!win.open) win.showModal(); say("");
}
/* ---------- Leiste ---------- */
function options(raw){
  var u=asUrl(raw), o=[]; if(!raw) return o;
  if(u) o.push({k:"u",t:"Adresse öffnen",d:host(u)+(BASE&&u.indexOf(BASE)===0?" · Gateway":tube(u)?" · Video im Mini-Player":blocked(u)?" · neuer Tab ↗":" · im Mini-Player"),u:u});
  var g={k:"g",t:"Im Gateway suchen",d:"Seiten, Themen, Fachbegriffe, Grammatik"}, w={k:"w",t:"Im Web suchen",d:"DuckDuckGo · Such-Tab ↗"};
  if(u) o.push(g,w); else o.push(w,g);
  if(!u) o.push({k:"p",t:"Wikipedia (English)",d:"im Mini-Player"});
  return o;
}
function draw(){
  var raw=inp.value.trim(); O=options(raw); if(act>=O.length) act=-1;
  list.innerHTML=O.map(function(o,i){ return '<li role="option" id="gwaO'+i+'" data-i="'+i+'" aria-selected="'+(i===act)+'"><b>'+esc(o.t)+(o.k==="u"?"":' <q>'+esc(raw.length>40?raw.slice(0,40)+"…":raw)+'</q>')+'</b><span>'+esc(o.d)+'</span></li>'; }).join("");
  var on=O.length>0&&D.activeElement===inp; list.hidden=!on; inp.setAttribute("aria-expanded",String(on));
  if(act>-1) inp.setAttribute("aria-activedescendant","gwaO"+act); else inp.removeAttribute("aria-activedescendant");
}
function pick(i){
  var o=O[i]||O[0], raw=inp.value.trim(); if(!o) return;
  list.hidden=true; inp.setAttribute("aria-expanded","false"); act=-1;
  if(o.k==="u") visit(o.u); else if(o.k==="g"){ if(window.GWSuche) GWSuche.open(raw); } else if(o.k==="w") search(raw); else show(wiki(raw),true);
}
function build(nav){
  bar=D.createElement("div"); bar.className="gwaB"; bar.lang="de"; bar.setAttribute("role","search"); bar.setAttribute("aria-label","Adresse und Suche");
  /* Zwei Funktionen in einer Leiste (Wunsch von Kip, 31.12.2026): links im Web suchen (DuckDuckGo, Such-Tab), rechts im Gateway suchen. Enter = links. */
  bar.innerHTML='<div class="gwaI"><form class="gwaF" autocomplete="off"><button type="submit" class="gwaD" title="Im Web suchen mit DuckDuckGo (Enter). Eine Adresse wird geöffnet." aria-label="Im Web suchen mit DuckDuckGo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.9 2.6 15.1 0 18M12 3c-2.6 2.9-2.6 15.1 0 18"/></svg><span class="gwaL">DuckDuckGo</span><span class="gwaK">Web</span></button>'+
    '<input type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="gwaList" aria-label="Suchbegriff oder Adresse: links im Web suchen, rechts im Gateway" placeholder="Suchbegriff: links im Web, rechts im Gateway" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search">'+
    '<button type="button" class="gwaP" title="Mini-Player: Video oder Website in einem kleinen Fenster" aria-label="Mini-Player öffnen oder schließen" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="12" width="7" height="5" rx="1" fill="currentColor"/></svg></button>'+
    '<button type="button" class="gwaG" title="Im Gateway suchen (Strg+K)" aria-label="Im Gateway suchen" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><span>IT English</span></button></form><ul class="gwaS" id="gwaList" role="listbox" aria-label="Was möchtest du tun?" hidden></ul><p class="gwaM" role="status" hidden></p></div>';
  nav.parentNode.insertBefore(bar,nav.nextSibling);
  inp=bar.querySelector("input"); list=bar.querySelector(".gwaS"); msg=bar.querySelector(".gwaM");
  /* gleiche Breite und Ränder wie das Menü */
  try{ var w=nav.querySelector(".in,.wrap"), cs=w&&getComputedStyle(w), I=bar.firstChild; if(cs){ if(cs.maxWidth!=="none") I.style.maxWidth=cs.maxWidth; I.style.paddingLeft=cs.paddingLeft; I.style.paddingRight=cs.paddingLeft; } }catch(e){}
  bar.querySelector("form").addEventListener("submit",function(e){ e.preventDefault(); if(act>-1) pick(act); else { var raw=inp.value; list.hidden=true; inp.setAttribute("aria-expanded","false"); go(raw); } });
  /* Lupe: Suche im Gateway, mit dem Begriff aus dem Feld; leeres Feld = Themen A–Z */
  bar.querySelector(".gwaG").addEventListener("click",function(){ list.hidden=true; inp.setAttribute("aria-expanded","false"); act=-1; if(window.GWSuche) GWSuche.open(inp.value.trim()); });
  /* Mini-Player öffnen oder schließen; der Knopf zeigt, ob das Fenster offen ist */
  var mp=bar.querySelector(".gwaP");
  function mpSet(){ mp.setAttribute("aria-pressed",String(!!(window.GWMini&&GWMini.isOpen()))); }
  mp.addEventListener("click",function(){ if(window.GWMini&&GWMini.toggle) GWMini.toggle(); mpSet(); });
  D.addEventListener("gw:mini",mpSet); mpSet();
  inp.addEventListener("input",function(){ act=-1; say(""); draw(); });
  inp.addEventListener("focus",draw);
  inp.addEventListener("blur",function(){ setTimeout(function(){ if(D.activeElement!==inp){ list.hidden=true; inp.setAttribute("aria-expanded","false"); } },150); });
  ["keydown","keyup","keypress"].forEach(function(n){ inp.addEventListener(n,function(e){ if(!((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k")) e.stopPropagation(); if(n!=="keydown") return;
    if(e.key==="ArrowDown"&&O.length){ e.preventDefault(); act=(act+1)%O.length; draw(); }
    else if(e.key==="ArrowUp"&&O.length){ e.preventDefault(); act=act<1?O.length-1:act-1; draw(); }
    else if(e.key==="Escape"){ if(!list.hidden){ list.hidden=true; inp.setAttribute("aria-expanded","false"); act=-1; } else inp.blur(); } }); });
  list.addEventListener("mousedown",function(e){ e.preventDefault(); });
  list.addEventListener("click",function(e){ var li=e.target.closest("li"); if(li) pick(+li.dataset.i); });
  function fs(){ bar.hidden=!!D.fullscreenElement; } D.addEventListener("fullscreenchange",fs); fs();
}
var css=D.createElement("style"); css.dataset.nt="1"; css.textContent=
".gwaB{--a:var(--gwa,var(--th-a,#00B2CA));position:relative;z-index:9;margin:0;padding:8px 0;background:rgba(8,13,18,.55);border-bottom:1px solid rgba(120,150,170,.16);color:#E8F0F5;color-scheme:dark;font:500 16px/1.3 Outfit,system-ui,sans-serif;letter-spacing:normal;text-align:left;text-transform:none}.gwaB:focus-within{z-index:19}.gwaB[hidden]{display:none!important}.gwaB *,.gwaW *{box-sizing:border-box}"+
".gwaI{position:relative;box-sizing:border-box;max-width:1180px;margin:0 auto;padding:0 24px}.gwaF{display:flex;align-items:center;gap:8px;height:42px;margin:0;padding:0 5px;border:1px solid #33485a;border-radius:999px;background:#0A0F14}.gwaF:focus-within{border-color:var(--a);box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 22%,transparent)}.gwaF svg{flex:none;width:20px;height:20px;color:var(--a)}"+
".gwaB input,.gwaW input{flex:1;min-width:0;width:100%;height:100%;margin:0;padding:0;border:0;outline:0;background:none;color:#fff;font:500 16px/1.2 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:normal;box-shadow:none;-webkit-appearance:none;appearance:none}.gwaB input::placeholder{color:#8298a8;font-family:Outfit,system-ui,sans-serif}"+
".gwaF .gwaD,.gwaF .gwaG{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;width:auto;height:32px;margin:0;padding:0 14px;border:0;border-radius:999px;background:var(--a);color:#031E24;font:600 15px/1 Outfit,system-ui,sans-serif;letter-spacing:normal;text-transform:none;white-space:nowrap;cursor:pointer;box-shadow:none}.gwaF .gwaD:hover,.gwaF .gwaG:hover{filter:brightness(1.12)}.gwaF .gwaD svg,.gwaF .gwaG svg{width:18px;height:18px;color:inherit}.gwaF .gwaK{display:none}"+
".gwaF .gwaP{flex:none;display:inline-grid;place-items:center;width:32px;height:32px;margin:0;padding:0;border:1px solid #33485a;border-radius:50%;background:none;color:#93A8B8;cursor:pointer;box-shadow:none}.gwaF .gwaP svg{width:18px;height:18px;color:inherit}.gwaF .gwaP:hover{border-color:var(--a);color:var(--a)}.gwaF .gwaP[aria-pressed=true]{border-color:var(--a);color:var(--a);background:color-mix(in srgb,var(--a) 16%,transparent)}"+
".gwaS{position:absolute;left:24px;right:24px;top:calc(100% + 6px);margin:0;padding:6px;list-style:none;border:1px solid var(--a);border-radius:16px;background:#0A0F14;box-shadow:0 18px 50px #000b}.gwaS li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin:0;padding:10px 12px;border-radius:10px;cursor:pointer}.gwaS li:hover,.gwaS li[aria-selected=true]{background:#17232F}.gwaS b{font-weight:600;color:#fff;overflow-wrap:anywhere}.gwaS q{quotes:'„' '“';font-weight:500;color:var(--a)}.gwaS span{margin-left:auto;font-size:14px;color:#93A8B8}"+
".gwaM{margin:8px 4px 0;font-size:15px;color:#b9c9d4}.gwaM[hidden],.gwaS[hidden]{display:none}.gwaM a,.gwaH a{color:var(--a);font-weight:600}"+
".gwaW{--a:var(--gwa,var(--th-a,#00B2CA));position:fixed;inset:0;width:min(1500px,96vw);max-width:100vw;height:92dvh;max-height:100dvh;margin:auto;padding:0;border:1px solid var(--a);border-radius:16px;background:#0A0F14;color:#E8F0F5;color-scheme:dark;font:500 15px/1.35 Outfit,system-ui,sans-serif;letter-spacing:normal;text-align:left;overflow:hidden;box-shadow:0 30px 80px #000c}.gwaW[open]{display:flex;flex-direction:column}.gwaW::backdrop{background:rgba(3,7,11,.78)}"+
".gwaTb{flex:none;display:flex;align-items:center;gap:6px;padding:8px 8px 8px 10px;border-bottom:1px solid #243443}.gwaTb button{flex:none;width:40px;height:40px;margin:0;padding:0;border:0;border-radius:50%;background:none;color:#d6e2ea;font:500 22px/1 system-ui,sans-serif;cursor:pointer;box-shadow:none}.gwaTb button:hover:not(:disabled){background:#17232F;color:#fff}.gwaTb button:disabled{opacity:.35;cursor:default}.gwaTb .gwaX{font-size:28px}"+
".gwaAf{flex:1;min-width:0;height:40px;margin:0;padding:0 14px;border:1px solid #33485a;border-radius:999px;background:#060A0E}.gwaAf:focus-within{border-color:var(--a)}.gwaW input{font-size:15px}.gwaN{flex:none;display:inline-flex;align-items:center;height:40px;padding:0 14px;border:1px solid #33485a;border-radius:999px;color:#E8F0F5;font-weight:600;text-decoration:none;white-space:nowrap}.gwaN:hover{border-color:var(--a)}"+
".gwaLd{flex:none;height:3px;background:linear-gradient(90deg,transparent,var(--a),transparent);background-size:40% 100%;background-repeat:no-repeat;animation:gwaLd 1.1s linear infinite}.gwaLd[hidden]{display:block;visibility:hidden;animation:none}@keyframes gwaLd{from{background-position:-40% 0}to{background-position:140% 0}}"+
".gwaH{flex:none;margin:0;padding:6px 14px 8px;font-size:14px;color:#93A8B8;border-bottom:1px solid #1b2936}.gwaW iframe{flex:1;width:100%;min-height:0;border:0;background:#fff}.gwaB :focus-visible,.gwaW :focus-visible{outline:2px solid #fff;outline-offset:2px}.gwaB input:focus-visible,.gwaW input:focus-visible{outline:0}"+
"@media(max-width:600px){.gwaF{gap:6px}.gwaF .gwaD,.gwaF .gwaG{padding:0 10px;gap:5px;font-size:14px}.gwaF .gwaL{display:none}.gwaF .gwaK{display:inline}.gwaB input::placeholder{font-size:14px}}@media(max-width:380px){.gwaF .gwaD svg,.gwaF .gwaG svg{display:none}.gwaF .gwaP svg{display:block}}"+
"@media(max-width:720px){.gwaB{padding:6px 0}.gwaI{padding:0 12px!important}.gwaS{left:12px;right:12px}.gwaS span{margin-left:0;flex-basis:100%}.gwaW{width:100vw;height:100dvh;border:0;border-radius:0}.gwaN{padding:0 10px;font-size:0}.gwaN::after{content:'↗';font-size:20px}.gwaTb{gap:2px;padding-left:4px}.gwaTb button{width:36px}}"+
"@media(prefers-reduced-motion:reduce){.gwaLd{animation:none}}@media print{.gwaB,.gwaW{display:none!important}}";
D.head.appendChild(css);
function init(){ if(bar) return; var nav=D.querySelector("nav.site,nav.gnav"); if(nav) build(nav); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
window.GWAdresse={open:function(u){ var a=asUrl(u); if(a) visit(a); },asUrl:asUrl,blocked:blocked,search:search};
})();
