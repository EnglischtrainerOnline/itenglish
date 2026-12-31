/* Kopfzeile unter der Adress- und Suchleiste, auf jeder Seite: Website, Lebenslauf, LinkedIn links; „Farben“ und „Gateways“ rechts (Wunsch von Kip, 31.12.2026).
   NICHT VON HAND ÄNDERN: Diese Datei entsteht aus der Startseite (index.html) mit  python3 tools/build_kopfzeile.py
   Die Startseite hat die Zeile fest im Text; alle anderen Seiten bekommen sie hier. Geladen von suche.js. Doku: Projektnotiz kopfzeile-notes.md */
(function(){
"use strict";
var D=document;
if(window.GWKopf) return; window.GWKopf=1;
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(/[?&]embed=/.test(location.search)) return;
var HTML="<div class=\"gwkI\"><div class=\"gwkR\"><span class=\"eto\"><span class=\"ico\" aria-hidden=\"true\"><svg viewBox=\"2.5 2.5 19 19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20h8M12 16.5V20\"/><\/svg><\/span><b><a class=\"site\" href=\"https://www.englischtraineronline.com\" target=\"_blank\" rel=\"noopener\">www.englischtraineronline.com<\/a><\/b><a class=\"li\" href=\"https://my.visualcv.com/englischtraineronline/\" target=\"_blank\" rel=\"noopener\" aria-label=\"Lebenslauf\" title=\"Lebenslauf\"><svg viewBox=\"2.5 2.5 19 19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><circle cx=\"12\" cy=\"12.5\" r=\"1.8\"/><path d=\"M8.8 18c.4-1.6 1.7-2.4 3.2-2.4s2.8.8 3.2 2.4\"/><\/svg><\/a><a class=\"li\" href=\"https://www.linkedin.com/in/englischtraineronline/\" target=\"_blank\" rel=\"noopener\" aria-label=\"LinkedIn-Profil\" title=\"LinkedIn\"><svg viewBox=\"2.5 2.5 19 19\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"3\"/><path d=\"M8 11v5M8 8h.01M12 16v-5M12 13.5c0-1.4 1-2.5 2.5-2.5S17 12 17 13.5V16\"/><\/svg><\/a><\/span><div class=\"gwtools\"><div class=\"gwcol\" id=\"gwcol\"><details><summary aria-label=\"Farben der Seite wählen\"><i aria-hidden=\"true\"><\/i><span>Farben<\/span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 9l6 6 6-6\"/><\/svg><\/summary>\n<div class=\"gwcol-m\"><p class=\"gwcol-now\" aria-live=\"polite\">Aktuell: <b>Standard<\/b><\/p><select aria-label=\"Farbgruppe\"><option value=\"\">Auswahl<\/option><\/select><div class=\"gwcol-g\" role=\"group\" aria-label=\"Farbschemas\"><\/div><div class=\"gwcol-f\"><button type=\"button\" data-a=\"dice\">Zufall<\/button><button type=\"button\" data-a=\"std\">Standard<\/button><\/div><\/div><\/details><\/div><div class=\"gwsw gwsw--right\" data-gwsw=\"it\"><\/div><\/div><\/div><\/div>";
var CSS=".gwkR { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-family: var(--mono); font-size: .75rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }\n.gwkR b { color: var(--text); font-weight: 500; }\n.gwkR a.site { color: inherit; text-decoration: none; text-transform: none; letter-spacing: .04em; }\n.gwkR a.site:hover { color: var(--cyan); text-decoration: underline; text-underline-offset: 3px; }\n.gwkR a.site:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; border-radius: 3px; }\n.gwkR a.li { display: inline-flex; vertical-align: -4px; margin-left: 12px; color: var(--cyan); text-decoration: none; }\n.gwkR a.li:hover { color: var(--text); }\n.gwkR a.li:focus-visible { outline: 2px solid var(--text); outline-offset: 3px; border-radius: 3px; }\n.gwkR a.li svg, .gwkR .ico svg { width: 18px; height: 18px; flex: none; }\n.gwkR .ico { display: inline-flex; vertical-align: -4px; margin-right: 8px; color: var(--cyan); letter-spacing: 0; }\n.gwkR .eto { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 6px 14px; max-width: 100%; padding: 10px 16px; border: 1px solid var(--line); background: var(--surface); border-radius: 14px; font: 500 13px/1.3 var(--display); letter-spacing: 0; text-transform: none; }\n.gwkR .eto b { display: inline-flex; font-weight: 500; }\n.gwkR .eto .ico { margin-right: -8px; vertical-align: 0; }\n.gwkR .eto a.site { color: var(--cyan); letter-spacing: 0; line-height: 18px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; overflow-wrap: anywhere; }\n.gwkR .eto a.site:hover { color: var(--text); }\n.gwkR .eto a.li { align-items: center; gap: 6px; margin-left: 0; vertical-align: 0; }\n.gwkR .eto a.li::after { content: attr(title); line-height: 18px; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }\n.gwkR .dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--cyan); margin-right: 8px; box-shadow: 0 0 10px var(--cyan); }\n.gwtools{display:flex;align-items:center;gap:8px;margin-left:auto}\n.gwcol{position:relative;flex:none;z-index:41;text-transform:none;letter-spacing:0;font:500 14px/1.3 var(--display,system-ui,sans-serif);color:var(--text)}\n.gwcol summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);white-space:nowrap;transition:border-color .2s}\n.gwcol summary::-webkit-details-marker{display:none}\n.gwcol summary i{width:16px;height:16px;border-radius:50%;background:var(--cyan);box-shadow:0 0 0 2px var(--surface),0 0 0 3px var(--cyan)}\n.gwcol summary svg{width:14px;height:14px;transition:transform .2s}\n.gwcol details[open] summary svg{transform:rotate(180deg)}\n.gwcol summary:hover,.gwcol details[open] summary{border-color:var(--cyan)}\n.gwcol :focus-visible{outline:2px solid var(--text);outline-offset:2px}\n.gwcol .gwcol-m{position:absolute;right:0;top:calc(100% + 8px);box-sizing:border-box;width:356px;max-width:calc(100vw - 16px);padding:14px;background:var(--surface);border:1px solid var(--cyan);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.6)}\n.gwcol .gwcol-now{margin:0 0 10px;font-size:14px;color:var(--muted)}\n.gwcol .gwcol-now b{color:var(--text);font-weight:600}\n.gwcol select,.gwcol .gwcol-f button{font:500 14px/1.3 inherit;font-family:inherit;min-height:40px;box-sizing:border-box;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:0 12px;cursor:pointer}\n.gwcol select{width:100%}\n.gwcol select option{background:#111923;color:#E8F0F5}\n.gwcol .gwcol-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:10px 0;max-height:min(312px,48vh);overflow-y:auto}\n.gwcol .gwcol-g button{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;padding:8px 2px;font:500 12px/1.2 var(--display,system-ui,sans-serif);color:var(--text);background:none;border:1px solid transparent;border-radius:10px;cursor:pointer;overflow-wrap:anywhere}\n.gwcol .gwcol-g button:focus-visible{outline-offset:-2px}\n.gwcol .gwcol-g i{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--k1) 50%,var(--k2) 50%)}\n.gwcol .gwcol-g button:hover{background:rgba(255,255,255,.07)}\n.gwcol .gwcol-g button[aria-pressed=\"true\"]{border-color:var(--cyan);background:rgba(255,255,255,.07)}\n.gwcol .gwcol-f{display:flex;gap:8px}\n.gwcol .gwcol-f button{flex:1}\n.gwcol select:hover,.gwcol .gwcol-f button:hover{border-color:var(--cyan)}\n@media(prefers-reduced-motion:reduce){.gwcol summary,.gwcol summary svg{transition:none}}\n@media print{.gwcol{display:none}}\n";
var row;
function build(nav){
  if(D.querySelector(".bar .eto")||D.getElementById("gwcol")) return; /* Startseite: Zeile steht schon da */
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=CSS+
  /* Die Zeile bringt ihre Farben und Schriften selbst mit (die Teile nennen ihre Farben verschieden); Akzent = Farbe des Gateways */
  ".gwkB{--bg:#070d14;--surface:#0e1722;--line:#1f3040;--text:#e8f1f5;--muted:#92a8b8;--cyan:var(--th-a,#00B2CA);--accent:var(--cyan);--display:Outfit,'Segoe UI',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace;position:relative;z-index:8;margin:0;padding:24px 0 0;color:var(--text);color-scheme:dark;line-height:1.55;text-align:left;-webkit-font-smoothing:antialiased}"+
  ".gwkB.gwkO{z-index:19}.gwkB[hidden]{display:none!important}.gwkB *{box-sizing:border-box}.gwkB svg{fill:none}.gwkB a,.gwkB b,.gwkB span,.gwkB p{margin:0}"+
  ".gwkI{max-width:1180px;margin:0 auto;padding:0 24px}"+
  /* Regeln der Seite für .ico, Links und Fettschrift fernhalten: Die Zeile soll überall genau wie auf der Startseite aussehen */
  ".gwkR .ico,.gwkR a.li,.gwkR a.site,.gwkR .eto b{width:auto;height:auto;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font:inherit;font-weight:500;line-height:inherit;text-shadow:none;transform:none}.gwkR .ico::before,.gwkR .ico::after,.gwkR a.site::before,.gwkR a.site::after,.gwkR a.li::before{content:none}.gwkR .eto{margin:0;box-shadow:none}"+
  ".gwkB .gwsw summary,.gwkB .gwcol summary{margin:0;font:inherit;color:var(--text)}.gwkB .gwcol button,.gwkB .gwcol select{margin:0;width:auto;letter-spacing:0;text-transform:none;box-shadow:none}.gwkB .gwcol select{width:100%}"+
  "body.playing .gwkB{display:none}@media(max-width:720px){.gwkB{padding-top:14px}.gwkI{padding:0 12px!important}}@media print{.gwkB{display:none!important}}";
  D.head.appendChild(st);
  row=D.createElement("div"); row.className="gwkB"; row.lang="de"; row.innerHTML=HTML;
  var bar=D.querySelector(".gwaB"); nav.parentNode.insertBefore(row,(bar&&bar.parentNode===nav.parentNode?bar:nav).nextSibling);
  /* gleiche Breite und Ränder wie das Menü */
  try{ var w=nav.querySelector(".in,.wrap"), cs=w&&getComputedStyle(w), I=row.firstChild; if(cs){ if(cs.maxWidth!=="none") I.style.maxWidth=cs.maxWidth; I.style.paddingLeft=cs.paddingLeft; I.style.paddingRight=cs.paddingLeft; } }catch(e){}
  /* offenes Menü („Farben“, „Gateways“) liegt über dem Inhalt der Seite, aber unter den Menüs der oberen Leiste (dort z-index 20) */
  row.addEventListener("toggle",function(){ row.classList.toggle("gwkO",!!row.querySelector("details[open]")); },true);
  function fs(){ row.hidden=!!D.fullscreenElement; } D.addEventListener("fullscreenchange",fs); fs();
  /* „Farben“ (aus index.html, COLOR-SWITCHER) */
  try{
(function(){
  var PICK=['Cherry','Tangerine','Sunshine','Lime','Jade','Cobalt','Lavender','Orchid','Flamingo','Latte','Silver'];
  var root=document.getElementById('gwcol'),d=root.querySelector('details'),s=d.querySelector('summary'),m=root.querySelector('.gwcol-m'),sel=root.querySelector('select'),grid=root.querySelector('.gwcol-g'),now=root.querySelector('.gwcol-now b'),ready=false;
  function T(){ return window.GWThemes; }
  function css(c){ return typeof c==='string'?c:T().css(c); }
  function cur(){ var c=T().cur().col; return T().colors.filter(function(x){ return x.id&&x.col===c; })[0]||null; }
  function mark(){
    if(!T()) return; var c=cur(),id=c?c.id:'';
    now.textContent=c?c.name:(T().cur().base?'Standard':'wie Design \u201e'+T().cur().name+'\u201c');
    [].forEach.call(grid.children,function(b){ b.setAttribute('aria-pressed',String(b.dataset.c===id&&(id!==''||!!T().cur().base))); });
  }
  function tile(id,name,a,b){ var x=document.createElement('button'),i=document.createElement('i'),t=document.createElement('span'); x.type='button'; x.dataset.c=id; i.setAttribute('aria-hidden','true'); i.style.setProperty('--k1',a); i.style.setProperty('--k2',b); t.textContent=name; x.appendChild(i); x.appendChild(t); grid.appendChild(x); }
  function fill(){
    var g=sel.value,L=g?T().colors.filter(function(x){ return x.id&&x.set===g; }):PICK.map(function(n){ return T().colors.filter(function(x){ return x.name===n; })[0]; }).filter(Boolean);
    grid.innerHTML=''; grid.scrollTop=0;
    if(!g) tile('','Standard',css(T().base.col[0]),css(T().base.col[3]));
    L.forEach(function(x){ tile(x.id,x.name,css(x.col[0]),css(x.col[4])); }); mark();
  }
  function init(){ if(ready) return true; if(!T()) return false; ready=true; var seen={}; T().colors.forEach(function(x){ if(x.id&&!seen[x.set]){ seen[x.set]=1; var o=document.createElement('option'); o.value=o.textContent=x.set; sel.appendChild(o); } }); fill(); return true; }
  function place(){ m.style.transform=''; var r=m.getBoundingClientRect(),W=document.documentElement.clientWidth,dx=0; if(r.right>W-8) dx=W-8-r.right; if(r.left+dx<8) dx=8-r.left; if(dx) m.style.transform='translateX('+dx+'px)'; }
  function open(){ if(!d.open) return; if(!init()) setTimeout(open,150); place(); }
  d.addEventListener('toggle',open);
  window.addEventListener('resize',function(){ if(d.open) place(); });
  sel.addEventListener('change',function(){ if(ready) fill(); });
  m.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||!T()) return;
    if(b.dataset.a==='dice'){ var c=cur(),L=T().colors.filter(function(x){ return x.id&&x!==c&&(!sel.value||x.set===sel.value); }); T().setColors(L[Math.random()*L.length|0].id); }
    else if(b.dataset.a==='std'||b.dataset.c==='') T().reset();
    else T().setColors(b.dataset.c); });
  window.addEventListener('gt:change',mark);
  document.addEventListener('click',function(e){ if(d.open&&!root.contains(e.target)) d.open=false; });
  root.addEventListener('keydown',function(e){ if(e.key==='Escape'&&d.open){ d.open=false; s.focus(); } });
})();
  }catch(e){ var c=D.getElementById("gwcol"); if(c) c.hidden=true; }
  /* „Gateways“ (aus index.html, GATEWAY-SWITCHER) */
  try{
(function(){
var GATEWAYS=[
{id:'it',name:'IT English',color:'#00B2CA',url:'https://englischtraineronline.github.io/itenglish/'},
{id:'business',name:'Business English',color:'#B5E655',url:'https://englischtraineronline.github.io/business/'},
{id:'electrical',name:'Electrical Engineering English',color:'#FFB400',url:'https://englischtraineronline.github.io/electrical/'},
{id:'structural',name:'Structural Engineering English',color:'#8B61FF',url:'https://englischtraineronline.github.io/structural/'},
{id:'abitur',name:'Abitur / Matura English',color:'#F5A623',url:'https://englischtraineronline.github.io/abitur/'},
{id:'logistics',name:'Logistics and Transport English',color:'#457AF7',url:'https://englischtraineronline.github.io/logistics/'},
{id:'finance',name:'Finance and Banking English',color:'#2BAB33',url:'https://englischtraineronline.github.io/finance/'},
{id:'marketing',name:'Marketing and Media English',color:'#F50A8F',url:'https://englischtraineronline.github.io/marketing/'},
{id:'tourism',name:'Tourism and Travel English',color:'#E6620A',url:'https://englischtraineronline.github.io/tourism/'},
{id:'hospitality',name:'Hospitality English',color:'#F62354',url:'https://englischtraineronline.github.io/hospitality/'},
{id:'aviation',name:'Aviation Services English',color:'#0A8AE6',url:'https://englischtraineronline.github.io/aviation/'},
{id:'aircraft',name:'Aircraft Maintenance English',color:'#6C6EF9',url:'https://englischtraineronline.github.io/aircraft/'},
{id:'medical',name:'Medical Practice English',color:'#0AE6AB',url:'https://englischtraineronline.github.io/medical/'},
{id:'correspondence',name:'Business Correspondence English',color:'#D419F5',url:'https://englischtraineronline.github.io/correspondence/'},
{id:'customs',name:'Customs and Foreign Trade English',color:'#C95E70',url:'https://englischtraineronline.github.io/customs/'},
{id:'events',name:'Events and Trade Fairs English',color:'#EFA106',url:'https://englischtraineronline.github.io/events/'},
{id:'maritime',name:'Maritime and Port English',color:'#0093B8',url:'https://englischtraineronline.github.io/maritime/'},
{id:'mechanical',name:'Mechanical Engineering and Metalworking English',color:'#839AB9',url:'https://englischtraineronline.github.io/mechanical/'},
{id:'chemical',name:'Chemical, Pharmaceutical and Laboratory English',color:'#AB55F1',url:'https://englischtraineronline.github.io/chemical/'},
{id:'energy',name:'Energy and Renewables English',color:'#7CE60A',url:'https://englischtraineronline.github.io/energy/'},
{id:'automotive',name:'Automotive English',color:'#E34B3B',url:'https://englischtraineronline.github.io/automotive/'},
{id:'culinary',name:'Culinary and Gastronomy English',color:'#C68C53',url:'https://englischtraineronline.github.io/culinary/'},
{id:'insurance',name:'Insurance English',color:'#9581CF',url:'https://englischtraineronline.github.io/insurance/'},
{id:'callcenter',name:'Customer Service and Call Center English',color:'#5FB654',url:'https://englischtraineronline.github.io/callcenter/'},
{id:'ecommerce',name:'E-Commerce and Retail English',color:'#0AE662',url:'https://englischtraineronline.github.io/ecommerce/'},
{id:'realestate',name:'Real Estate English',color:'#E6E20A',url:'https://englischtraineronline.github.io/realestate/'},
{id:'accounting',name:'Accounting and Tax English',color:'#EB0ACD',url:'https://englischtraineronline.github.io/accounting/'},
{id:'construction',name:'Construction and Building Trades English',color:'#4FE60A',url:'https://englischtraineronline.github.io/construction/'},
{id:'agriculture',name:'Agriculture, Forestry and Horticulture English',color:'#0AE6D7',url:'https://englischtraineronline.github.io/agriculture/'},
{id:'nursing',name:'Nursing and Care English',color:'#0AE63D',url:'https://englischtraineronline.github.io/nursing/'},
{id:'pharmacy',name:'Pharmacy English',color:'#F51971',url:'https://englischtraineronline.github.io/pharmacy/'},
{id:'physiotherapy',name:'Physiotherapy and Therapy English',color:'#F0430A',url:'https://englischtraineronline.github.io/physiotherapy/'},
{id:'socialwork',name:'Social Work and Education English',color:'#C9E60A',url:'https://englischtraineronline.github.io/socialwork/'},
{id:'security',name:'Security and Protection English',color:'#C040F7',url:'https://englischtraineronline.github.io/security/'},
{id:'emergency',name:'Police, Fire and Emergency Services English',color:'#5973F8',url:'https://englischtraineronline.github.io/emergency/'},
{id:'publicadmin',name:'Public Administration English',color:'#7D6CF9',url:'https://englischtraineronline.github.io/publicadmin/'},
{id:'legal',name:'Legal English',color:'#9B5DF8',url:'https://englischtraineronline.github.io/legal/'},
{id:'gaming',name:'Gaming English',color:'#F00AAF',url:'https://englischtraineronline.github.io/gaming/'},
{id:'hobby',name:'Hobby English',color:'#E6C10A',url:'https://englischtraineronline.github.io/hobby/'},
{id:'sports',name:'Sports English',color:'#E20AE6',url:'https://englischtraineronline.github.io/sports/'},
{id:'cybersecurity',name:'Cybersecurity English',color:'#F6282E',url:'https://englischtraineronline.github.io/cybersecurity/'}
];
GATEWAYS.sort(function(a,b){return a.name.localeCompare(b.name,'en',{sensitivity:'base'});}); // sorted A-Z
var root=document.querySelector('[data-gwsw]');if(!root)return;
var cur=root.getAttribute('data-gwsw');
var st=document.createElement('style');
st.textContent=`
.gwsw{position:relative;flex:none;z-index:40;text-transform:none;letter-spacing:0;font:500 14px/1.3 var(--display,system-ui,sans-serif);--gc:var(--accent,var(--cyan,#00B2CA))}
.gwsw--right{margin-left:auto}
.gwsw summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line,#2a3a48);background:var(--surface,#111923);color:var(--text,#e8f0f5);white-space:nowrap;transition:border-color .2s}
.gwsw summary::-webkit-details-marker{display:none}
.gwsw summary svg{width:16px;height:16px;flex:none}
.gwsw .gwsw-chev{width:14px;height:14px;transition:transform .2s}
.gwsw details[open] .gwsw-chev{transform:rotate(180deg)}
.gwsw summary:hover,.gwsw details[open] summary{border-color:var(--gc)}
.gwsw summary:focus-visible,.gwsw .gwsw-item:focus-visible{outline:2px solid var(--gc);outline-offset:2px}
.gwsw .gwsw-menu{position:absolute;left:0;top:calc(100% + 8px);width:max-content;min-width:260px;max-width:calc(100vw - 16px);padding:8px;background:var(--surface,#111923);border:1px solid var(--gc);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.6)}
.gwsw--right .gwsw-menu{left:auto;right:0}
.gwsw .gwsw-hd{padding:8px 12px 6px;font:500 11px var(--mono,ui-monospace,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#93a8b8)}
.gwsw .gwsw-menu .gwsw-item{display:flex;align-items:center;gap:12px;min-height:44px;padding:8px 12px;margin:0;border-radius:10px;background:none;border:0;color:var(--text,#e8f0f5);text-decoration:none;font-size:15px;font-weight:500;white-space:nowrap}
.gwsw .gwsw-menu a.gwsw-item:hover{background:rgba(255,255,255,.08)}
.gwsw .gwsw-dot{width:10px;height:10px;border-radius:50%;flex:none}
.gwsw .gwsw-menu .gwsw-off{cursor:not-allowed;-webkit-user-select:none;user-select:none}
.gwsw .gwsw-menu .gwsw-off>span:not(.gwsw-uc){color:#6b7c8a;opacity:.75}
.gwsw .gwsw-menu .gwsw-off .gwsw-dot{background:#4a5865!important}
.gwsw .gwsw-uc{margin-left:auto;padding-left:12px;display:inline-flex;align-items:center;color:#FFB400}
.gwsw .gwsw-uc svg{width:19px;height:19px}
.gwsw .gwsw-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.gwsw .gwsw-menu a.gwsw-item.gwsw-now{position:relative;margin-bottom:10px;padding:10px 14px;border:1px solid var(--gn,var(--gc));background:linear-gradient(135deg,rgba(255,255,255,.10),rgba(255,255,255,.04));box-shadow:0 0 18px rgba(0,178,202,.22),inset 3px 0 0 var(--gn,var(--gc));font-weight:700}
.gwsw .gwsw-menu a.gwsw-item.gwsw-now::after{content:"";position:absolute;left:8px;right:8px;bottom:-7px;height:1px;background:var(--line,#2a3a48)}
.gwsw .gwsw-now .gwsw-dot{width:12px;height:12px;box-shadow:0 0 10px var(--gn,var(--gc))}
.gwsw .gwsw-now .gwsw-cur{color:var(--gn,var(--gc));font-weight:600}
.gwsw .gwsw-cur{margin-left:auto;padding-left:12px;font:500 11px var(--mono,ui-monospace,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#93a8b8)}
@media(prefers-reduced-motion:reduce){.gwsw summary,.gwsw .gwsw-chev{transition:none}}
`;
document.head.appendChild(st);
var ordered=GATEWAYS.filter(function(g){return g.id===cur;}).concat(GATEWAYS.filter(function(g){return g.id!==cur;}));
var items=ordered.map(function(g){var c=g.id===cur;return `<a class='gwsw-item${c?' gwsw-now':''}' href='${g.url}' target='_top'${c?` aria-current='true' style='--gn:${g.color}'`:''}><span class='gwsw-dot' style='background:${g.color}'></span><span>${g.name}</span>${c?`<span class='gwsw-cur'>aktuell</span>`:(g.id!=='it'?`<span class='gwsw-uc' title='In Arbeit (under construction)'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><rect x='2' y='5.5' width='20' height='6.5' rx='1'/><path d='M6 12l4-6.5M11 12l4-6.5M16 12l4-6.5'/><path d='M5 12v8M19 12v8M3 20h4M17 20h4'/></svg><span class='gwsw-sr'>In Arbeit</span></span>`:'')}</a>`;}).join('');
root.innerHTML=`<details><summary aria-label='Gateway wechseln'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' aria-hidden='true'><rect x='4' y='4' width='6.5' height='6.5' rx='1.5'/><rect x='13.5' y='4' width='6.5' height='6.5' rx='1.5'/><rect x='4' y='13.5' width='6.5' height='6.5' rx='1.5'/><rect x='13.5' y='13.5' width='6.5' height='6.5' rx='1.5'/></svg><span>Gateways</span><svg class='gwsw-chev' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'><path d='M6 9l6 6 6-6'/></svg></summary><div class='gwsw-menu'><div class='gwsw-hd' aria-hidden='true'>Gateway wählen</div>${items}</div></details>`;
var d=root.querySelector('details'),s=d.querySelector('summary'),m=d.querySelector('.gwsw-menu');
function place(){m.style.transform='';var r=m.getBoundingClientRect(),W=document.documentElement.clientWidth,dx=0;if(r.right>W-8)dx=W-8-r.right;if(r.left+dx<8)dx=8-r.left;if(dx)m.style.transform='translateX('+dx+'px)';}
function list(){return Array.prototype.slice.call(d.querySelectorAll('.gwsw-item'));}
d.addEventListener('toggle',function(){if(d.open)place();});
window.addEventListener('resize',function(){if(d.open)place();});
document.addEventListener('click',function(e){if(d.open&&!root.contains(e.target))d.open=false;});
root.addEventListener('keydown',function(e){
if(e.key==='Escape'&&d.open){d.open=false;s.focus();return;}
if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
var l=list(),i=l.indexOf(document.activeElement),down=e.key==='ArrowDown';
if(!d.open){if(down){e.preventDefault();d.open=true;l[0].focus();}return;}
e.preventDefault();
if(i<0){(down?l[0]:l[l.length-1]).focus();return;}
l[(i+(down?1:l.length-1))%l.length].focus();
});
})();
  }catch(e){}
}
function init(){ if(row) return; var nav=D.querySelector("nav.site,nav.gnav"); if(nav) build(nav); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
})();
