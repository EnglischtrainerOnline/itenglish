/* Party-Modus (Musikecke): zweiter Bildschirmschoner, nur zum Entspannen.
   Die Schallplatte ohne Beschriftung dreht sich langsam vor einer Party-Szene. Start: Knopf #czParty auf dem Plattenspieler.
   Kein eigener Ton (nur die Geräusche der Party-Effekte). Dieselben Party-Effekte wie im Bildschirmschoner: Knopf oder Taste P (psfx.js, Abschnitt "Party-Effekte").
   Zweite Fassung BREAK TIME! für den Unterricht (Seite #durchsagen, direkte Adresse #break-party): gleiche Szene, anderes Logo in der Mitte;
   der Timer liegt unten über dem Bild. Dritte Fassung QUIZ TIME! (direkte Adresse #quiz-time): keine Party, sondern ein Quizstudio (Abschnitt "Quizstudio"), mit denselben Knöpfen.
   Die Fassungen stehen in CZ, BT und QT; V ist die gerade offene, O die, mit der die Party geöffnet wurde. Fassungen für den Unterricht (mit id) stehen in LV: neue dort eintragen und ihre id in routeOf() in index.html.
   Umschalter unten in der Mitte (.czp-sw, Tasten 1 bis 3): wechselt zwischen den Fassungen in ALL, ohne die Party zu beenden (swap()).
   Gleiche Maße in allen Fassungen: Das Bild füllt immer das ganze Fenster (FH). Platte, Logo, Discokugeln, Tanzende usw. richten sich nach H = FH minus Höhe
   der Timerleiste (bar()), auch wenn der Timer ausgeblendet ist oder fehlt. Im Streifen darunter stehen weitere Tanzende.
   Alle Lichter ändern sich weich, nichts blitzt. Dazu dezenter Binärcode (Abschnitt "Binärcode"). */
