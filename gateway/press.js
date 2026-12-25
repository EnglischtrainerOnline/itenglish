/* IT English Learning Gateway – Druckerpresse: Aussehen der Seite Arbeitsblatt-Generator (#arbeitsblatt)
   Die Seite ist die Presse: Titel auf dem Kopfbalken, darunter Spindel, Pressbengel und Tiegel, der Generator liegt auf dem Karren,
   fertige Arbeitsblätter (LIVE und Vorschau) sind bedrucktes Papier. Nur Aussehen, keine Funktion: ohne diese Datei läuft worksheet.js unverändert.
   Beim Erstellen ruft worksheet.js GWPress.pull() auf: der Bengel wird gezogen, der Tiegel senkt sich, das Blatt kommt heraus.
   Zweite Druckfarbe = --accent, folgt also dem Farbwechsler. Holz, Blei und Papier bleiben (style data-nt). */
(function(){
"use strict";
var app=document.getElementById("wsApp"), page=document.getElementById("page-arbeitsblatt"); if(!app||!page||window.GWPress) return;

/* ---------- Mechanik (SVG) ---------- */
function rows(n,f){ var o=""; for(var i=0;i<n;i++) o+=f(i); return o; }
function sheet(x,y,w,h,r){ return '<g transform="translate('+x+' '+y+') rotate('+r+')"><path d="M0 0H'+w+'V'+h+'q-'+w/4+' 5 -'+w/2+' 0t-'+w/2+' 0z" fill="#E9DDC2"/><path d="M'+(w*.62)+' 0H'+w+'V'+h+'q-'+w*.1+' 3 -'+w*.3+' 2z" fill="#CDBD9A" opacity=".55"/><rect x="'+w*.18+'" y="10" width="'+w*.64+'" height="7" fill="var(--ppk)"/>'
  +rows(Math.floor((h-30)/7),function(i){ return '<rect x="'+w*.14+'" y="'+(25+i*7)+'" width="'+w*(i%4===3?.42:.72)+'" height="2.4" fill="#3A3128" opacity=".75"/>'; })
  +'<path d="M'+(w*.16)+' -7h7v16h-7zM'+(w*.76)+' -7h7v16h-7z" fill="#A8794A"/></g>'; }
var SVG='<svg class="pp-svg" viewBox="0 14 1000 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>'
 +'<linearGradient id="ppW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5A33"/><stop offset=".5" stop-color="#6B4326"/><stop offset="1" stop-color="#432815"/></linearGradient>'
 +'<linearGradient id="ppWv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#83552F"/><stop offset=".55" stop-color="#6B4326"/><stop offset="1" stop-color="#3D2413"/></linearGradient>'
 +'<linearGradient id="ppM" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5C6064"/><stop offset=".3" stop-color="#D9DDDF"/><stop offset=".6" stop-color="#8D9296"/><stop offset="1" stop-color="#33373A"/></linearGradient>'
 +'<linearGradient id="ppMh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9CED1"/><stop offset=".45" stop-color="#7B8084"/><stop offset="1" stop-color="#2E3235"/></linearGradient>'
 +'<linearGradient id="ppB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7A5A20"/><stop offset=".35" stop-color="#F0D48A"/><stop offset="1" stop-color="#6A4B17"/></linearGradient>'
 +'<radialGradient id="ppL"><stop offset="0" stop-color="#FFCF87" stop-opacity=".5"/><stop offset="1" stop-color="#FFCF87" stop-opacity="0"/></radialGradient>'
 +'<pattern id="ppT" x="477" width="46" height="11" patternUnits="userSpaceOnUse"><path d="M0 9L46 2" stroke="#1F2224" stroke-width="3.6" opacity=".7"/><path d="M0 12.5L46 5.5" stroke="#fff" stroke-width="1.2" opacity=".45"/></pattern>'
 +'<clipPath id="ppC"><rect x="477" y="0" width="46" height="104"/></clipPath></defs>'
 /* Werkstatt: Laterne, Leine mit frischen Bögen, Druckerballen */
 +'<ellipse cx="850" cy="86" rx="190" ry="120" fill="url(#ppL)"/><ellipse cx="190" cy="80" rx="260" ry="130" fill="url(#ppL)" opacity=".55"/>'
 +'<path d="M0 22Q190 44 380 18" fill="none" stroke="#B99C6B" stroke-width="2"/>'
 +sheet(38,32,78,104,-2)+sheet(142,38,78,112,1.5)+sheet(248,36,78,98,-1)
 +'<g><path d="M850 0v38" stroke="#22190F" stroke-width="3"/><path d="M828 52l22-16 22 16z" fill="#3A3D40"/><rect x="832" y="52" width="36" height="48" rx="3" fill="#FFDB9A"/><path d="M850 62c8 11 8 14 8 18a8 8 0 0 1-16 0c0-5 4-8 8-18z" fill="#F08A2C"/><path d="M850 72c4 6 4 8 4 10a4 4 0 0 1-8 0c0-3 2-5 4-10z" fill="#FFF3C9"/><path d="M832 52v48M868 52v48M850 52v8" stroke="#2A2D30" stroke-width="3"/><rect x="826" y="99" width="48" height="7" rx="2" fill="#3A3D40"/></g>'
 +'<g transform="translate(925 0)"><path d="M0 0v34M36 0v44" stroke="#22190F" stroke-width="2.5"/><rect x="-6" y="32" width="12" height="42" rx="5" fill="url(#ppWv)"/><path d="M-26 92a26 23 0 0 1 52 0l-3 9h-46z" fill="#3B2A1C"/><path d="M-23 101h46q-4 11-23 11t-23-11z" fill="var(--ppk)"/><rect x="30" y="42" width="12" height="42" rx="5" fill="url(#ppWv)"/><path d="M10 102a26 23 0 0 1 52 0l-3 9H13z" fill="#4A3524"/><path d="M13 111h46q-4 11-23 11t-23-11z" fill="#15110D"/></g>'
 /* Karren mit Druckform und Papier */
 +'<rect x="205" y="226" width="590" height="24" fill="#24282B"/><rect x="205" y="226" width="590" height="3" fill="#7B8084"/>'
 +rows(41,function(i){ var h=[7,9,7,8,9,7,8][i%7]; return '<rect x="'+(222+i*13.6)+'" y="'+(227-h)+'" width="11.4" height="'+(h+7)+'" fill="url(#ppM)"/><rect x="'+(222+i*13.6)+'" y="'+(227-h)+'" width="11.4" height="2.6" fill="var(--ppk)"/>'; })
 /* Spindel (Gewinde) */
 +'<g clip-path="url(#ppC)"><rect x="477" y="0" width="46" height="110" fill="url(#ppM)"/><rect class="pp-th" x="477" y="-22" width="46" height="150" fill="url(#ppT)"/></g>'
 +'<path d="M452 0h96v16q0 8-10 8h-76q-10 0-10-8z" fill="url(#ppB)"/><path d="M452 13h96" stroke="#5C4114" stroke-width="1.5" opacity=".7"/>'
 /* Tiegelgruppe */
 +'<g class="pp-pl"><rect x="486" y="118" width="28" height="70" fill="url(#ppM)"/>'
 +'<path d="M462 146L290 190M538 146L710 190" stroke="#2B2015" stroke-width="5"/><path d="M462 145L290 189M538 145L710 189" stroke="#B99C6B" stroke-width="2"/>'
 +'<rect x="458" y="128" width="84" height="44" rx="3" fill="url(#ppWv)"/><path d="M458 136h84M458 164h84" stroke="#24282B" stroke-width="5"/><path d="M458 134.4h84M458 162.4h84" stroke="#8D9296" stroke-width="1"/>'
 +'<path d="M478 172h44l8 14h-60z" fill="url(#ppB)"/>'
 +'<rect x="248" y="184" width="504" height="24" rx="2" fill="url(#ppW)"/><path d="M258 191q120 5 230 0t250 3M262 200q160-5 300 1t180-2" fill="none" stroke="#321C0D" stroke-width="1.2" opacity=".6"/><rect x="248" y="184" width="504" height="2" fill="#C08A57" opacity=".7"/><rect x="240" y="207" width="520" height="8" rx="1.5" fill="url(#ppMh)"/>'
 +'<circle cx="290" cy="190" r="5" fill="#24282B"/><circle cx="710" cy="190" r="5" fill="#24282B"/></g>'
 /* Pressbengel */
 +'<g class="pp-bar"><path d="M440 104h70l250 5v9l-250 3h-70z" fill="url(#ppMh)"/><path d="M728 105h70q12-5 24-4 12 1 12 12t-12 13q-12 1-24-4h-70q-6-8 0-17z" fill="url(#ppW)"/><path d="M742 105v17M798 105v17" stroke="#C9A04E" stroke-width="3"/><path d="M738 108h80" stroke="#D39A64" stroke-width="1.6" opacity=".7"/></g>'
 +'<rect x="468" y="94" width="64" height="34" rx="6" fill="url(#ppM)"/><path d="M468 102h64M468 121h64" stroke="#1F2224" stroke-width="1.5" opacity=".6"/><circle cx="500" cy="112" r="5" fill="#24282B"/>'
 +'</svg>';

/* ---------- Rahmen um den Generator ---------- */
var box=document.createElement("div"); box.className="pp";
box.innerHTML='<div class="pp-mech" aria-hidden="true">'+SVG+'</div><div class="pp-bed"></div><div class="pp-foot" aria-hidden="true"></div>';
app.parentNode.insertBefore(box,app); box.children[1].appendChild(app);
page.classList.add("pp-on");

/* ---------- Bewegung beim Drucken ---------- */
var T=0;
function pull(){
  try{ if(matchMedia("(prefers-reduced-motion: reduce)").matches) return; }catch(e){}
  clearTimeout(T); box.classList.remove("go"); void box.offsetWidth; box.classList.add("go");
  T=setTimeout(function(){ box.classList.remove("go"); },2300);
}
window.GWPress={pull:pull};

/* ---------- Aussehen ---------- */
function grain(f,a){ return "url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="'+f+'" numOctaves="4" seed="7" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 .02  '+a+' 0 0 0 -.'+(a>2?"9":"14")+'"/></filter><rect width="512" height="512" filter="url(#g)"/></svg>')+"\")"; }
var P="#page-arbeitsblatt.pp-on", GH=grain(".006 .16",2.6), GV=grain(".16 .006",2.6), PG=grain(".55",.42);
var CSS=""
/* Werkstatt */
+P+"{--ppk:var(--accent);--ppi:color-mix(in srgb,var(--accent) 50%,#10151A);--fell:var(--display);--cas:var(--body);"
  +"--bg:#1A110A;--surface:#2A1B10;--surface2:#352314;--line:#6A4A2E;--text:#F7ECD8;--muted:#D3BD9C;"
  +"--gh:"+GH+";--gv:"+GV+";--pg:"+PG+";"
  +"background:radial-gradient(900px 520px at 82% 190px,rgba(255,190,110,.16),transparent 70%),radial-gradient(900px 520px at 16% 190px,rgba(255,190,110,.09),transparent 70%),repeating-linear-gradient(90deg,#1B120B 0 118px,#120B06 118px 121px);color:var(--text)}"
/* Kopfbalken */
+P+">header{padding:20px 0 0;border:0;background:none}"
+P+">header>.wrap{position:relative;z-index:2;max-width:1120px;padding:0 12px}"
+P+">header .top{display:block;padding:14px 34px 16px;border-radius:5px 5px 3px 3px;background:linear-gradient(180deg,rgba(255,214,160,.28),transparent 9px,transparent calc(100% - 12px),rgba(0,0,0,.45)),var(--gh),linear-gradient(180deg,#80522E,#56351D);box-shadow:0 12px 22px rgba(0,0,0,.6),inset 0 0 0 1px #2B190C}"
+P+">header h1{font:700 clamp(28px,5vw,44px)/1.1 var(--fell);letter-spacing:-.01em}"
+P+">header h1 span{color:#FBE9C8;text-shadow:0 -1px 0 rgba(0,0,0,.75),0 1px 0 rgba(255,220,170,.25)}"
+P+">header .sub{max-width:none;margin-top:8px;color:#F6E6CB;font-size:15.5px;line-height:1.5}"
+P+">header .upd{margin-top:10px;background:rgba(20,11,5,.55);border-color:#3A2413;color:#E8D4B4}"
/* Datum rechts neben dem Titel */
+"@media (min-width:860px){"+P+">header .top>div{position:relative}"+P+">header .upd{position:absolute;right:0;top:8px;margin:0}}"
/* Rahmen: Spindel oben, zwei Pfosten, Fuss */
+".pp{position:relative;margin:0 8px}"
+".pp-mech{position:relative;margin:0 30px;background:linear-gradient(180deg,rgba(0,0,0,.5),transparent 60px)}"
+".pp-svg{display:block;width:100%;height:clamp(144px,19vw,232px);overflow:hidden}"
+".pp::before,.pp::after{content:'';position:absolute;top:-6px;bottom:26px;width:30px;background:linear-gradient(90deg,rgba(255,214,160,.26),transparent 7px,transparent 20px,rgba(0,0,0,.5)),var(--gv),linear-gradient(90deg,#7A4E2B,#55341C);box-shadow:0 0 14px rgba(0,0,0,.55)}.pp::before{left:0}.pp::after{right:0}"
+".pp-bed{padding:0 30px 26px}"
+".pp-bed>#wsApp:not(.ws-full){padding:0 14px}"
+".pp-foot{position:relative;z-index:1;height:36px;margin:0 -8px;border-radius:3px;background:linear-gradient(180deg,rgba(255,214,160,.25),transparent 7px,rgba(0,0,0,.35)),var(--gh),linear-gradient(180deg,#75492A,#472A16);box-shadow:0 10px 20px rgba(0,0,0,.6)}"
/* Karren: der Generator */
+".pp .ws-gen{margin-top:0;padding:14px 24px 26px;border:0;border-top:8px solid #7B8084;border-radius:0 0 4px 4px;background:linear-gradient(rgba(44,28,16,.8),rgba(36,22,12,.84)),var(--gh),linear-gradient(180deg,#5A3A22,#3A2413);box-shadow:inset 0 0 0 1px #150C05,0 10px 24px rgba(0,0,0,.55)}"
+".pp h2.sec{display:flex;align-items:center;gap:14px;font:700 clamp(22px,2.6vw,28px)/1.15 var(--fell);letter-spacing:0;text-transform:none;color:var(--text)}"
+".pp h2.sec::after{content:'';flex:1;height:5px;border-top:3px solid #A98452;border-bottom:1px solid #A98452;opacity:.7}"
+".pp .ws-gen>.sec:first-of-type{padding-right:0}"
+".pp .vt-lbl{font:600 14px var(--body);letter-spacing:0;text-transform:none;color:#EBCB94}"
+".pp .hint{font-size:14px;color:var(--muted)}.pp .hint b{color:var(--text)}.pp .chk{font-size:15px;color:var(--text)}.pp .chk.ws-off{opacity:.62}"
+".pp .ws-pick select,.pp .ws-dd>summary{border-radius:3px;border-color:#7D5A38;background-color:#160D07}"
+".pp .ws-panel,.pp .ws-pa{background-color:#2C1C10}.pp .ws-panel{border-radius:3px;border:6px solid #6B4326}"
/* Setzkasten: jedes Thema ein Fach */
+".pp .ws-panel .vt-chips{gap:3px;border:3px solid #6B4326;background:#4A3019}"
+".pp .ws-panel .vt-chip{border:0;border-radius:0;background:#1A1009;box-shadow:inset 0 5px 9px rgba(0,0,0,.65)}.pp .ws-panel .vt-chip.on{background:var(--accent);color:var(--accent-ink);box-shadow:none}.pp .ws-panel .vt-chip.on small{color:inherit}.pp .ws-panel .vt-chip:hover:not(.on){background:#3A2414}"
/* Bleilettern: Knöpfe */
+".pp .vt-seg,.pp .btn,.pp .ws-tag,.pp .wl-i{border:0;border-radius:3px;color:#16191B;background:linear-gradient(180deg,#E4E7E8,#B4B9BC);box-shadow:inset 0 1px 0 #fff,0 3px 0 #6C7276,0 5px 7px rgba(0,0,0,.45)}"
+".pp .vt-seg{border-radius:3px;font-weight:600}.pp .btn{font-weight:600;min-height:38px;padding:7px 13px;white-space:normal}"
+".pp .vt-seg:hover,.pp .btn:hover:not(:disabled),.pp .ws-tag:hover{color:#000;background:linear-gradient(180deg,#F6F8F8,#C9CED0)}"
+".pp .vt-seg:active,.pp .btn:active:not(:disabled),.pp .gw:active:not(:disabled){transform:translateY(3px);box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}"
+".pp .vt-seg[aria-pressed=\"true\"]{color:var(--accent-ink);background:var(--accent);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),0 3px 0 #6C7276,0 5px 7px rgba(0,0,0,.45)}"
+".pp .btn:disabled{opacity:.5}.pp .ws-pa .ws-clr{color:#7A1410}.pp .ws-pa .ws-done{color:#16191B}"
/* Winkelhaken: die gewählten Themen */
+".pp .ws-sel{gap:5px;margin-top:18px;padding:9px 14px 10px;min-height:56px;border-radius:2px;background:linear-gradient(180deg,#1C1F21,#32373A);border:1px solid #0C0D0E;border-bottom:9px solid #A9833A;border-left:14px solid #8D9296;box-shadow:0 5px 10px rgba(0,0,0,.5)}"
+".pp .ws-tag{font:400 15px var(--cas);padding:5px 9px 5px 11px}.pp .ws-tag b{color:#7A1410}.pp .ws-more{color:#D5DADC}"
/* Hauptknopf */
+".pp .gw{border-radius:4px;font-family:var(--body)}"
+".pp .vt-start .tb-go{padding:15px 28px;font:700 clamp(19px,2.2vw,23px)/1.2 var(--fell);white-space:normal;border:0;color:var(--accent-ink);background:var(--accent);box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 5px 0 #6C7276,0 9px 12px rgba(0,0,0,.5)}.pp .vt-start .tb-go:hover:not([disabled]){filter:brightness(1.08);color:var(--accent-ink);background:var(--accent)}.pp .vt-start .tb-go[disabled]{opacity:1;color:#D3BD9C;background:#4A3320;box-shadow:none}"
+".pp details.ws-code,.pp .ws-share{border-radius:3px;background:#1E130B;border-color:#6A4A2E}.pp .tb-xbar{border-radius:3px;background:#3A2516;margin-bottom:12px}.pp .tb-xbar .tb-x{color:var(--text);border-color:#A98452;border-radius:3px}.pp .tb-xbar .tb-x:hover,.pp .tb-xbar .tb-x:focus-visible{color:var(--accent-ink)}.pp .tb-link{border-radius:2px;flex:1 1 260px;width:auto;margin:0}.pp .ws-share .gw{color:var(--accent-ink);background:var(--accent)}"
+".pp .ws-save{border-radius:3px;border-color:#A98452;background:#2A1A0E}.pp .ws-save h3{font:700 25px/1.2 var(--fell)}"
/* Bedrucktes Papier: LIVE-Blatt, Vorschau, Gut zu wissen */
+".pp .wl,.pp .ws-notes{--text:#1C1712;--muted:#54483A;--bg:#FFFBF1;--surface:#F6ECD6;--surface2:#E3D5B8;--line:#A8967A;--accent:var(--ppi);--accent-ink:#FFF9EC;--ok:#17663B;color-scheme:light;position:relative;color:var(--text);background:var(--pg),linear-gradient(180deg,#F1E5CB,#F7EEDA 120px,#F3E8D0);box-shadow:0 14px 30px rgba(0,0,0,.6),0 0 0 1px #C9B58F}"
+".pp .wl{margin-top:22px;padding:28px clamp(14px,4vw,46px) 36px}"
+".pp .wl::before{content:'IT English \\2767  Arbeitsblatt';display:block;margin:0 0 20px;padding:0 0 12px;text-align:center;font:700 clamp(26px,5vw,46px)/1.05 var(--fell);color:#1C1712;border-bottom:7px double #1C1712}"
+".pp .wl-hud{padding:10px 0 12px;border:0;border-bottom:1px solid #1C1712;border-radius:0;background:none}.pp .ws-full .wl-hud{background:var(--surface);padding:10px 14px 12px}.pp .wl .vt-lbl{color:var(--text)}.pp .wl .gwi-de{color:#54483A}"
+".pp .wl-hpts b,.pp .wl-plus,.pp .wl-streak{color:#8A4B00}.pp .wl-badge{border-radius:2px}"
+".pp .wl-tip{border:1px solid var(--accent);border-radius:2px;background:none}.pp .wl .gw{color:var(--accent-ink);background:var(--accent);border-color:var(--accent)}.pp .wl .gw:hover{filter:brightness(1.18)}.pp .wl .vt-start .tb-go{color:var(--accent-ink);background:var(--accent)}"
+".pp .wl-ex{margin-top:30px;padding:0;border:0;border-radius:0;background:none}.pp .wl-ex h3{padding-bottom:7px;border-bottom:3px solid #1C1712;font:700 clamp(22px,2.6vw,29px)/1.15 var(--fell);color:var(--accent)}"
+".pp .wl-list li,.pp .wl-q,.pp .wl-list .wl-opt,.pp .wl-bank li,.pp .wl-box{font-family:var(--cas)}.pp .wl-q{font-weight:400}.pp .wl-list li{line-height:1.85}.pp .wl-list .wl-opt{font-size:15px}.pp .wl-task{color:var(--text)}"
+".pp .wl-box,.pp .wl-bank{border:1px solid #1C1712;outline:1px solid #1C1712;outline-offset:3px;border-radius:0;margin:12px 4px 18px}"
+".pp .wl-in,.pp .wl-sel{font-family:var(--cas);border-radius:2px;border-color:#A8967A;border-bottom:2px solid #1C1712;background:#FFFBF1;color:#1C1712}.pp .wl-in:disabled,.pp .wl-sel:disabled{-webkit-text-fill-color:#1C1712}"
+".pp .wl-in.ok,.pp .wl-sel.ok{border-color:#17663B;background:#E7F0DC}.pp .wl-in.bad,.pp .wl-sel.bad{border-color:#A3201A;background:#F9E1D6}.pp .wl-res.bad,.pp .wl .vt-fb.bad .res,.pp .wl .ws-dlmsg.bad{color:#A3201A}.pp .wl .ws-dlmsg.wait{color:#6B4A00}.pp .wl-opts.bad .wl-opt:has(input:checked){border-color:#A3201A}"
+".pp .wl-list .wl-opt{border-radius:2px}.pp .wl-ok{border-radius:2px}.pp .wl-stars,.pp .wl-gain,.pp .wl-gain b{color:#B07A08}.pp .wl .ws-save{background:none;border:1px solid #1C1712;outline:1px solid #1C1712;outline-offset:3px;margin:22px 4px 0}.pp .wl .vt-fb{border-radius:2px;background:#FFFBF1}.pp .wl-lvup{color:#1C1712}"
+".pp .tb-doc{border-radius:0;background:#FDF8EC;box-shadow:0 14px 30px rgba(0,0,0,.6),0 0 0 1px #C9B58F}"
+".pp .ws-notes{margin-top:40px;padding:24px clamp(16px,4vw,44px) 30px}.pp .ws-notes h2.sec{margin-top:18px}.pp .ws-notes h2.sec::after{border-color:#1C1712}.pp .ws-notes .sub{max-width:none;font:400 15px/1.75 var(--cas)}@media (min-width:860px){.pp .ws-notes{columns:2;column-gap:40px;column-rule:1px solid #A8967A}.pp .ws-notes>*{break-inside:avoid}.pp .ws-notes>[data-gwp],.pp .ws-notes h2.sec{column-span:all}}"
+".pp .ws-notes .upd{background:none}.pp .ws-notes a,.pp .wl a:not(.wl-i){color:var(--accent);text-decoration:underline}"
/* Vollbild: das Blatt auf der Werkbank */
+".pp #wsApp.ws-full{background:var(--gh),radial-gradient(1100px 700px at 50% 0%,#5A381F,#1A110A 80%)}"
/* Bewegung */
+".pp-bar{transform-origin:500px 112px;transition:transform .25s}.pp:has(.tb-go:hover:not([disabled])) .pp-bar{transform:scaleX(.93)}"
+".pp.go .pp-bar{animation:ppBar 1.9s cubic-bezier(.5,0,.3,1)}.pp.go .pp-pl{animation:ppPl 1.9s cubic-bezier(.5,0,.3,1)}.pp.go .pp-th{animation:ppTh 1.9s cubic-bezier(.5,0,.3,1)}"
+".pp.go .wl,.pp.go .tb-doc{animation:ppOut 1.5s .55s cubic-bezier(.2,.7,.2,1) backwards}"
+"@keyframes ppBar{0%,100%{transform:scaleX(1)}30%,45%{transform:scaleX(.34)}}@keyframes ppPl{0%,100%{transform:none}30%,45%{transform:translateY(5px)}}@keyframes ppTh{0%,100%{transform:none}30%,45%{transform:translateY(22px)}}"
+"@keyframes ppOut{0%{clip-path:inset(0 -40px 100% -40px);transform:translateY(-30px)}100%{clip-path:inset(0 -40px -60px -40px);transform:none}}"
+"@media (max-width:640px){"+P+">main.wrap{padding:0 6px}"+P+">header .top{padding:14px 16px 16px}.pp{margin:0 4px}.pp::before,.pp::after{width:12px}.pp-mech{margin:0 12px}.pp-bed{padding:0 12px 22px}.pp-bed>#wsApp:not(.ws-full){padding:0 4px}.pp .ws-gen{padding:10px 12px 20px}}"
+"@media (prefers-reduced-motion:reduce){.pp *{animation:none!important;transition:none!important}}"
+"@media print{.pp-mech,.pp-foot,.pp::before,.pp::after{display:none}}";
var st=document.createElement("style"); st.setAttribute("data-nt",""); st.textContent=CSS; document.head.appendChild(st);
})();
