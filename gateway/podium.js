/* IT English Learning Gateway – Rednerpult: Aussehen der Seite Präsentieren (#praesentieren)
   Blick vom Pult in den Saal: Titel vor dem Publikum, darunter das Pult mit Schwanenhals-Mikrofonen. Auf der Pultfläche liegen
   das Manuskript (Prompt-Generator), Karteikarten (Ablauf, Tipps, Checkliste) und der Stapel Stichwortkarten (Phrasen-Bibliothek).
   Nur Aussehen, keine Funktion: ohne diese Datei laufen minipraes.js und extras.js unverändert.
   Pultfläche, Licht und Tinte folgen --accent, also dem Farbwechsler. Holz, Metall und Papier bleiben (style data-nt). */
(function(){
"use strict";
var page=document.getElementById("page-praesentieren"); if(!page||page.classList.contains("pd-on")) return;
var head=page.querySelector("header"), main=page.querySelector("main"); if(!head||!main) return;

/* ---------- Saal mit Publikum ---------- */
var seed=11; function rnd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
function person(x,y,s,f){
  var t=Math.floor(rnd()*4), w=rnd()*8-4, hair=["M-17-4q-1-23 17-23t17 23q-3-11-17-11t-17 11z","M-19 14q-5-42 19-42t19 42l-5 2q2-30-14-30t-14 30z","M-16-6q2-19 16-19t16 19q-8-7-16-7t-16 7z","M-17-4q-4-25 16-25 20 0 18 25-4-10-17-10t-17 10zM-7-28a7 7 0 1 1 14 0z"][t];
  return '<g transform="translate('+(x+w)+' '+y+') scale('+s+')" fill="'+f+'"><ellipse cy="-4" rx="15.5" ry="19"/><path d="'+hair+'"/><path d="M-6 10h12v10q22 3 30 14 6 10 7 60h-86q1-50 7-60 8-11 30-14z"/></g>';
}
function row(y,s,gap,f){ var o="",x; for(x=-20+rnd()*gap*.5;x<1640;x+=gap) if(rnd()>.09) o+=person(x,y+rnd()*7,s*(.94+rnd()*.12),f); return o; }
var HALL='<svg class="pd-hall" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">'
  +row(92,.62,62,"var(--h3)")+'<rect y="96" width="1600" height="144" fill="var(--h0)" opacity=".28"/>'
  +row(128,.86,88,"var(--h2)")+'<rect y="140" width="1600" height="100" fill="var(--h0)" opacity=".3"/>'
  +row(176,1.2,124,"var(--h1)")
  /* eine Hand geht hoch: die Fragerunde */
  +'<path d="M356 196l8-74q-6-10-5-22 1-4 4-1l3 9 0-19q2-5 5 0l2 17 2-20q3-4 5 0l0 20 5-15q4-3 5 1l-4 21 6-7q5-1 3 4-5 13-13 18l-4 72z" fill="var(--h1)"/></svg>';

/* ---------- Mikrofone und hintere Pultkante ---------- */
function mic(x,neck,hx,hy,r){
  return '<path d="'+neck+'" fill="none" stroke="#0A0B0C" stroke-width="10" stroke-linecap="round"/><path d="'+neck+'" fill="none" stroke="#6F767B" stroke-width="6.5" stroke-linecap="round"/><path d="'+neck+'" fill="none" stroke="#23272A" stroke-width="7" stroke-dasharray="1.6 2.6"/>'
  +'<g transform="translate('+hx+' '+hy+') rotate('+r+')"><rect x="-7" y="6" width="14" height="30" rx="3" fill="url(#pdM)"/><rect x="-9.5" y="0" width="19" height="7" rx="2.5" fill="var(--accent)"/><rect x="-14" y="-45" width="28" height="47" rx="14" fill="#15181A"/><rect x="-14" y="-45" width="28" height="47" rx="14" fill="url(#pdF)"/><path d="M-8-34q2-7 7-8" stroke="#AEB6BA" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".55"/></g>'
  +'<ellipse cx="'+x+'" cy="228" rx="27" ry="8" fill="#08090A"/><path d="M'+(x-22)+' 224q0-9 22-9t22 9q0 6-22 6t-22-6z" fill="url(#pdM)"/>';
}
var MICS='<svg class="pd-mics" viewBox="0 0 300 236" aria-hidden="true" focusable="false"><defs>'
  +'<linearGradient id="pdM" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A3F43"/><stop offset=".35" stop-color="#C6CCD0"/><stop offset="1" stop-color="#2A2E31"/></linearGradient>'
  +'<pattern id="pdF" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#4B5358"/><circle cx="3" cy="3" r=".8" fill="#3A4146"/></pattern></defs>'
  +mic(92,"M92 220C90 160 40 128 74 84",82,74,34)+mic(208,"M208 220C210 160 260 128 226 84",218,74,-34)+'</svg>';

var s=document.createElement("div"); s.className="pd-scene"; s.setAttribute("aria-hidden","true"); s.innerHTML='<i class="pd-lamp"></i><i class="pd-lamp"></i>'+HALL; head.insertBefore(s,head.firstChild);
var e=document.createElement("div"); e.className="pd-edge"; e.setAttribute("aria-hidden","true"); e.innerHTML=MICS+'<div class="pd-far"></div>'; main.insertBefore(e,main.firstChild);
var d=document.createElement("div"); d.className="pd-desk"; ["xMiniPraes","xPraes"].forEach(function(id){ var x=document.getElementById(id); if(x) d.appendChild(x); }); main.insertBefore(d,e.nextSibling);
var l=document.createElement("div"); l.className="pd-lip"; l.setAttribute("aria-hidden","true"); main.insertBefore(l,d.nextSibling);
page.classList.add("pd-on");

/* ---------- Aussehen ---------- */
function grain(f){ return "url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="'+f+'" numOctaves="4" seed="5" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .01  0 0 0 0 .025  0 0 0 0 .04  2.6 0 0 0 -.95"/></filter><rect width="512" height="512" filter="url(#g)"/></svg>')+"\")"; }
var P="#page-praesentieren.pd-on", GH=grain(".005 .14"), GV=grain(".14 .005");
var PAPER="--text:#1B2329;--muted:#4A5660;--bg:#FFFFFF;--surface:#FFFFFF;--surface2:#EDF0EF;--line:#B4BFC5;--accent:var(--pdi);--accent-ink:#FFFFFF;--ok:#17663B;color-scheme:light;color:var(--text)";
var CSS=P+"{--pdi:color-mix(in srgb,var(--accent) 45%,#0B1217);--hand:var(--display);--gh:"+GH+";--gv:"+GV+";"
  +"--h0:#070B0F;--h1:color-mix(in srgb,var(--accent) 5%,#0A0E12);--h2:color-mix(in srgb,var(--accent) 13%,#10171D);--h3:color-mix(in srgb,var(--accent) 24%,#16212A);"
  +"background:linear-gradient(180deg,#070B0F 0,#0A0E12 900px)}"
/* Saal */
+P+">header{position:relative;overflow:hidden;padding:36px 0 214px;border:0;background:radial-gradient(70% 90% at 50% 100%,color-mix(in srgb,var(--accent) 26%,transparent),transparent 72%),linear-gradient(180deg,#070B0F,#0C141B)}"
+P+">header>.wrap{position:relative;z-index:1}"
+P+">header .sub{color:#C3D2DC;max-width:64ch}"
+".pd-scene{position:absolute;inset:0;pointer-events:none}"
+".pd-hall{position:absolute;left:0;bottom:0;width:100%;height:240px}"
+".pd-lamp{position:absolute;top:-60px;right:9%;width:120px;height:120px;border-radius:50%;background:radial-gradient(closest-side,#fff 0 9%,rgba(255,244,220,.55) 14%,rgba(255,236,200,.16) 40%,transparent)}"
+".pd-lamp::after{content:'';position:absolute;left:50%;top:50%;width:560px;height:620px;transform-origin:50% 0;transform:translateX(-50%) rotate(16deg);background:linear-gradient(180deg,rgba(255,240,214,.15),transparent 88%);clip-path:polygon(48% 0,52% 0,100% 100%,0 100%)}"
+".pd-lamp+.pd-lamp{right:27%}.pd-lamp+.pd-lamp::after{transform:translateX(-50%) rotate(-7deg)}"
/* Pult */
+P+">main.wrap{position:relative;z-index:2;max-width:1160px;margin-top:-92px;padding:0 20px 8px}"
+".pd-edge{position:relative;height:92px}"
+".pd-far{position:absolute;inset:auto 0 0;height:64px;background:linear-gradient(180deg,rgba(255,226,190,.38),transparent 4px),linear-gradient(180deg,rgba(0,0,0,.34),transparent),var(--gh),linear-gradient(180deg,#323F49,#28343D);clip-path:polygon(5% 0,95% 0,100% 100%,0 100%)}"
+".pd-mics{position:absolute;z-index:1;left:50%;bottom:16px;width:290px;margin-left:-145px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.5))}"
+".pd-desk{position:relative;padding:34px 40px 46px;border:solid transparent;border-width:0 24px;"
  +"background:radial-gradient(90% 520px at 50% 0,rgba(255,244,222,.13),transparent) padding-box,linear-gradient(180deg,rgba(0,0,0,.55),transparent 16px) padding-box,linear-gradient(90deg,rgba(0,0,0,.5),transparent 12px,transparent calc(100% - 12px),rgba(0,0,0,.5)) padding-box,linear-gradient(color-mix(in srgb,var(--accent) 17%,#11171B),color-mix(in srgb,var(--accent) 11%,#0E1316)) padding-box,var(--gv) border-box,linear-gradient(#28343D,#222D36) border-box}"
/* Leiste, an der die Blätter liegen, mit Licht darunter */
+".pd-lip{position:relative;height:46px;margin:0 -10px;border-radius:4px 4px 8px 8px;background:linear-gradient(180deg,rgba(255,226,190,.42),transparent 5px,transparent 26px,rgba(0,0,0,.5)),var(--gh),linear-gradient(180deg,#384753,#1D272E);box-shadow:0 -7px 12px rgba(0,0,0,.45),0 3px 0 var(--accent),0 8px 30px color-mix(in srgb,var(--accent) 45%,transparent)}"
+P+" .cta{margin-top:34px}"
/* Manuskript */
+".pd-desk #xMiniPraes{"+PAPER+";position:relative;padding:44px clamp(16px,5vw,64px) 40px;background:#FBFAF6;box-shadow:0 1px 0 #fff inset,3px 4px 0 -1px #E3E1D9,6px 8px 0 -2px #D2D0C8,0 18px 34px rgba(0,0,0,.6)}"
+".pd-desk #xMiniPraes:empty{display:none}"
+".pd-desk #xMiniPraes::before{content:'';position:absolute;top:-15px;left:clamp(26px,6vw,74px);width:20px;height:62px;border:3px solid #8F989D;border-radius:11px;box-shadow:inset 0 0 0 3px #FBFAF6,inset 0 0 0 5.5px #A9B1B5,1px 2px 2px rgba(0,0,0,.35);clip-path:inset(-4px -6px -6px -4px)}"
+".pd-desk h2.sec{font:700 clamp(24px,3vw,31px)/1.25 var(--hand);letter-spacing:0;text-transform:none;color:var(--text)}"
+".pd-desk #xMiniPraes>h2.sec{padding-left:clamp(44px,5vw,52px)}"
+".pd-desk #xMiniPraes .xh3{margin:28px 0 8px;font:700 22px/1.3 var(--hand);color:var(--accent)}"
+".pd-desk .hint{font-size:15px;line-height:1.6;color:var(--muted)}.pd-desk .hint b{color:var(--text)}.pd-desk .hint a{color:var(--accent);text-decoration:underline;text-underline-offset:2px}"
+".pd-desk #xMiniPraes p.hint{max-width:100ch}"
+".pd-desk #xMiniPraes .search{margin-top:0}.pd-desk #xMiniPraes .search input{border-radius:4px;border:1px solid #8D9AA2}.pd-desk #xMiniPraes .search input::placeholder{color:#66737C}"
+".pd-desk #xMiniPraes .seg{border-radius:5px;border-color:#8D9AA2}.pd-desk #xMiniPraes .seg button{border-radius:3px;color:var(--text)}.pd-desk #xMiniPraes .seg button[aria-pressed=true]{color:#fff}"
+".pd-desk #xMiniPraes .btn{border-radius:5px;border-color:#8D9AA2;background:#fff;color:var(--text)}.pd-desk #xMiniPraes .btn:hover{border-color:var(--accent);color:var(--accent);background:#fff}"
+".pd-desk #xMiniPraes #mpCopy{background:var(--accent);border-color:var(--accent);color:#fff;font-weight:600}.pd-desk #xMiniPraes #mpCopy:hover{filter:brightness(1.25);color:#fff}"
+".pd-desk #mpStatus[style*='255, 122']{color:#A3201A!important}"
/* Redezeit als Anzeige am Pult */
+".pd-desk #mpDur{display:inline-block;margin-top:8px!important;padding:5px 11px;border-radius:4px;background:#0B1013;color:#FFC66B;font:500 14px/1.4 var(--mono);box-shadow:inset 0 0 0 2px #2A3136}"
+".pd-desk #xMiniPraes>div:last-child:not([style]){margin-top:34px;border-top:2px dashed #B4BFC5}"
/* Karteikarten */
+".pd-desk .pd-info{margin:40px auto 0;text-align:center;color:#C9D6DD;max-width:80ch}.pd-desk .pd-info a{color:var(--accent)}"
+".pd-cards{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;margin-top:28px}"
+".pd-c2{grid-column:2;grid-row:1/3}.pd-c1,.pd-c3{grid-column:1}"
+".pd-card{"+PAPER+";padding:0 22px 30px 26px;border-radius:3px;background:linear-gradient(#D8656C,#D8656C) 0 65px/100% 2px no-repeat,repeating-linear-gradient(180deg,transparent 0 31px,#C3D9E4 31px 32px) 0 66px,#FDFCF8;box-shadow:0 1px 0 #fff inset,0 12px 24px rgba(0,0,0,.55);transform:rotate(-.5deg)}"
+".pd-c2{transform:rotate(.45deg)}.pd-c3{transform:rotate(.3deg)}"
+".pd-desk .pd-card h2.sec{display:flex;align-items:flex-end;height:66px;margin:0;padding-bottom:7px;font-size:clamp(20px,2vw,23px);line-height:1.15}"
+".pd-card .xsteps,.pd-card .xul{margin:0;padding-left:26px}.pd-card li,.pd-card .xchk{margin:0;font:400 18.5px/32px var(--hand);color:var(--text)}.pd-card li::marker{color:var(--accent);font-weight:700}.pd-card .xul li{padding-bottom:0}"
+".pd-card .xul{list-style:none;padding-left:22px}.pd-card .xul li{text-indent:-22px}.pd-card .xul li::before{content:'\\2013';display:inline-block;width:22px;text-indent:0;color:var(--accent);font-weight:700}.pd-card .xul li+li{margin-top:32px}"
+".pd-card .xchk{gap:12px;padding:0;align-items:flex-start;cursor:pointer}.pd-card .xchk input{flex:none;width:19px;height:19px;margin:6px 0 0;accent-color:var(--accent)}.pd-card .xchk:has(input:checked){color:var(--muted);text-decoration:line-through}"
/* Phrasen-Bibliothek: Bedienung auf dem Pult, Phrasen auf Stichwortkarten */
+".pd-desk #pbLib>h2.sec{margin-top:52px}.pd-desk #pbLib .hint{color:#C9D6DD;max-width:86ch}.pd-desk #pbLib .chk{color:var(--text);font-size:15px}"
+".pd-desk .pb-sel{font:600 15px var(--body);letter-spacing:0;text-transform:none;color:var(--text)}"
+".pb-cc{"+PAPER+";position:relative;margin:34px 10px 0 0;padding:30px clamp(12px,3vw,34px) 26px clamp(14px,7vw,78px);border-radius:10px;background:#FDFCF8;box-shadow:4px 5px 0 -1px #E6E4DC,4px 5px 0 0 #A9AFB2,8px 10px 0 -1px #DBD9D1,8px 10px 0 0 #A0A6A9,12px 15px 0 -1px #CFCDC5,0 26px 34px rgba(0,0,0,.6)}"
/* Loch und Ring */
+".pb-cc::before{content:'';position:absolute;left:26px;top:28px;width:20px;height:20px;border-radius:50%;background:#12181C;box-shadow:inset 0 2px 3px #000,0 0 0 1px #C8C6BE}"
+".pb-cc::after{content:'';position:absolute;left:18px;top:-20px;width:36px;height:62px;border-radius:18px;border:4px solid #A4ADB2;border-bottom-color:transparent;box-sizing:border-box;filter:drop-shadow(0 2px 1px rgba(0,0,0,.45));clip-path:polygon(0 0,100% 0,100% 82%,50% 100%,50% 60%,0 60%)}"
+".pd-desk .pb-h{margin:0;padding:0 0 10px;border:0;border-bottom:2px solid #D8656C}.pd-desk .pb-h small{font:500 14px var(--body);letter-spacing:0;text-transform:none;color:var(--accent)}.pd-desk .pb-h b{font:700 clamp(23px,2.8vw,29px)/1.25 var(--hand)}.pd-desk .pb-h span{font-size:15.5px}"
+".pd-desk .pb-list{border:0;border-radius:0;background:none;overflow:visible}.pd-desk .pb-row{padding:13px 0;border-top:0;border-bottom:1px solid #C3D9E4}.pd-desk .pb-row:hover{background:#F1F6F7}"
+".pd-desk .pb-en{font-size:18px}.pd-desk .pb-de{font-size:15px}"
+".pd-desk .pb-cc .pb-b{border-color:#A9B5BC;background:#fff;color:var(--text)}.pd-desk .pb-cc .pb-b:hover{border-color:var(--accent);color:var(--accent)}.pd-desk .pb-cc .pb-fav[aria-pressed=true]{color:#2A4255;border-color:#2A4255;background:#FFF3D1}"
+".pd-desk .pb-nav{margin-top:36px}"
+"@media (max-width:820px){.pd-cards{grid-template-columns:minmax(0,1fr)}.pd-c1,.pd-c2,.pd-c3{grid-column:1;grid-row:auto}}"
+"@media (max-width:720px){"+P+">header{padding:24px 0 178px}.pd-lamp{opacity:.5}"+P+">main.wrap{margin-top:-78px;padding:0 8px 8px}.pd-edge{height:78px}.pd-far{height:44px}.pd-mics{width:210px;margin-left:-105px;bottom:10px}.pd-hall{height:200px}.pd-desk{padding:26px 10px 34px;border-width:0 8px}.pd-lip{height:36px;margin:0 -4px}.pd-card{padding-left:18px;padding-right:14px}.pb-cc{padding-top:58px;padding-left:16px}.pb-cc::before{left:20px;top:18px}.pb-cc::after{left:12px;top:-28px}}"
+"@media print{.pd-scene,.pd-edge,.pd-lip{display:none}}";
var st=document.createElement("style"); st.setAttribute("data-nt",""); st.textContent=CSS; document.head.appendChild(st);
})();
