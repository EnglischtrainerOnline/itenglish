/* Kompakter Kopf auf jeder Seite (Wunsch von Kip, 31.12.2026): neben dem Namen im Menü stehen zwei runde Knöpfe, die Lupe (zeigt die Adress- und Suchleiste) und „Gateways“.
   NICHT VON HAND ÄNDERN: Diese Datei entsteht mit  python3 tools/build_kopfzeile.py  (Gateway-Liste aus index.html, Block GATEWAY-SWITCHER).
   Die Startseite hat die Knöpfe fest im Text; alle anderen Seiten bekommen sie hier. Geladen von suche.js. Doku: Projektnotizen kopfzeile-notes.md und startseite-kompakt-notes.md */
(function(){
"use strict";
var D=document, H=D.documentElement;
if(window.GWKopf) return; window.GWKopf=1;
try{ if(window.top!==window.self) return; }catch(e){ return; }
if(/[?&]embed=/.test(location.search)) return;
var HTML="<button type=\"button\" class=\"kUb\" aria-expanded=\"false\" aria-label=\"Suche öffnen\" title=\"Suche öffnen (im Gateway: Strg+K)\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M20 20l-3.600-3.600\"/><\/svg><\/button><div class=\"gwsw gwsw--right\" data-gwsw=\"it\"><\/div>";
var CSS="nav .kU{--ka:var(--th-a,var(--accent,#00B2CA));--line:#243443;--surface:#111923;--text:#E8F0F5;--muted:#93A8B8;--cyan:var(--ka);--accent:var(--ka);--display:Outfit,'Segoe UI',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace;display:inline-flex;align-items:center;gap:6px;flex:none;margin:0;padding:0;font:500 14px/1.3 var(--display);letter-spacing:0;text-transform:none;text-align:left;color:var(--text);color-scheme:dark}nav .kU *{box-sizing:border-box}nav .kU svg{fill:none}nav .kU .kUb,nav .kU .gwsw summary{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;min-width:0;min-height:0;margin:0;padding:0;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--muted);box-shadow:none;font:inherit;cursor:pointer;transition:color .2s,border-color .2s}nav .kU .kUb svg,nav .kU .gwsw summary svg{width:18px;height:18px;margin:0}nav .kU .kUb:hover,nav .kU .kUb[aria-expanded=true],nav .kU .gwsw summary:hover,nav .kU .gwsw details[open] summary{color:var(--ka);border-color:var(--ka);background:var(--surface)}nav .kU .kUb:focus-visible{outline:2px solid var(--text);outline-offset:2px}nav .kU .gwsw{margin:0;z-index:61}nav .kU .gwsw summary>span,nav .kU .gwsw .gwsw-chev{display:none}nav .kU .gwsw .gwsw-menu{left:0;right:auto;max-height:calc(100vh - 110px);overflow:hidden auto}nav .kU .gwsw .gwsw-menu .gwsw-item{white-space:normal}html.gwKk:not(.gwKs) .gwaB{display:none!important}@media(max-width:720px){nav .kU{gap:4px}nav .kU .kUb,nav .kU .gwsw summary{width:34px;height:34px}html.gwKk :is(nav.gnav,nav.site) .brand{padding-right:0!important;white-space:normal!important;line-height:1.15!important}html.gwKk :is(nav.gnav,nav.site) .brand span{display:block}}body.playing nav .kU{display:none}@media print{nav .kU{display:none!important}}";
var box;
function build(nav){
  if(D.getElementById("kU")||H.classList.contains("gwK")) return; /* Startseite: Knöpfe stehen schon da */
  var brand=nav.querySelector(".brand"); if(!brand) return;
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=CSS; D.head.appendChild(st);
  H.classList.add("gwKk");
  box=D.createElement("span"); box.className="kU"; box.id="kU"; box.lang="de"; box.innerHTML=HTML;
  brand.parentNode.insertBefore(box,brand.nextSibling);
  var sw=box.querySelector(".gwsw"); if(sw) sw.classList.remove("gwsw--right");
  /* Lupe: Adress- und Suchleiste (adressleiste.js) zeigen und wieder ausblenden; ohne die Leiste öffnet die Suche im Gateway */
  var b=box.querySelector(".kUb");
  function bar(on){
    var a=D.querySelector(".gwaB");
    if(!a){ if(on&&window.GWSuche) window.GWSuche.open(); return; }
    H.classList.toggle("gwKs",on); b.setAttribute("aria-expanded",on?"true":"false"); b.setAttribute("aria-label",on?"Suche schließen":"Suche öffnen");
    if(on){ window.scrollTo(0,0); var i=a.querySelector("input"); if(i) setTimeout(function(){ try{ i.focus(); }catch(e){} },40); }
  }
  b.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); bar(!H.classList.contains("gwKs")); });
  /* Esc im leeren Feld blendet die Leiste wieder aus */
  D.addEventListener("keydown",function(e){ var x=e.target; if(e.key==="Escape"&&H.classList.contains("gwKs")&&x&&x.closest&&x.closest(".gwaB")&&!(x.value||"").trim()){ bar(false); b.focus(); } },true);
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
  var su=box.querySelector(".gwsw summary"); if(su) su.title="Gateway wechseln";
  }catch(e){}
}
function init(){ if(box) return; var nav=D.querySelector("nav.site,nav.gnav"); if(nav) build(nav); }
if(window.GWNav) window.GWNav(init); else if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
})();