(function(){
"use strict";
/* Wörter zum Lernen (party-words.js), in allen Fassungen */
var PW=window.CZWords;
var btn=document.getElementById("czParty"),page=document.getElementById("page-chillzone"); if(!btn) return;
var TURN=12,BEAT=60/84;                       /* Sekunden pro Umdrehung; Tempo der Tanzenden wie beim Plattenspieler */
/* Farben des Gateways: Cyan #00B2CA führt, dazu Petrolblau, helles Cyan, Mint #3DDC97 und als Akzent Bernstein #FFC857; Grund #0A0F14 */
var COL=[[0,178,202],[0,122,178],[110,228,240],[61,220,151],[255,200,87]];
var calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
var root,cv,g,W=0,H=0,FH=0,S=1,q=1,raf=0,last=0,t=0,open=false,idle=0,slow=0,lock=null;
var disc=null,logo=null,dots=null,spots=[],conf=[],bits=[],cell=20,crowd=[[],[]],extra=[],R=0,cx=0,cy=0;
var CZ={src:"gateway-label-silber.webp",msg:"MUSIKECKE * ",name:"Party-Modus: Schallplatte vor einer Party-Szene",end:"Party beenden"},
    BT={src:"gateway-break-silber.webp",msg:"BREAK TIME! * ",name:"Break Time: Schallplatte vor einer Party-Szene",end:"Pause beenden",id:"break-party"},
    QT={src:"gateway-quiz-silber.webp",msg:"QUIZ TIME! * ",name:"Quiz Time: Quizstudio mit Frage und vier Antworten",end:"Quiz beenden",id:"quiz-time",ch:"?ABCD",quiz:true},LV=[BT,QT],V=CZ,O=CZ,ALL=[[CZ,"Musikecke"],[BT,"Break Time"],[QT,"Quiz Time"]],sw=null;
var PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos;
function hash(i,s){ var x=sin(i*127.1+s*311.7)*43758.5453; return x-Math.floor(x); }
function rgba(c,a){ return "rgba("+(c[0]|0)+","+(c[1]|0)+","+(c[2]|0)+","+a.toFixed(3)+")"; }
/* Farbe wandert langsam durch die Palette */
function tone(i){ var x=((i+t/14)%5+5)%5,a=Math.floor(x),f=x-a,p=COL[a],r=COL[(a+1)%5]; f=f*f*(3-2*f); return [p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f,p[2]+(r[2]-p[2])*f]; }
/* nur die kühlen Farben, für Hintergrund, Dunst und Schein */
function cool(i){ var x=((i+t/16)%4+4)%4,a=Math.floor(x),f=x-a,p=COL[a],r=COL[(a+1)%4]; f=f*f*(3-2*f); return [p[0]+(r[0]-p[0])*f,p[1]+(r[1]-p[1])*f,p[2]+(r[2]-p[2])*f]; }
function pulse(){ var p=(t/BEAT)%1; return calm?.5:.5+.5*cos(TAU*p); }
function layer(w,h){ var c=document.createElement("canvas"); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c; }

/* ---------- Binärcode ----------
   Zeichenregen im Hintergrund (vor allem 0 und 1, dazwischen Code-Zeichen), Bits im Konfetti und eine Gravur in den Rillen der Platte.
   Die Gravur ist echter ASCII-Code für V.msg. Stärke des Regens: RAIN. */
var CH="01{}<>/=;#+$",RAIN=.62;
function ascii(m){ return m.split("").map(function(c){ return ("0000000"+c.charCodeAt(0).toString(2)).slice(-8); }).join(" ")+" "; }
/* jedes Zeichen in jeder Farbe einmal zeichnen, danach nur noch kopieren */
function glyphs(){
  cell=Math.max(13,Math.min(W,H)*.021); var n=Math.ceil(cell*1.5*S);
  bits=COL.concat([[214,250,255]]).map(function(c){ return (CH+(V.ch||"")).split("").map(function(z){ var d=layer(n,n),x=d.getContext("2d"); x.font="700 "+(cell*S).toFixed(1)+"px 'IBM Plex Mono',ui-monospace,Consolas,monospace"; x.textAlign="center"; x.textBaseline="middle"; x.shadowColor=rgba(c,.9); x.shadowBlur=cell*.3*S; x.fillStyle=rgba(c,1); x.fillText(z,n/2,n/2); return d; }); });
}
function bit(c,k,x,y,a){ var w=cell*1.5; g.globalAlpha=a; g.drawImage(bits[c][k],x-w/2,y-w/2,w,w); }
/* Zeichenregen: jede Spalte fällt in eigenem Tempo und setzt immer wieder aus */
function rain(){
  var gap=cell*1.45,cols=Math.ceil(W/gap),rows=Math.ceil(FH/cell),i,j; g.globalCompositeOperation="lighter";
  for(i=0;i<cols;i++){
    var len=9+Math.floor(hash(i,51)*13),span=rows+len+4,pos=t*(2.6+3.6*hash(i,52))+hash(i,53)*span*2,run=Math.floor(pos/span),id=i+run*173;
    if(hash(id,54)>.6) continue;
    var hd=pos-run*span,top=Math.floor(hd),fr=hd-top,c=hash(id,55)<.06?4:Math.floor(hash(id,55)*4),str=RAIN*(.45+.55*hash(id,56)),x=(i+.5)*gap;
    for(j=0;j<=len;j++){ var row=top-j; if(row<0||row>rows) continue;
      var a=j?Math.pow(1-(j-1+fr)/len,1.5):fr,h=hash(i*31+row,57+Math.floor(t/3+hash(row,58))%97),k=h<.86?(h<.43?0:1):2+Math.floor((h-.86)/.14*(CH.length-2));
      if(V.ch&&h>=.95) k=CH.length+Math.floor((h-.95)/.05*V.ch.length);
      if(a<=.01) continue;
      bit(c,k,x,(row+.5)*cell,a*str); if(j<2) bit(5,k,x,(row+.5)*cell,(j?1-fr:fr)*str); } }
  g.globalAlpha=1; g.globalCompositeOperation="source-over";
}

/* ---------- Design (lesson-themes.js) ---------- 
   Die Musikecke merkt sich ihr eigenes Design (Start: Farben des Gateways), die Fassungen für den Unterricht teilen sich eines: GT.scope(). Die alte Ansicht wird weich ausgeblendet. */
var GT=window.GWThemes,TH=null,BG=["#0A0F14","#0b2533","#070b10"];
function fade(){ var o=layer(cv.width,cv.height); try{ o.getContext("2d").drawImage(cv,0,0); o.className="czp-old"; o.style.cssText="width:100%;height:100%"; cv.after(o); requestAnimationFrame(function(){ requestAnimationFrame(function(){ o.style.opacity="0"; }); }); setTimeout(function(){ o.remove(); },1000); }catch(e){} }
/* still = nur die Farben setzen, ohne neu zu zeichnen (swap() blendet selbst über) */
function skin(still){
  if(!GT) return; GT.scope(V.id?"bt":"cz"); var n=GT.cur(); if(n===TH) return; var fresh=!TH; TH=n; BG=n.bg; n.col.forEach(function(c,i){ COL[i]=c; }); mkDots();
  if(!still&&open&&!fresh&&W){ fade(); size(); draw(); }
}
window.addEventListener("gt:change",function(){ if(open) skin(); });
/* Logo: nur die cyanfarbenen Bildpunkte in die Leitfarbe umfärben, Weiß und Schwarz bleiben */
function logoImg(){
  var im=V.img; if(!im||!im.complete||!im.naturalWidth||!TH||TH.base) return im; if(V.tk===TH.id) return V.ti;
  try{ var c=layer(im.naturalWidth,im.naturalHeight),x=c.getContext("2d"),a=TH.col[0],d,i,z; x.drawImage(im,0,0); d=x.getImageData(0,0,c.width,c.height); z=d.data;
    for(i=0;i<z.length;i+=4){ var r=z[i],m=Math.max(z[i+1],z[i+2]); if(m-r<14||z[i+2]<r) continue; var s=Math.min(1,(m-r)/m*1.15),l=m/255; z[i]=a[0]*l*s+r*(1-s); z[i+1]=a[1]*l*s+z[i+1]*(1-s); z[i+2]=a[2]*l*s+z[i+2]*(1-s); }
    x.putImageData(d,0,0); V.tk=TH.id; V.ti=c; return c; }catch(e){ return im; }
}
function mkDots(){ dots=COL.map(function(c){ var d=layer(64,64),x=d.getContext("2d"),r=x.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,rgba(c,1)); r.addColorStop(.45,rgba(c,.55)); r.addColorStop(1,rgba(c,0)); x.fillStyle=r; x.fillRect(0,0,64,64); return d; }); }

/* ---------- Aufbau ---------- */
function build(){
  root=document.createElement("div"); root.className="czp"; root.hidden=true; root.tabIndex=-1;
  root.setAttribute("role","dialog"); root.setAttribute("aria-modal","true"); 
  root.innerHTML='<canvas aria-hidden="true"></canvas><button type="button" class="czp-x"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span></span></button><p class="czp-msg" role="status"></p>';
  document.body.appendChild(root); cv=root.firstChild; g=cv.getContext("2d");
  root.querySelector(".czp-x").addEventListener("click",close); switcher(); effects();
  root.addEventListener("dblclick",function(e){ if(!e.target.closest("button,.ps-party,.bw")&&!(host&&PSParty.klick())) close(); });
  ["pointermove","pointerdown","keydown","focusin"].forEach(function(n){ root.addEventListener(n,wake); });
  mkDots();
}
/* ---------- Umschalter Musikecke / Break Time / Quiz Time ---------- */
function switcher(){
  var st=document.createElement("style"); st.textContent=
  '.czp-sw{position:absolute;left:50%;bottom:calc(max(var(--czp-b,0px),var(--lt-h,0px)) + 18px);transform:translateX(-50%);display:flex;gap:4px;padding:4px;border:1px solid #00B2CA;border-radius:28px;background:rgba(10,15,20,.86);transition:opacity .4s}.czp .czp-sw{border-color:var(--th-a,#00B2CA)}'+
  '.czp-sw button{min-height:44px;padding:0 20px;border:0;border-radius:22px;background:none;color:#fff;font:600 15px Outfit,sans-serif;white-space:nowrap;cursor:pointer}.czp-sw button:hover{background:rgba(255,255,255,.14)}'+
  '.czp-sw [aria-pressed=true],.czp-sw [aria-pressed=true]:hover{background:#00B2CA;color:#04222a}.czp .czp-sw [aria-pressed=true]{background:var(--th-a,#00B2CA);color:var(--th-ink,#04222a)}'+
  '.czp-sw button:focus-visible{outline:3px solid #fff;outline-offset:2px}.czp-idle .czp-sw:not(:has(:focus-visible)){opacity:0;pointer-events:none}'+
  '@media(max-width:480px){.czp-sw button{padding:0 12px;font-size:14px}}@media(prefers-reduced-motion:reduce){.czp-sw{transition:none}}';
  document.head.appendChild(st);
  sw=document.createElement("div"); sw.className="czp-sw"; sw.setAttribute("role","group"); sw.setAttribute("aria-label","Party wechseln");
  ALL.forEach(function(a,i){ var b=document.createElement("button"); b.type="button"; b.textContent=a[1]; b.title=a[1]+" (Taste "+(i+1)+")"; b.addEventListener("click",function(){ swap(a[0]); }); sw.appendChild(b); });
  root.insertBefore(sw,root.querySelector(".czp-msg"));
}
/* Beschriftung passend zur Fassung V. Die Knöpfe (Designs, Farben, Timer, Wörter, Party-Mix, Party-Effekte) sind in allen Fassungen gleich */
function dress(){ root.classList.add("czp-bt"); root.setAttribute("aria-label",V.name); root.querySelector(".czp-x span").textContent=V.end; ALL.forEach(function(a,i){ sw.children[i].setAttribute("aria-pressed",String(a[0]===V)); }); }
/* Fassung wechseln, während die Party läuft: Vollbild, Effekte, Musik und Timer laufen weiter, die Seite dahinter bleibt */
function swap(v){
  if(!open||v===V) return; fade();
  V=v; load(V); dress(); skin(true); timer(); size(); draw(); wake();
  var f=document.activeElement; if(!f||!root.contains(f)||!f.getClientRects().length) root.focus({preventScroll:true});
}
/* ---------- Party-Effekte (psfx.js) ---------- */
var tb=null,fxB=null,host=null,ac=null,out=null,mt=0;
function hex(c){ return "#"+c.map(function(v){ return ("0"+v.toString(16)).slice(-2); }).join(""); }
function effects(){
  if(!window.PSParty||!PSParty.mount) return; var A=window.PSaver.api,m=root.querySelector(".czp-msg"),b=document.createElement("button");
  b.type="button"; b.className="czp-x czp-fx"; b.setAttribute("aria-expanded","false"); b.setAttribute("aria-controls","psParty"); b.innerHTML=PSParty.icon; fxB=b; var row=document.createElement("div"),d=document.createElement("button"); row.className="czp-row"; d.type="button"; d.className="czp-x czp-mix"; d.title="Party zufällig mischen"; d.innerHTML=PSParty.mixIcon; d.addEventListener("click",function(){ PSParty.mix(); }); row.appendChild(d); row.appendChild(b); tb=document.createElement("button"); tb.type="button"; tb.className="czp-x czp-lt"; tb.textContent="Timer"; tb.addEventListener("click",function(){ var l=window.LessonTimer; if(l) l.show(!l.shown()); }); row.insertBefore(tb,d); if(GT) [["d",GT.icon,"Design wechseln (Taste D, Pfeiltasten links und rechts)"],["c",GT.iconC,"Farben wechseln (Taste C)"]].forEach(function(z){ var ds=document.createElement("button"); ds.type="button"; ds.className="czp-x czp-ds"; ds.dataset.m=z[0]; ds.title=z[2]; ds.setAttribute("aria-expanded","false"); ds.innerHTML=z[1]; ds.addEventListener("click",function(e){ GT.toggle(z[0],!e.detail); }); row.insertBefore(ds,tb); }); var rw=row,mixB=d; root.insertBefore(row,m); b.addEventListener("click",function(){ PSParty.show(!PSParty.open()); });
  host={root:root,canvas:cv,btn:b,start:function(){},running:function(){ return open; },wake:wake,closePanels:function(){ if(PW) PW.show(false); },rewords:function(){},colors:function(){ return COL.map(hex); },
    say:function(s,ms){ clearTimeout(mt); m.textContent=s; m.classList.add("on"); mt=setTimeout(function(){ m.classList.remove("on"); },ms||2000); },
    /* Läuft die Musik des Bildschirmschoners, folgen die Effekte ihr; sonst dem Takt der Tanzenden */
    lev:function(){ if(A.running()) return A.lev(); var p=pulse(); return [.25+.45*p,.35,.3]; },
    spec:function(u){ return A.running()?A.spec(u):.2+.3*pulse()*(1-u*.5)+.18*(.5+.5*sin(t*2.1+u*17))+.12*sin(t*1.3+u*31); },
    audio:function(){ var a=A.audio(); if(a) return a; if(!ac){ var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return null; try{ ac=new AC(); }catch(e){ return null; } var l=ac.createDynamicsCompressor(); l.threshold.value=-16; l.ratio.value=8; out=ac.createGain(); out.gain.value=.32; out.connect(l); l.connect(ac.destination); } if(ac.state!=="running"){ ac.resume().catch(function(){}); } return {ac:ac,out:out}; }};
  if(PW) PW.mount(host,rw,mixB);
  cv.addEventListener("click",function(e){ if(e.detail<3) PSParty.click(e); });
  root.addEventListener("keydown",function(e){ if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; var n=/^[1-9]$/.test(e.key)&&ALL[e.key-1]; if(n){ e.preventDefault(); if(!e.repeat) swap(n[0]); return; } if(GT&&(e.key==="ArrowRight"||e.key==="ArrowLeft")){ e.preventDefault(); if(!e.repeat) GT.step(e.key==="ArrowRight"?1:-1); return; } if((words()&&PW.key(e))||PSParty.key(e.key)) e.preventDefault(); });
}
/* Höhe der Timerleiste in dieser Fenstergröße, gemessen an einer unsichtbaren Kopie; je Fenstergröße nur einmal, damit nichts springt */
var barKey="",barH=0;
function bar(){
  var b=document.querySelector(".lt-bar"),k=root.clientWidth+"x"+root.clientHeight; if(!b) return 0; if(k===barKey) return barH;
  var c=b.cloneNode(true),had=root.classList.contains("czp-bt"),i=c.querySelector("input"); c.hidden=false; c.classList.remove("lt-end"); c.style.visibility="hidden"; if(i){ i.removeAttribute("id"); i.classList.remove("h"); }
  root.classList.add("czp-bt"); document.body.appendChild(c); barH=Math.round(c.getBoundingClientRect().height); c.remove(); root.classList.toggle("czp-bt",had);
  if(document.readyState==="complete") barKey=k; return barH;
}
function size(){
  if(!open) return;
  W=root.clientWidth; FH=root.clientHeight; if(!W||!FH) return;
  var B=Math.min(bar(),FH*.4); H=FH-B; root.style.setProperty("--czp-b",B+"px");
  S=Math.min(window.devicePixelRatio||1,1.75,Math.sqrt(2.8e6/(W*FH)))*q;
  cv.width=Math.round(W*S); cv.height=Math.round(FH*S);
  R=Math.min(W*.43,H*.335); cx=W/2; cy=H*.45; glyphs();
  if(V.quiz){ stage(); disc=wall(); logo=label(R); if(words()) PW.resize(W,H,S,{cx:cx,cy:cy,r:R*1.12,bot:Q.y/H-.015}); return; }
  disc=record(); logo=label(); people(); if(words()) PW.resize(W,H,S,{cx:cx,cy:cy,r:R*.4});
  var i; spots=[]; for(i=0;i<84;i++) spots.push({x:hash(i,1),y:hash(i,2)*.86,r:.5+hash(i,3),v:.5+.5*hash(i,4),c:i%5,p:hash(i,5)*TAU});
  conf=[]; for(i=0;i<46;i++) conf.push({x:hash(i,11),y:hash(i,12),v:.016+.02*hash(i,13),r:hash(i,14)*TAU,w:.6+hash(i,15)*1.6,c:i%5,s:.6+.6*hash(i,16)});
}

/* Schallplatte einmal zeichnen, danach nur noch drehen */
function record(){
  var n=Math.round(R*2*S),c=layer(n,n),x=c.getContext("2d"),r=n/2,i,a,k,L=r*.365; x.translate(r,r);
  function circ(q0){ x.beginPath(); x.arc(0,0,q0,0,TAU); }
  var v=x.createRadialGradient(0,0,L,0,0,r); v.addColorStop(0,"#17181b"); v.addColorStop(.93,"#0b0c0e"); v.addColorStop(.965,"#2c2e33"); v.addColorStop(1,"#060607");
  circ(r-1); x.fillStyle=v; x.fill();
  var gap=Math.max(1.7,r/170); x.lineWidth=Math.max(.6,gap*.45);
  for(i=0,a=L*1.12;a<r*.955;a+=gap,i++){ circ(a); x.strokeStyle="rgba(255,255,255,"+(.03+.11*hash(i,7)).toFixed(3)+")"; x.stroke(); }
  x.strokeStyle="#020203"; x.lineWidth=r*.013; [.49,.6,.705,.81,.895].forEach(function(f){ circ(r*f); x.stroke(); });
  /* feine Lichtspuren, damit man die Drehung sieht */
  x.lineCap="round"; for(i=0;i<16;i++){ k=r*(.44+.5*hash(i,21)); a=hash(i,22)*TAU; x.beginPath(); x.arc(0,0,k,a,a+.3+.6*hash(i,23)); x.lineWidth=r*.004; x.strokeStyle="rgba(255,255,255,"+(.12+.16*hash(i,24)).toFixed(3)+")"; x.stroke(); }
  /* Binärcode in den Pausenrillen, dreht sich mit */
  x.textAlign="center"; x.textBaseline="middle"; var code=ascii(V.msg),fs=Math.max(7*S,r*.021);
  x.font="700 "+fs.toFixed(1)+"px 'IBM Plex Mono',ui-monospace,Consolas,monospace";
  [.49,.6,.705,.81,.895].forEach(function(f,o){ var N=Math.floor(TAU*r*f/(fs*.8)/9)*9,j;                       /* nur ganze Bytes */
    circ(r*f); x.strokeStyle="#050607"; x.lineWidth=fs*1.25; x.stroke();
    for(j=0;j<N;j++){ var z=code[j%code.length]; if(z===" ") continue; x.save(); x.rotate(j/N*TAU+o*1.1); x.translate(0,-r*f); x.fillStyle=rgba(COL[o%2?3:2],z==="1"?.6:.36); x.fillText(z,0,0); x.restore(); } });
  circ(L*1.03); x.fillStyle="#0b0c0d"; x.fill();
  return c;
}

/* Mitte: das Gateway-Bild (Kapuzenfigur mit Laptop) (bei Break Time und Quiz Time mit deren Titel); steht still, damit die Schrift lesbar bleibt */
function label(rad){
  var L=rad||R*.365,n=Math.round(L*2*S),c=layer(n,n),x=c.getContext("2d"),r=n/2; x.translate(r,r);
  function circ(q0){ x.beginPath(); x.arc(0,0,q0,0,TAU); }
  circ(r*.985); x.fillStyle=rgba(COL[0],1); x.fill(); circ(r*.945); x.fillStyle="#010101"; x.fill();
  var img=logoImg(); if(img&&(img.naturalWidth||img.getContext)&&img.complete!==false){ x.save(); circ(r*.945); x.clip(); x.imageSmoothingQuality="high"; x.drawImage(img,-r*.945,-r*.945,r*1.89,r*1.89); x.restore(); }
  return c;
}

/* ---------- Tanzende ---------- */
function people(){
  var row,i,n,u,gap,b=Math.min(H,W*1.5); crowd=[[],[]];
  for(row=0;row<2;row++){ u=b*(row?.033:.023); gap=u*(row?5.3:4.5); n=Math.ceil(W/gap)+2;
    for(i=0;i<n;i++){ var s=row*100+i; crowd[row].push({x:(i-.5+(row?.2:.55)+(hash(s,31)-.5)*.5)*gap+(W-(n-1)*gap)/2,y:H-u*(row?2.7:5.4)-hash(s,32)*u*1.5,u:u*(.9+.2*hash(s,33)),p:hash(s,34),arm:Math.floor(hash(s,35)*5),hair:Math.floor(hash(s,36)*6),d:hash(s,37)<.5?-1:1,c:i%5}); } }
  /* weitere Reihen im Streifen hinter der Timerleiste, ohne erhobene Arme */
  extra=[]; for(row=0,u=b*.033,gap=u*5.3;H+u*(1.5+row*3.2)<FH;row++){ n=Math.ceil(W/gap)+2; for(i=0;i<n;i++){ var e=300+row*100+i; extra.push({x:(i-.5+(row%2?.2:.7)+(hash(e,31)-.5)*.5)*gap+(W-(n-1)*gap)/2,y:H+u*(1.5+row*3.2)+hash(e,32)*u*.6,u:u*(.9+.2*hash(e,33)),p:hash(e,34),arm:0,hair:Math.floor(hash(e,36)*6),d:hash(e,37)<.5?-1:1,c:i%5}); } }
  /* ein Gast mit Kapuze, wie auf dem Logo */
  var f=crowd[1]; if(f.length>4) f[Math.floor(f.length*.72)].hair=9;
}
function limb(x0,y0,x1,y1,x2,y2,w){ g.lineWidth=w; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }
function body(p,dy){
  var u=p.u,ph=t/BEAT+p.p*.24,k=calm?.25:1,bob=(1-cos(TAU*ph))*.17*u*k,sw=sin(PI*ph+p.p*2)*.42*u*k,x=p.x+sw*.5,y=p.y+bob+dy,hx=x+sw*.55,tilt=sin(PI*ph+p.p*2)*.13*k;
  /* Oberkörper */
  g.beginPath(); g.moveTo(x-.42*u,y+.7*u); g.quadraticCurveTo(x-.5*u,y+1.45*u,x-1.5*u,y+1.7*u); g.quadraticCurveTo(x-2.05*u,y+1.9*u,x-1.95*u,y+3*u); g.lineTo(x-1.55*u,FH+9); g.lineTo(x+1.55*u,FH+9); g.lineTo(x+1.95*u,y+3*u); g.quadraticCurveTo(x+2.05*u,y+1.9*u,x+1.5*u,y+1.7*u); g.quadraticCurveTo(x+.5*u,y+1.45*u,x+.42*u,y+.7*u); g.closePath(); g.fill();
  /* Kopf und Haare */
  g.save(); g.translate(hx,y); g.rotate(tilt); g.beginPath();
  if(p.hair===9){ g.moveTo(0,-1.6*u); g.bezierCurveTo(.75*u,-1.45*u,1.25*u,-.7*u,1.2*u,.1*u); g.quadraticCurveTo(1.15*u,1*u,1.5*u,1.7*u); g.lineTo(-1.5*u,1.7*u); g.quadraticCurveTo(-1.15*u,1*u,-1.2*u,.1*u); g.bezierCurveTo(-1.25*u,-.7*u,-.75*u,-1.45*u,0,-1.6*u); }
  else { g.ellipse(0,0,.8*u,1.03*u,0,0,TAU);
    if(p.hair===1){ g.moveTo(.55*u,-1.2*u); g.arc(.1*u,-1.25*u,.45*u,0,TAU); }
    else if(p.hair===2){ g.moveTo(1.2*u,-.3*u); g.arc(0,-.35*u,1.2*u,0,TAU); }
    else if(p.hair===3){ g.moveTo(-.95*u,-.2*u); g.quadraticCurveTo(-.9*u,-1.3*u,0,-1.25*u); g.quadraticCurveTo(.9*u,-1.3*u,.95*u,-.2*u); g.quadraticCurveTo(1.05*u,1*u,1.15*u,1.6*u); g.lineTo(-1.15*u,1.6*u); g.quadraticCurveTo(-1.05*u,1*u,-.95*u,-.2*u); }
    else if(p.hair===4){ g.moveTo(-.86*u,-.35*u); g.quadraticCurveTo(-.8*u,-1.25*u,0,-1.2*u); g.quadraticCurveTo(.8*u,-1.25*u,.86*u,-.35*u); g.closePath(); g.moveTo(p.d*.95*u+.72*u,-.36*u); g.ellipse(p.d*.95*u,-.36*u,.72*u,.13*u,p.d*.08,0,TAU); } }
  g.fill();
  if(p.hair===5){ g.lineWidth=.2*u; g.beginPath(); g.arc(0,-.1*u,1.02*u,PI*1.05,PI*1.95); g.stroke(); g.beginPath(); g.ellipse(-.92*u,.05*u,.26*u,.42*u,0,0,TAU); g.ellipse(.92*u,.05*u,.26*u,.42*u,0,0,TAU); g.fill(); }
  g.restore();
  /* Arme */
  var a=sin(PI*ph+p.p*5)*k,sy=y+2.05*u,w=.62*u;
  function up(d,h){ var ex=x+d*(2.25+.2*a*d)*u,ey=sy-(.75+.2*h)*u,zx=x+d*(1.75+.0*h)*u+a*.6*u,zy=sy-(3+.7*h)*u-bob*.8; limb(x+d*1.6*u,sy,ex,ey,zx,zy,w); g.beginPath(); g.arc(zx,zy-.15*u,.42*u,0,TAU); g.fill(); }
  if(p.arm===1||p.arm===2){ up(-1,p.p); up(1,1-p.p); } else if(p.arm===3){ up(p.d,.8); }
}
function dancers(row,X){
  var L=X||crowd[row],i,p; g.lineCap=g.lineJoin="round";
  for(i=0;i<L.length;i++){ p=L[i]; var c=tone(p.c*.6+row);
    g.fillStyle=g.strokeStyle=rgba([c[0]*.62,c[1]*.62,c[2]*.62],1); body(p,0);                 /* farbige Lichtkante */
    g.fillStyle=g.strokeStyle=row?"#04080c":"#0c1a25"; body(p,p.u*(row?.085:.1)); }
}

/* ---------- Quizstudio (nur QUIZ TIME!) ----------
   Logo im Countdown-Ring, Kandidaten an Pulten mit Buzzern, darunter eine Frage und die Antworten A bis D.
   Die Fragen in QS sind nur Aufwärmfragen zur Ansage, kein Lernstoff: [Frage, vier Antworten, richtige Nummer oder -1 = alle richtig]. */
var QS=[["Are you ready for the quiz?",["Yes, I am!","Of course!","Absolutely!","Let’s start!"],-1],
  ["How do you answer a quiz question?",["Read it carefully","Think about it","Choose an answer","Do all of these"],3],
  ["You are not sure. What do you do?",["Unplug the router","Close the laptop","Make a smart guess","Hide under the desk"],2],
  ["Which answer is correct?",["Not this one","This one!","Try answer B","Ask answer B"],1]];
var QL=18,OK=[61,220,151],Q={},desks=[],room=1;                                   /* QL = Sekunden pro Frage */
function ease(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
function mixc(a,b,f){ return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]; }
function dark(c,f){ return mixc([8,13,19],c,f); }
/* Aufteilung: quer zwei Antworten nebeneinander, hoch vier untereinander */
function stage(){
  var wide=W>H*1.05,i,xs,w,u; cx=W/2; desks=[];
  if(wide){ R=Math.min(H*.252,W*.2); cy=H*.314; w=Math.min(W*.9,H*1.62); Q={x:(W-w)/2,w:w,y:H*.618,h:H*.092,ay:H*.726,ah:H*.075,gy:H*.015,gx:w*.022,n:2};
    xs=W>H*1.5?[.095,.235,.765,.905]:[.125,.875]; Q.fl=H*.585; u=Math.min(H*.03,W*(xs.length>2?.0165:.021)); }
  else { R=Math.min(W*.36,H*.155); cy=H*.115+R*1.12; w=W*.92; Q={x:(W-w)/2,w:w,y:H*.625,h:H*.062,ay:H*.698,ah:H*.044,gy:H*.009,gx:0,n:1};
    xs=[.17,.83]; Q.fl=H*.605; u=Math.min(H*.015,W*.032); }
  for(i=0;i<xs.length;i++) desks.push({x:W*xs[i],u:u,y:Q.fl,p:hash(i,71),k:i});
}
/* Studiowand: Lichtbögen und große Fragezeichen, einmal gezeichnet */
function wall(){
  var c=layer(W*S,FH*S),x=c.getContext("2d"),i,m=Math.min(W,H),f="px Outfit,system-ui,sans-serif"; x.scale(S,S); x.textAlign="center"; x.textBaseline="middle";
  for(i=4;i>=0;i--){ var r=R*(1.42+i*.36); x.beginPath(); x.arc(cx,cy,r,0,TAU); x.lineWidth=R*.2; x.strokeStyle=rgba(COL[i%2?1:0],.13-.018*i); x.stroke(); x.lineWidth=Math.max(1,m*.0022); x.strokeStyle=rgba(COL[2],.3-.045*i); x.beginPath(); x.arc(cx,cy,r-R*.1,0,TAU); x.stroke(); }
  var n=W>H?14:12; for(i=0;i<n;i++){ var px=W*((i+.5)/n),py=H*(.05+.5*hash(i,81)),fs=m*(.1+.14*hash(i,82)); if(Math.abs(px-cx)<R*1.25&&W>H) continue; x.save(); x.translate(px,py); x.rotate((hash(i,83)-.5)*.6); x.font="700 "+fs+f; x.lineWidth=Math.max(1.2,m*.003); x.strokeStyle=rgba(COL[i%4],.34); x.strokeText("?",0,0); x.fillStyle=rgba(COL[i%4],.07); x.fillText("?",0,0); x.restore(); }
  /* Boden */
  var y=Q.fl,b=x.createLinearGradient(0,y,0,FH); b.addColorStop(0,rgba(dark(COL[0],.3),1)); b.addColorStop(.35,rgba(dark(COL[1],.12),1)); b.addColorStop(1,"#070b10"); x.fillStyle=b; x.fillRect(0,y,W,FH-y);
  x.strokeStyle=rgba(COL[0],.16); x.lineWidth=1; x.beginPath(); for(i=-14;i<=14;i++){ x.moveTo(cx+i*W*.045,y); x.lineTo(cx+i*W*.16,FH); } for(i=1;i<7;i++){ var fy=y+(FH-y)*i*i/36; x.moveTo(0,fy); x.lineTo(W,fy); } x.stroke();
  x.fillStyle=rgba(COL[2],.6); x.fillRect(0,y-1,W,2);
  return c;
}
/* Kasten mit Spitzen links und rechts */
function plate(x,y,w,h){ var k=h*.42; g.beginPath(); g.moveTo(x,y+h/2); g.lineTo(x+k,y); g.lineTo(x+w-k,y); g.lineTo(x+w,y+h/2); g.lineTo(x+w-k,y+h); g.lineTo(x+k,y+h); g.closePath(); }
function fit(s,f,max,wt){ g.font=wt+" "+f+"px Outfit,system-ui,sans-serif"; var w=g.measureText(s).width; if(w>max){ f*=max/w; g.font=wt+" "+f+"px Outfit,system-ui,sans-serif"; } }
function tick(x,y,r){ g.lineWidth=r*.34; g.lineCap=g.lineJoin="round"; g.beginPath(); g.moveTo(x-r*.55,y+r*.02); g.lineTo(x-r*.12,y+r*.45); g.lineTo(x+r*.6,y-r*.42); g.stroke(); }
/* Kandidat hinter dem Pult; hit = 0 bis 1, Hand auf dem Buzzer */
function guest(d,hit,done){
  var u=d.u,c=tone(d.k*1.2),sw=calm?0:sin(t*.8+d.p*9)*.09*u,x=d.x+sw,top=d.y-5.2*u,y=top-3.5*u-hit*.25*u,j;
  for(j=0;j<2;j++){ g.save(); if(!j) g.translate(0,-.1*u); g.fillStyle=g.strokeStyle=j?"#0b1620":rgba(mixc([20,40,52],c,.75),1);
    g.beginPath(); g.moveTo(x-2*u,top+u); g.quadraticCurveTo(x-2*u,y+1.6*u,x-.5*u,y+1.35*u); g.lineTo(x-.42*u,y+.6*u); g.lineTo(x+.42*u,y+.6*u); g.lineTo(x+.5*u,y+1.35*u); g.quadraticCurveTo(x+2*u,y+1.6*u,x+2*u,top+u); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(x,y,.85*u,1.05*u,0,0,TAU);
    if(d.k===1){ g.moveTo(x+.5*u,y-1.25*u); g.arc(x+.05*u,y-1.25*u,.46*u,0,TAU); } if(d.k===2){ g.moveTo(x,y-1.6*u); g.bezierCurveTo(x+.75*u,y-1.45*u,x+1.25*u,y-.7*u,x+1.2*u,y+.1*u); g.quadraticCurveTo(x+1.15*u,y+u,x+1.5*u,y+1.7*u); g.lineTo(x-1.5*u,y+1.7*u); g.quadraticCurveTo(x-1.15*u,y+u,x-1.2*u,y+.1*u); g.bezierCurveTo(x-1.25*u,y-.7*u,x-.75*u,y-1.45*u,x,y-1.6*u); } if(d.k===3){ g.moveTo(x-1.05*u,y-.25*u); g.arc(x,y-.25*u,1.05*u,PI,TAU); g.lineTo(x+1.05*u,y+1.35*u); g.lineTo(x-1.05*u,y+1.35*u); g.closePath(); } g.fill();
    limb(x+1.6*u,y+2.1*u,x+2.5*u,top-.6*u,d.x+(2.4-1.15*hit)*u,top-(.1+.75*hit)*u,.62*u); g.restore(); }
  /* Buzzer */
  g.fillStyle="#1b2a36"; g.fillRect(d.x+.35*u,top-.28*u,1.5*u,.3*u); g.fillStyle=rgba(hit>.5?OK:COL[4],1); g.beginPath(); g.ellipse(d.x+1.1*u,top-.25*u,.6*u,(.52-.2*hit)*u,0,PI,TAU); g.fill();
  if(hit>0){ g.globalCompositeOperation="lighter"; glow(d.x+1.1*u,top-.4*u,3*u,OK,.55*hit*g.globalAlpha); g.globalCompositeOperation="source-over"; }
  /* Pult mit Nummer */
  var q0=g.createLinearGradient(0,top,0,d.y); q0.addColorStop(0,rgba(dark(c,.42),1)); q0.addColorStop(1,rgba(dark(c,.14),1)); g.fillStyle=q0; g.beginPath(); g.moveTo(d.x-3*u,top); g.lineTo(d.x+3*u,top); g.lineTo(d.x+2.5*u,d.y+.5*u); g.lineTo(d.x-2.5*u,d.y+.5*u); g.closePath(); g.fill();
  g.fillStyle=rgba(hit>.5?OK:c,1); g.fillRect(d.x-3.1*u,top-.02*u,6.2*u,.26*u);
  g.fillStyle="#060b10"; g.fillRect(d.x-1.5*u,top+1.2*u,3*u,2.4*u); g.strokeStyle=rgba(hit>.5?OK:c,.9); g.lineWidth=Math.max(1,.1*u); g.strokeRect(d.x-1.5*u,top+1.2*u,3*u,2.4*u);
  g.fillStyle=g.strokeStyle=rgba(hit>.5?OK:mixc(c,[255,255,255],.4),1); g.textAlign="center"; g.textBaseline="middle"; if(done&&hit>.5) tick(d.x,top+2.4*u,.8*u); else { g.font="700 "+1.9*u+"px Outfit,system-ui,sans-serif"; g.fillText(String(d.k+1),d.x,top+2.5*u); }
}
/* Ablauf einer Frage: 0 bis 1,6 s Frage, dann die Antworten, 4,4 bis 12 s Bedenkzeit, danach Auflösung */
function studio(E,k1,m){
  var i,c,no=Math.max(0,Math.floor(t/QL)),s=Math.max(0,t-no*QL),q0=QS[no%QS.length],left=1-Math.max(0,Math.min(1,(s-4.4)/7.6)),won=ease((s-12)/.6),out=1-ease((s-QL+.7)/.7),inn=ease(s/.8);
  if(TH&&TH.m!=="code"){ g.globalAlpha=.6; GT.motif(g,W,FH,t,m*.062,TH); g.globalAlpha=1; } else rain();
  g.globalCompositeOperation="source-over"; g.globalAlpha=1; g.drawImage(disc,0,0,W,FH);
  /* ruhige Studiostrahler auf die Mitte */
  g.globalCompositeOperation="lighter"; for(i=0;i<4;i++){ c=cool(i*.9); var bx=W*[.04,.3,.7,.96][i],an=Math.atan2(bx-cx,cy+H*.3)+(calm?0:sin(t*.16+i*1.7)*.07),len=H*.95,lg; g.save(); g.translate(bx,-H*.02); g.rotate(an); lg=g.createLinearGradient(0,0,0,len); lg.addColorStop(0,rgba(c,.2)); lg.addColorStop(1,rgba(c,0)); g.fillStyle=lg; for(var z=1;z<=5;z++){ g.globalAlpha=.42; g.beginPath(); g.moveTo(-4,0); g.lineTo(4,0); g.lineTo(len*.035*z,len); g.lineTo(-len*.035*z,len); g.fill(); } g.restore(); }
  g.globalAlpha=1; g.globalCompositeOperation="source-over";
  if(E.a>0){ g.globalAlpha=1; g.drawImage(E.c,0,0,W,FH); }
  /* Kandidaten: in der Bedenkzeit drückt einer nach dem anderen */
  room+=((words()&&PW.wanted()?0:1)-room)*.06; if(room<.01) room=0;                 /* mit eingeblendeten Wörtern gehen die Kandidaten zur Seite */
  if(k1*room>0) for(i=0;i<desks.length;i++){ g.globalAlpha=k1*room; guest(desks[i],ease((s-6-1.5*((i+no)%desks.length))/.35)*out,s>=12); }
  g.globalAlpha=1;
  /* Logo im Countdown-Ring: 60 Striche, die in der Bedenkzeit ablaufen */
  g.globalCompositeOperation="lighter"; glow(cx,cy,R*1.7,won>0?mixc(COL[0],OK,won*out):COL[0],.4); g.globalCompositeOperation="source-over";
  g.fillStyle="#05090d"; g.beginPath(); g.arc(cx,cy,R*1.19,0,TAU); g.fill();
  g.save(); g.translate(cx,cy); for(i=0;i<60;i++){ var on=s<4.4?ease(s*18-i):s<12?ease(left*60-i):won*out; c=s>=12?OK:left<.25&&s>4.4?COL[4]:COL[0]; g.save(); g.rotate(i/60*TAU); g.fillStyle=rgba(mixc(dark(COL[0],.28),c,on),1); g.fillRect(-R*.021,-R*1.155,R*.042,R*(i%5?.08:.115)); g.restore(); } g.restore();
  g.drawImage(logo,cx-R,cy-R,2*R,2*R);
  /* Frage */
  var x=Q.x,w=Q.w,L=Math.max(1.5,m*.0035); g.textBaseline="middle"; g.textAlign="center"; g.lineJoin="round";
  g.strokeStyle=rgba(COL[0],.75); g.lineWidth=L; g.beginPath(); g.moveTo(0,Q.y+Q.h/2); g.lineTo(W,Q.y+Q.h/2); g.stroke();
  plate(x,Q.y,w,Q.h); g.fillStyle=rgba(dark(COL[0],.13),1); g.fill(); g.strokeStyle=rgba(COL[0],1); g.lineWidth=L*1.3; g.stroke();
  fit(q0[0],Q.h*(Q.n>1?.5:.42),w-Q.h*1.6,700); g.globalAlpha=inn*out; g.fillStyle="#fff"; g.fillText(q0[0],cx,Q.y+Q.h*.53); g.globalAlpha=1;
  /* Antworten A bis D; das Licht wandert in der Bedenkzeit */
  var aw=(w-Q.gx*(Q.n-1))/Q.n,cur=s>4.4&&s<12?Math.floor((s-4.4)/.95)%4:-1;
  for(i=0;i<4;i++){ var ax=x+(i%Q.n)*(aw+Q.gx),ay=Q.ay+Math.floor(i/Q.n)*(Q.ah+Q.gy),h=Q.ah,al=ease((s-1.5-i*.6)/.5)*out,ok=q0[2]<0||q0[2]===i,hi=cur===i?1:0,gr=ok?won*out:0,dim=1-(ok?0:.55*won*out);
    c=COL[i%4===3?4:i%4];
    if(gr>0){ g.globalCompositeOperation="lighter"; glow(ax+aw/2,ay+h/2,aw*.55,OK,.16*gr); g.globalCompositeOperation="source-over"; }
    g.globalAlpha=1; g.strokeStyle=rgba(COL[0],.4); g.lineWidth=L; g.beginPath(); if(i%Q.n===0){ g.moveTo(0,ay+h/2); g.lineTo(ax,ay+h/2); } if(i%Q.n===Q.n-1){ g.moveTo(ax+aw,ay+h/2); g.lineTo(W,ay+h/2); } g.stroke();
    plate(ax,ay,aw,h); g.fillStyle=rgba(mixc(dark(c,.13+.2*hi),dark(OK,.5),gr),1); g.fill(); g.globalAlpha=dim; g.strokeStyle=rgba(mixc(hi?mixc(c,[255,255,255],.55):c,OK,gr),1); g.lineWidth=L*(1+hi*.8+gr); g.stroke();
    var bx2=ax+h*.92,by=ay+h/2,br=h*.33; g.fillStyle=rgba(mixc(c,OK,gr),1); g.beginPath(); g.arc(bx2,by,br,0,TAU); g.fill(); g.fillStyle="#06131a"; g.textAlign="center"; g.font="700 "+h*.44+"px Outfit,system-ui,sans-serif"; g.fillText("ABCD"[i],bx2,by+h*.025);
    g.globalAlpha=al*dim; g.textAlign="left"; fit(q0[1][i],h*(Q.n>1?.44:.46),aw-h*3,600); g.fillStyle="#fff"; g.fillText(q0[1][i],ax+h*1.5,by+h*.03);
    if(gr>0){ g.globalAlpha=gr; g.strokeStyle=rgba(OK,1); tick(ax+aw-h*.95,by,h*.3); } }
  g.globalAlpha=1;
}

/* ---------- Szene ---------- */
function glow(x,y,r,c,a){ var q0=g.createRadialGradient(x,y,0,x,y,r); q0.addColorStop(0,rgba(c,a)); q0.addColorStop(1,rgba(c,0)); g.fillStyle=q0; g.fillRect(x-r,y-r,2*r,2*r); }
function ball(x,y,r,sp){
  var rows=11,i,j,n,a0,a1,b0,b1,rot=t*sp; g.strokeStyle="rgba(190,200,215,.45)"; g.lineWidth=1.2; g.beginPath(); g.moveTo(x,0); g.lineTo(x,y-r); g.stroke();
  g.fillStyle="#0c0d14"; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill();
  for(i=0;i<rows;i++){ a0=-PI/2+PI*i/rows; a1=-PI/2+PI*(i+1)/rows; n=Math.max(6,Math.round(26*cos((a0+a1)/2)));
    for(j=0;j<n;j++){ var m=((j/n*TAU+rot)%TAU+TAU)%TAU; if(m>PI) continue; b0=Math.max(0,m)-PI/2; b1=Math.min(PI,m+TAU/n*.86)-PI/2;
      var id=i*40+j,tw=.5+.5*sin(t*.9+hash(id,3)*TAU+m*3),nx=sin((b0+b1)/2),lit=Math.max(0,.75-.5*nx-.55*sin((a0+a1)/2))*.62,c=COL[Math.floor(hash(id,5)*5)],mixv=.55*hash(id,6);
      var l=lit*(.45+.55*hash(id,8))+.55*tw*tw*tw*hash(id,9); g.fillStyle=rgba([(205*(1-mixv)+c[0]*mixv)*l+14,(214*(1-mixv)+c[1]*mixv)*l+14,(230*(1-mixv)+c[2]*mixv)*l+20],1);
      var y0=y+r*sin(a0+.02),y1=y+r*sin(a1-.03),c0=r*cos(a0),c1=r*cos(a1); g.beginPath(); g.moveTo(x+c0*sin(b0),y0); g.lineTo(x+c0*sin(b1),y0); g.lineTo(x+c1*sin(b1),y1); g.lineTo(x+c1*sin(b0),y1); g.fill(); } }
  g.globalCompositeOperation="lighter"; glow(x-r*.35,y-r*.4,r*1.5,[220,230,255],.2); g.globalCompositeOperation="source-over";
}
function words(){ return PW&&host; }
function draw(){ if(!disc) return; scene(); if(words()) PW.draw(g); }
function scene(){
  /* E = gewählte Umgebung; sie ersetzt Scheinwerfer, Discokugeln und Publikum, die Platte bleibt davor */
  var i,c,p=pulse(),m=Math.min(W,H),bg,E=host?PSParty.env0():{a:0},k1=1-E.a;
  g.setTransform(S,0,0,S,0,0); g.globalCompositeOperation="source-over"; g.globalAlpha=1;
  bg=g.createLinearGradient(0,0,0,FH); bg.addColorStop(0,BG[0]); bg.addColorStop(.6,BG[1]); bg.addColorStop(1,BG[2]); g.fillStyle=bg; g.fillRect(0,0,W,FH);
  g.globalCompositeOperation="lighter";
  glow(W*(.2+.06*sin(t*.11)),H*.62,Math.max(W,H)*.5,cool(0),.27); glow(W*(.8+.06*cos(t*.09)),H*.58,Math.max(W,H)*.5,cool(1.6),.27); glow(W/2,H*.98,W*.55,cool(.8),.22);
  if(V.quiz){ studio(E,k1,m); return; }
  /* Discokugel-Punkte wandern über die Wand */
  for(i=0;i<spots.length;i++){ var s=spots[i],sx=((s.x+t*.0085*s.v)%1)*1.1-.05,r=m*.017*s.r,far=1+Math.abs(sx-.5)*1.6; g.globalAlpha=.28+.2*sin(t*.5+s.p); g.drawImage(dots[s.c],sx*W-r*far,s.y*H-r,2*r*far,2*r); }
  g.globalAlpha=1;
  if(TH&&TH.m!=="code"){ g.globalCompositeOperation="lighter"; GT.motif(g,W,FH,t,m*.062,TH); g.globalAlpha=1; } else rain();
  /* Lichtkegel */
  var nB=W>H?8:5,len=H*1.12;
  if(E.a>0){ g.globalCompositeOperation="source-over"; g.globalAlpha=1; g.drawImage(E.c,0,0,W,FH); g.globalCompositeOperation="lighter"; }
  if(k1>0) for(i=0;i<nB;i++){ c=tone(i*1.3); var bx=W*(i+.5)/nB,by=m*.032,an=sin(t*(.21+.05*hash(i,41))+i*1.9)*.52+(.5-(i+.5)/nB)*.55,wd=.062+.02*hash(i,42),lg;
    g.save(); g.translate(bx,by); g.rotate(an); lg=g.createLinearGradient(0,0,0,len); lg.addColorStop(0,rgba(c,.5)); lg.addColorStop(.35,rgba(c,.2)); lg.addColorStop(1,rgba(c,0)); g.fillStyle=lg;
    for(var z=1;z<=7;z++){ g.globalAlpha=.21*k1; g.beginPath(); g.moveTo(-3,0); g.lineTo(3,0); g.lineTo(len*wd*z/4,len); g.lineTo(-len*wd*z/4,len); g.fill(); } g.restore(); }
  g.globalAlpha=k1; g.globalCompositeOperation="source-over";
  /* Traverse mit Scheinwerfern */
  if(k1>0){
  var th=m*.026,st=th*1.5; g.strokeStyle="#243443"; g.lineWidth=Math.max(1.5,th*.13); g.beginPath(); g.moveTo(0,th*.25); g.lineTo(W,th*.25); g.moveTo(0,th*1.1); g.lineTo(W,th*1.1); for(i=0;i*st<W+st;i++){ g.moveTo(i*st,th*.25); g.lineTo((i+.5)*st,th*1.1); g.lineTo((i+1)*st,th*.25); } g.stroke();
  for(i=0;i<nB;i++){ c=tone(i*1.3); g.fillStyle="#05080b"; g.beginPath(); g.arc(W*(i+.5)/nB,th*1.25,th*.72,0,TAU); g.fill(); g.fillStyle=rgba([c[0]*.5+128,c[1]*.5+128,c[2]*.5+128],1); g.beginPath(); g.arc(W*(i+.5)/nB,th*1.35,th*.4,0,TAU); g.fill(); g.globalCompositeOperation="lighter"; glow(W*(i+.5)/nB,th*1.35,th*3.2,c,.5); g.globalCompositeOperation="source-over"; }
  var br=W>H?H*.075:W*.085; ball(W>H?W*.13:W*.17,W>H?H*.25:H*.13,br,.22); ball(W>H?W*.88:W*.85,W>H?H*.19:H*.1,br*.72,-.26);
  } g.globalAlpha=1;
  /* Schein und Lichtkranz hinter der Platte */
  g.globalCompositeOperation="lighter"; glow(cx,cy,R*(1.75+.06*p),COL[0],.42+.08*p);
  g.save(); g.translate(cx,cy); var nr=96; for(i=0;i<nr;i++){ var sym=Math.abs(i-nr/2),e=.5+.5*sin(sym*.42+t*.9)*sin(sym*.17-t*.6),h=R*(.025+.13*e*(calm?.6:.62+.38*p)); c=cool(sym/nr*3); g.save(); g.rotate(i/nr*TAU-PI/2); g.fillStyle=rgba(c,.35+.4*e); g.fillRect(R*1.045,-R*.014,h,R*.028); g.restore(); } g.restore();
  g.globalCompositeOperation="source-over";
  /* Konfetti */
  for(i=0;i<conf.length;i++){ var f=conf[i],fy=((f.y+t*f.v)%1)*1.1-.05,fx=f.x*W+sin(t*.6+f.r)*m*.03,z0=m*.007*f.s; g.save(); g.translate(fx,fy*FH); g.rotate(f.r+t*.4*f.w); g.scale(1,.25+.75*Math.abs(cos(t*f.w+f.r))); if(i%3===0){ if(V.ch&&i%2){ g.scale(1.7,1.7); bit(f.c,CH.length+(i-3)/6%V.ch.length,0,0,.95); } else bit(f.c,i%2,0,0,.85); } else { g.globalAlpha=.8; g.fillStyle=rgba(COL[f.c],1); g.fillRect(-z0,-z0*.6,2*z0,1.2*z0); } g.restore(); }
  g.globalAlpha=1;
  /* Platte dreht sich, das Licht auf dem Vinyl bleibt stehen */
  g.save(); g.translate(cx,cy); g.save(); g.rotate(t/TURN*TAU); g.drawImage(disc,-R,-R,2*R,2*R); g.restore();
  if(g.createConicGradient){ var k,sh=g.createConicGradient(-PI*.36+.1*sin(t*.23),0,0),A=cool(.3),B=tone(3.4),st2=[[0,A,.36],[.09,A,0],[.2,B,0],[.29,B,.22],[.38,B,0],[.41,A,0],[.5,A,.34],[.59,A,0],[.7,B,0],[.79,B,.22],[.88,B,0],[.91,A,0],[1,A,.36]];
    for(k=0;k<st2.length;k++) sh.addColorStop(st2[k][0],rgba(st2[k][1],st2[k][2])); g.globalCompositeOperation="lighter"; g.fillStyle=sh; g.beginPath(); g.arc(0,0,R*.985,0,TAU); g.arc(0,0,R*.378,0,TAU,true); g.fill(); }
  g.globalCompositeOperation="source-over"; g.drawImage(logo,-R*.365,-R*.365,R*.73,R*.73);
  g.restore();
  /* Publikum mit Dunst zwischen den Reihen */
  if(k1<=0) return; g.globalAlpha=k1; dancers(0); g.globalCompositeOperation="lighter"; c=cool(.5); bg=g.createLinearGradient(0,H*.76,0,H); bg.addColorStop(0,rgba(c,0)); bg.addColorStop(.7,rgba(c,.17)); bg.addColorStop(1,rgba(c,.05)); g.fillStyle=bg; g.fillRect(0,H*.76,W,FH-H*.76); g.globalCompositeOperation="source-over"; dancers(1); if(extra.length) dancers(1,extra); g.globalAlpha=1;
}
function frame(now){
  raf=requestAnimationFrame(frame); var d=(now-last)/1000; last=now;
  if(d>.034&&d<.5) slow++; else if(slow>0) slow-=.5;
  if(slow>45&&q>.5){ q*=.8; slow=0; size(); }                                                  /* langsamer Rechner: weniger Bildpunkte */
  t+=Math.min(d,.1)*(calm?.5:1); if(host) PSParty.tick(Math.min(d,.1)); if(words()) PW.tick(Math.min(d,.1)); draw();
}
function play(on){ if(on&&!raf){ last=performance.now(); raf=requestAnimationFrame(frame); } else if(!on&&raf){ cancelAnimationFrame(raf); raf=0; } }

/* ---------- Öffnen und Schließen ---------- */
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function wake(){ root.classList.remove("czp-idle"); clearTimeout(idle); if(host&&open&&(PSParty.open()||(PW&&PW.open()))) return; idle=setTimeout(function(){ root.classList.add("czp-idle"); },3000); }
function awake(){ try{ if(navigator.wakeLock) navigator.wakeLock.request("screen").then(function(l){ if(open) lock=l; else l.release(); }).catch(function(){}); }catch(e){} }
function load(v){ if(v.img) return; v.img=new Image(); v.img.onload=function(){ if(open&&V===v) logo=label(v.quiz?R:0); }; v.img.src=v.src; }
/* v = Fassung, full = echtes Vollbild. Dafür wird die ganze Seite genommen: So bleibt der Timer sichtbar und der Umschalter kann im Vollbild wechseln */
function fsBox(){ return document.documentElement; }
function start(v,full){
  if(open) return; O=V=v; load(V); if(!root) build(); skin(); open=true; dress();
  root.hidden=false; document.documentElement.classList.add("czp-lock");
  if(full) try{ var el=fsBox(),rq=el.requestFullscreen||el.webkitRequestFullscreen,p=rq&&rq.call(el); if(p&&p.catch) p.catch(function(){}); }catch(e){}
  if(host) PSParty.mount(host); if(words()) PW.start(); timer(); size(); draw(); play(true); wake(); awake(); root.focus({preventScroll:true}); requestAnimationFrame(function(){ root.classList.add("czp-in"); });
}
function close(){
  if(!open) return; open=false; play(false); if(GT) GT.scope("pg"); if(host) PSParty.unmount(); if(PW) PW.show(false); if(ac) ac.suspend().catch(function(){}); clearTimeout(idle); root.classList.remove("czp-in","czp-idle"); root.hidden=true; document.documentElement.classList.remove("czp-lock");
  try{ if(fsEl()===fsBox()){ var ex=document.exitFullscreen||document.webkitExitFullscreen,x=ex&&ex.call(document); if(x&&x.catch) x.catch(function(){}); } }catch(e){}
  if(lock){ lock.release().catch(function(){}); lock=null; }
  if(O.id){ if(location.hash==="#"+O.id) location.hash="durchsagen"; return; }
  setTimeout(function(){ if(!open&&(!page||!page.hidden)) btn.focus({preventScroll:true}); },250);
}
var was=false; function fsc(){ var on=open&&fsEl()===fsBox(); if(was&&!on) close(); was=on&&open; if(open) size(); }
document.addEventListener("fullscreenchange",fsc); document.addEventListener("webkitfullscreenchange",fsc);
window.addEventListener("resize",size);
window.addEventListener("load",size);
/* Timer (lesson-timer.js) ein- oder ausgeblendet: Das Bild behält seine Maße */
function timer(){ if(tb) tb.setAttribute("aria-pressed",String(!!(window.LessonTimer&&LessonTimer.shown()))); }
window.addEventListener("lt:show",function(){ if(open) timer(); });
/* direkte Adressen #break-party, #quiz-time und Karten auf der Seite Durchsagen (data-bv = id, sonst Break Time) */
function byId(h){ return LV.filter(function(v){ return v.id===h; })[0]; }
function route(){ var v=byId(location.hash.slice(1)); if(open&&O.id&&O!==v) close(); if(v) start(v,false); }
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-bt]"); if(!b) return; var a=b.getAttribute("data-bt");
  if(a==="copy"){ var u=b.parentNode.querySelector("code").textContent,ok=function(s){ b.textContent=s; setTimeout(function(){ b.textContent="Link kopieren"; },2000); },no=function(){ ok("Bitte von Hand kopieren"); }; try{ navigator.clipboard.writeText(u).then(function(){ ok("Kopiert"); },no); }catch(x){ no(); } return; }
  var v=byId(b.getAttribute("data-bv"))||BT; start(v,a==="fs"); location.hash=v.id;
});
document.addEventListener("visibilitychange",function(){ if(open){ play(!document.hidden); if(!document.hidden) awake(); } });
document.addEventListener("keydown",function(e){ if(open&&e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); if(host&&PSParty.open()) PSParty.show(false); else if(PW&&PW.open()) PW.show(false); else close(); } },true);
if(page) new MutationObserver(function(){ if(page.hidden&&O===CZ) close(); }).observe(page,{attributes:true,attributeFilter:["hidden"]});
btn.addEventListener("click",function(){ start(CZ,true); });
btn.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); start(CZ,true); } });
if(document.fonts&&document.fonts.load) try{ document.fonts.load("700 20px Outfit","?A"); document.fonts.load("600 20px Outfit","?A"); }catch(e){}
load(CZ); window.addEventListener("hashchange",route); route();
window.CZParty={start:function(){ start(CZ,true); },close:close,at:function(x){ t=x; draw(); }};
})();
