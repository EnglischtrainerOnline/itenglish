/* Nachtfahrt zum Selbstfahren (Musik-Bildschirmschoner, Motiv mit auto:1 in motive.js). Muss vor screensaver.js geladen werden.
   Teil 1: Auto, Verkehr und Schilder (reine Rechnung). Teil 2: Cockpit (init, wird am Ende von screensaver.js aufgerufen).
   Einheiten: Straße von -.5 bis .5 (Mittellinie 0, rechts fahren), Augenhöhe .3, z = Entfernung nach vorn. v = 1 entspricht 50 km/h.
   Schilder: Innenkante mindestens INNEN neben der Straßenmitte (Straßenrand .5) und Unterkante über dem Horizont. So verdecken sie nie die Fahrbahn. */
(function(){
"use strict";
var INNEN=.95,UNTEN=.05,WEIT=16,SPUR=.23,SICHT=24,calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
var c={d:0,v:1.6,l:SPUR,cv:0,hi:0,rain:0,snow:0,fl:0,tb:0,sh:0,km:0,st:0,a:[4,8.5,17],x:[.24,.24,.24],o:[5,11,16,22]},va=[1.5,1.7,1.4],vo=[1.5,1.7,1.4,1.6];
/* Selbst fahren: ohne Pedal immer REISE (1.6 = 80 km/h). Die Bremse wirkt nur bis LANGSAM (.4 = 20 km/h), dann löst sie sich und das Auto beschleunigt wieder auf REISE. Es hält nie an. */
var REISE=1.6,LANGSAM=.4,frei=false;
var man=false,ein={gas:0,brems:0,li:0,re:0},hell=false,wetter=0,tank=1,turbo=false,dx=0,nah=false,seite=1;
function kurve(d){ return .16*Math.sin(d*.046)+.06*Math.sin(d*.0171+1); }
function hin(x,z,k){ return x+(z-x)*Math.min(1,k); }
/* Auto i ist dicht vor dem Spieler in dessen Spur, oder es fährt dicht vor einem solchen Auto */
function flott(i){ if(Math.abs(c.x[i]-c.l)>=.21||c.a[i]<=.35) return false; if(c.a[i]<2.2) return true; for(var j=0;j<3;j++) if(j!==i&&c.a[j]<c.a[i]&&c.a[i]-c.a[j]<1.2&&flott(j)) return true; return false; }
function step(dt){
  var tempo=window.GWTempo?GWTempo.v():1,ziel=(calm?.6:1.6)*Math.max(.3,Math.min(2.2,tempo)),soll=man?REISE:ziel,i,j;
  if(man){
    if(turbo){ tank-=dt/5; if(tank<=0){ tank=0; turbo=false; } } else tank=Math.min(1,tank+dt/9);
    var vm=turbo?5:4; if(!ein.brems) frei=false; else if(c.v<=LANGSAM) frei=true;
    if(ein.brems&&!frei) c.v=Math.max(Math.min(c.v,LANGSAM),c.v-2.9*dt); else if(c.v<REISE) c.v=Math.min(REISE,c.v+(turbo?1.9:ein.gas?1.05:.8)*dt); else if(ein.gas||turbo) c.v+=(turbo?1.9:1.05)*dt*(c.v<vm?1-.55*c.v/vm:0); else c.v=Math.max(REISE,c.v-(.05+.03*c.v)*dt);
    if(c.v>vm) c.v=hin(c.v,vm,dt*1.2);
    var s=ein.re-ein.li; c.st=hin(c.st,s,dt*6); c.l+=c.st*dt*.62*Math.min(1,c.v/.7); c.l=Math.max(-.45,Math.min(.45,c.l));
  } else { turbo=false; tank=Math.min(1,tank+dt/9); c.v=hin(c.v,ziel,dt*.9); var q=SPUR-c.l; c.l=hin(c.l,SPUR,dt*1.1); c.st=hin(c.st,Math.max(-1,Math.min(1,q*2)),dt*4); }
  /* Wer schneller fährt, wird vorbeigelassen: das Auto vorn weicht nach rechts aus */
  for(i=0;i<3;i++) c.x[i]=hin(c.x[i],man&&c.a[i]<4.5&&(ein.gas||turbo||c.v>va[i]*1.03||c.fl>0)&&c.l>-.1?.54:c.a[i]<1.2?c.x[i]:.24,dt*1.7);
  /* Abstandsassistent: nie auf ein Auto in der eigenen Spur auffahren. Er bremst höchstens auf das Reisetempo (soll: REISE, beim Autopiloten ziel); das Auto vorn gibt dafür Gas (flott) */
  nah=false; for(i=0;i<3;i++) if(Math.abs(c.x[i]-c.l)<.21&&c.a[i]>.35&&c.a[i]<1.9&&c.v>va[i]*(c.a[i]-.7)/.9){ nah=true; var zv=Math.max(soll,va[i]*Math.min(1.1,(c.a[i]-.7)/.6)); if(c.v>zv) c.v=hin(c.v,zv,dt*5); }
  c.v=Math.max(0,c.v);
  dx=c.v*dt; c.d+=dx; c.km+=c.v*50*dt/3600; c.cv=kurve(c.d);
  for(i=0;i<3;i++){ var w=man?va[i]:Math.max(.3,c.v+(va[i]-1.52)*.5+.12*Math.sin(c.d*.05+i*2)); for(j=0;j<3;j++) if(j!==i&&c.a[j]>c.a[i]&&c.a[j]-c.a[i]<1.6) w=Math.min(w,va[j]*.8);
    if(flott(i)) w=Math.max(w,Math.max(soll,man?0:c.v)+.15+Math.max(0,1.6-c.a[i]));
    c.a[i]=Math.min(SICHT,c.a[i]+(w-c.v)*dt); if(c.a[i]<.16||(!man&&c.a[i]>=SICHT)){ c.a[i]=c.a[i]<1?Math.max(17,Math.max.apply(null,c.a)+2.5):SICHT-.01; va[i]=1.25+Math.random()*.55; c.x[i]=.24; } }
  for(i=0;i<4;i++){ c.o[i]-=(c.v+vo[i])*dt; if(c.o[i]<.3){ c.o[i]=Math.max(SICHT,Math.max.apply(null,c.o)+3+Math.random()*5); vo[i]=1.2+Math.random()*.7; } }
  c.sh=hin(c.sh,-.2*Math.max(0,Math.min(1,(.1-c.l)*4)),dt*2.5); /* Gegenverkehr weicht aus */
  c.hi=hin(c.hi,hell?1:0,dt*5); c.rain=hin(c.rain,wetter===1?1:0,dt*1.5); c.snow=hin(c.snow,wetter===2?1:0,dt*1.5); c.tb=hin(c.tb,turbo?1:0,dt*2.5); c.fl=Math.max(0,c.fl-dt*.9);
}
function snap(){ var o=Object.assign({},c); o.a=c.a.slice(); o.o=c.o.slice(); o.x=c.x.slice(); return o; }
function apply(a,b,f){ if(!a||!b) return; Object.keys(c).forEach(function(k){ if(k==="a"||k==="o"||k==="x"){ for(var i=0;i<c[k].length;i++){ var x=a[k][i],y=b[k][i]; c[k][i]=Math.abs(y-x)>6?x:x+(y-x)*f; } } else c[k]=a[k]+(b[k]-a[k])*f; }); }
function setze(gl,l){
  gl.uniform4f(l.aE,1+Math.sin(Math.PI*Math.min(1,c.fl)),c.d,c.l,c.cv); gl.uniform4f(l.aV,c.a[0],c.a[1],c.a[2],c.tb);
  gl.uniform4f(l.aO,c.o[0],c.o[1],c.o[2],c.o[3]); gl.uniform4f(l.aX,c.x[0],c.x[1],c.x[2],0); gl.uniform4f(l.aW,c.hi,c.rain,c.snow,c.sh);
}
/* ---------- Schilder ---------- */
function ferne(w){ return Math.max(.12,w.z0-w.a); }
function ort(w){ var z=ferne(w); return {x:(c.cv*(1-Math.exp(-z*.2))+(w.X-c.l)/z)/.86,y:(.06+w.Y/z)/.86,z:w.S/z/.86,s:1/z}; }
/* freier Platz für das nächste Schild: {z, Seite, Reihe} oder null. W = Schilder im Bild, n = gewünschte Anzahl. Ab 7 stehen zwei übereinander. */
function platz(W,n){
  var r=n>6?2:1,ab=(WEIT-2)/Math.ceil(n/r),A=W.filter(function(w){ return w.p==="strasse"&&!w.weg; }),far=null; A.forEach(function(w){ if(!far||ferne(w)>ferne(far)) far=w; });
  if(A.length>=n) return null; if(!far){ seite=-seite; return {z:3.6,s:seite,r:0,n:n}; }
  if(r===2&&far.rh===0&&!A.some(function(w){ return w!==far&&Math.abs(ferne(w)-ferne(far))<.01; })) return {z:ferne(far),s:far.sd,r:1,n:n};
  var z=ferne(far)+ab; return z<=WEIT+.01?{z:z,s:-far.sd,r:0,n:n}:null;
}
function schild(w,o){
  var bw=o.n>6?1.7:o.n>4?1.95:2.4,bh=o.n>6?.4:.74,hx=w.h[0]+.04,hy=w.h[1]+.035;
  w.S=Math.min(bw/2/hx,bh/2/hy,4.4); w.p="strasse"; w.sd=o.s; w.rh=o.r; w.z0=o.z; w.a=0; w.l=o.z-.2; w.f=0; w.weg=false; w.r=0;
  w.X=o.s*(INNEN+hx*w.S); w.Y=UNTEN+hy*w.S+(o.r?bh+.08:0); return w;
}
var G=window.GWFahrt={c:c,step:step,snap:snap,apply:apply,setze:setze,ort:ort,ferne:ferne,platz:platz,schild:schild,dx:function(){ return dx; },selbst:function(){ return man; },INNEN:INNEN,ui:function(){},halt:function(){}};

/* ================= Tuning: Matrix-Armaturenbrett und Tanzroboter =================
   Matrix-Regen hinter den Knöpfen (.nf-mx, 12 Bilder je Sekunde, fällt schneller, je schneller das Auto fährt), Neonkante, "IT ENGLISH" als ASCII-Bits im Lenkrad.
   Roboter auf der Feder (.nf-ro): wippt mit Lenken, Gas und Bremse und tanzt im Takt des Radios, zu jedem Sender anders (TANZ). Kein Blitzen. Das CSS steht hier, damit alles in einer Datei bleibt. */
var CSS=".ps-app .nf-mx{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}.nf-neon{opacity:.3}"+
".nf-ro{display:none;position:absolute;z-index:1;right:13%;bottom:calc(100% - 17px);width:106px;height:138px;margin:0;padding:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}.ps-drive .nf-ro{display:block}.ps-app .nf-ro svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}.nf-ro:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:12px}"+
".ps-full .nf-ro{right:15%;width:122px;height:159px}@media(max-width:980px){.ps-app .nf-ro{right:1%;bottom:calc(100% - 5px);width:74px;height:96px}}@media(max-height:520px) and (max-width:980px){.ps-full .nf-ro{width:66px;height:86px}}"+
".nf-bits{font:500 11px var(--mono);fill:#4be39a;opacity:.85}";
var ZEI="01010101{}<>/=#$;ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ",BITS="IT ENGLISH".split("").map(function(x){ return ("0000000"+x.charCodeAt(0).toString(2)).slice(-8); }).join("");
var ROBO='<svg viewBox="0 0 120 156" aria-hidden="true"><ellipse cx="60" cy="149" rx="25" ry="6" fill="#0d1820" stroke="#33505f" stroke-width="1.5"/><ellipse cx="60" cy="146" rx="15" ry="3.6" fill="#33505f"/><path class="r-fe" fill="none" stroke="#6d8796" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path class="r-fg" fill="none" stroke="#d6e6ee" stroke-width="1" stroke-linejoin="round"/>'+
'<g class="r-ko"><g class="r-al"><path d="M0 0v13" stroke="#7f98a6" stroke-width="5" stroke-linecap="round"/><g class="r-ul" transform="translate(0 13)"><path d="M0 0v11" stroke="#b9ccd6" stroke-width="5" stroke-linecap="round"/><circle cy="14" r="4.6" fill="var(--accent)"/></g></g><g class="r-ar"><path d="M0 0v13" stroke="#7f98a6" stroke-width="5" stroke-linecap="round"/><g class="r-ur" transform="translate(0 13)"><path d="M0 0v11" stroke="#b9ccd6" stroke-width="5" stroke-linecap="round"/><circle cy="14" r="4.6" fill="var(--accent)"/></g></g>'+
'<rect x="-10" y="-6" width="20" height="8" rx="3" fill="#5d7684"/><rect x="-18" y="-32" width="36" height="28" rx="8" fill="#b9ccd6"/><path d="M-18-13v1a8 8 0 008 8h20a8 8 0 008-8v-1z" fill="#8ea6b3"/><rect x="-12" y="-27" width="24" height="16" rx="3" fill="#04181d"/><g fill="#4be39a"><rect class="r-eq" x="-9.5" y="-13" width="3.6" height="1"/><rect class="r-eq" x="-4.3" y="-13" width="3.6" height="1"/><rect class="r-eq" x=".9" y="-13" width="3.6" height="1"/><rect class="r-eq" x="6.1" y="-13" width="3.6" height="1"/></g>'+
'<g transform="translate(0 -34)"><g class="r-kf"><path d="M0-32v-9" stroke="#7f98a6" stroke-width="2.4"/><circle cy="-43" r="3.6" fill="#4be39a"/><rect x="-4" y="-3" width="8" height="7" fill="#5d7684"/><rect x="-23" y="-33" width="46" height="32" rx="11" fill="#c9d9e2"/><rect x="-18" y="-28" width="36" height="22" rx="7" fill="#04181d"/><path class="r-au" fill="none" stroke="#6dffb5" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path class="r-mu" fill="none" stroke="#6dffb5" stroke-width="2" stroke-linecap="round"/>'+
'<g class="r-br"><path d="M-20-24h40v4h-3v5h-3v3h-8v-3h-3v-4h-6v4h-3v3h-8v-3h-3v-5h-3z" fill="#0a0f14" stroke="#5d7684" stroke-width=".8"/><path d="M-13-21h3v3h-3zM5-21h3v3H5z" fill="#fff" opacity=".8"/></g><path d="M-24-17C-26-42 26-42 24-17" fill="none" stroke="var(--accent)" stroke-width="3.6"/><rect x="-29" y="-24" width="9" height="16" rx="4.5" fill="var(--accent)"/><rect x="20" y="-24" width="9" height="16" rx="4.5" fill="var(--accent)"/></g></g></g></svg>';
var SPRUCH=["01001000 01101001 = Hi!","Beep boop. Stay cool, stay online.","No bugs on this road, only features.","Keep calm and clear your cache.","My favorite dance? The algo-rhythm.","Have you tried turning it off and on again?","Uptime: 99.9 %. The rest is dancing."];
/* Tänze je Radiosender, je zwei Schritte im Wechsel (alle 16 Schläge). p = Schläge seit Beginn; bei Disco, Jazz und 8-Bit zählt ein p zwei Schläge (halbes Tempo).
   Ergebnis: [linker Arm, rechter Arm, linker Unterarm, rechter Unterarm (Grad; links + und rechts - = nach außen, 180 = oben), zur Seite, nach unten, Neigung, Kopf drehen, Kopf nicken, Breite (Drehung um die eigene Achse, 1 = von vorn)].
   Neuer Sender: hier einen Eintrag mit derselben Kennung wie in SENDER ergänzen. "datei" (eigene Musik) zeigt alle Tänze nacheinander. */
var PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs;
function eck(p){ return Math.floor(p*4)/4; } /* eckige Bewegung in Viertelschritten */
function wend(p,a,b){ var f=Math.max(0,Math.min(1,(p-a)/(b-a))); return cos(f*f*(3-2*f)*2*PI); }
var TANZ={
  /* Night Drive: am Lenkrad cruisen; Arm aus dem Fenster und Welle */
  nacht:[function(p){ var a=sin(PI*p/2),b=abs(cos(PI*p)); return [72+a*30,-72+a*30,62+a*14,-62+a*14,a*8,b*4-2,a*7,a*6,b*2.4,1]; },
    function(p){ var a=sin(PI*p),b=abs(cos(PI*p)); return [92+a*24,-34+a*6,sin(PI*p-1)*46,-48,-3+a*4,b*4-2,-4+a*3,sin(PI*p-.7)*6,b*2,1]; }],
  /* Dream FM: schweben wie mit Flügeln; langsam im Wind wiegen, Arme oben */
  traum:[function(p){ var a=sin(PI*p/2),b=sin(PI*p/2-.9),s=sin(PI*p/4); return [84+a*42,-84-a*42,b*34,-b*34,s*5,a*6-3,s*4,s*9,0,1]; },
    function(p){ var a=sin(PI*p/4),b=sin(PI*p/4-.8); return [136+a*16,-136+a*16,b*30,b*30,a*11,abs(a)*3-1,a*8,b*12,0,1]; }],
  /* Lo-fi Radio: tief mit dem Kopf nicken; eine Hand am Kopfhörer */
  lofi:[function(p){ var n=Math.pow(abs(cos(PI*p)),1.6),a=sin(PI*p/2); return [24+n*7,-24-n*7,16,-16,a*3,n*3-1,a*2,a*5,n*7.5,1]; },
    function(p){ var n=Math.pow(abs(cos(PI*p)),1.6),a=sin(PI*p/2); return [162+n*5,-30-n*18,4,-30-n*25,-2+a*3,n*3-1,-4+a*2,-8+a*3,n*6,1]; }],
  /* Disco Byte: Zeigen nach oben und unten mit Hüftschwung und Drehung; Arme rollen */
  disco:[function(p){ var a=sin(PI*2*p),h=Math.max(-1,Math.min(1,cos(PI*p)*2.6)),q=p%8; return [48,-78-h*48,-88,-4,-h*10,abs(a)*3-2,h*6,h*10,abs(a)*1.6,wend(q,6,7.2)]; },
    function(p){ var t=PI*2*p,a=sin(PI*p); return [66+cos(t)*22,-66+cos(t)*22,58+sin(t)*44,-58+sin(t)*44,a*9,abs(sin(t))*4-2,a*5,a*8,1,1]; }],
  /* Jazz.exe: mit Swing schnippen, zurückgelehnt; Jazz Hands */
  jazz:[function(p){ var f=p%1,g=f<.66?f/.66*.5:.5+(f-.66)/.34*.5,z=Math.floor(p)+g,a=sin(PI*z),s=Math.pow(abs(sin(PI*z)),8),l=a>0?s:0,r=a>0?0:s; return [52+l*20,-52-r*20,74+l*30,-74-r*30,a*7,-s*3+1,-a*5,-a*11,(1-s)*2,1]; },
    function(p){ var a=sin(PI*p/2),z=sin(PI*8*p)*9,o=.5+.5*sin(PI*p-1.2); return [70+o*46,-70-o*46,38+z,-38+z,a*9,3-o*7,a*6,-a*9,0,1]; }],
  /* 8-Bit FM: eckiger Roboter; Hüpfen wie eine Spielfigur */
  chip:[function(p){ var i=Math.floor(p*2)%4,x=[[90,-20,88,-8],[90,-90,-80,80],[20,-90,8,-88],[90,-90,88,-88]][i]; return x.concat([[-8,0,8,0][i],[0,3,0,-3][i],[-6,0,6,0][i],[-14,0,14,0][i],0,1]); },
    function(p){ var e=eck(p),h=Math.round(abs(sin(PI*2*e))*2)/2,l=Math.floor(p)%2?1:-1; return [h>.4?132:40,h>.4?-132:-40,h>.4?0:50,h>.4?0:-50,l*8,4-h*13,l*4,l*8,0,1]; }]
};
var TANZALLE=Object.keys(TANZ);
function tuning(box,H){
  var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  var cv=document.createElement("canvas"),g=cv.getContext("2d"),dash=box.querySelector(".nf-dash"),neon=box.querySelector(".nf-neon"); cv.className="nf-mx"; cv.setAttribute("aria-hidden","true"); box.insertBefore(cv,dash.nextSibling);
  var ro=document.createElement("button"); ro.type="button"; ro.className="nf-ro"; ro.setAttribute("data-c","robo"); ro.setAttribute("aria-label","Tanzroboter anstupsen"); ro.title="Tanzroboter: anstupsen"; ro.innerHTML=ROBO; box.appendChild(ro);
  function q(s){ return ro.querySelector(s); }
  var fe=q(".r-fe"),fg=q(".r-fg"),ko=q(".r-ko"),kf=q(".r-kf"),al=q(".r-al"),ar=q(".r-ar"),ul=q(".r-ul"),ur=q(".r-ur"),aug=q(".r-au"),mu=q(".r-mu"),br=q(".r-br"),eq=ro.querySelectorAll(".r-eq");
  /* ---- Matrix-Regen ---- */
  var ZW=14,ZH=15,W=0,Hh=0,S=[],takt=0,breit=true;
  function zei(){ return ZEI.charAt(Math.random()*ZEI.length|0); }
  function mass(){ var w=box.clientWidth,h=box.clientHeight,k=Math.min(2,window.devicePixelRatio||1); if(!w||(w===W&&h===Hh)) return; W=w; Hh=h; cv.width=w*k; cv.height=h*k; g.setTransform(k,0,0,k,0,0); breit=getComputedStyle(dash).display!=="none";
    var n=Math.ceil(w/ZW),z=Math.ceil(h/ZH)+1; S=[]; for(var i=0;i<n;i++){ var t=[]; for(var j=0;j<z;j++) t.push(zei()); S.push({y:Math.random()*(z+12),l:5+Math.random()*8,v:.6+Math.random()*.8,t:t}); } }
  function regen(dt){ var i,j,z,s,a,k; g.clearRect(0,0,W,Hh); g.save();
    if(breit){ var x=W/1000,y=Hh/150; g.beginPath(); g.moveTo(0,34*y); g.bezierCurveTo(190*x,8*y,330*x,0,500*x,0); g.bezierCurveTo(670*x,0,810*x,8*y,W,34*y); g.lineTo(W,Hh); g.lineTo(0,Hh); g.clip(); }
    g.font="500 13px 'IBM Plex Mono',ui-monospace,'MS Gothic','Hiragino Sans',monospace"; g.textAlign="center"; g.textBaseline="top";
    for(i=0;i<S.length;i++){ s=S[i]; z=s.t.length; s.y+=dt*s.v*(calm?.6:1.1+c.v*1.7); if(s.y-s.l>z){ s.y=-Math.random()*5; s.l=5+Math.random()*8; s.v=.6+Math.random()*.8; } if(Math.random()<.12) s.t[Math.random()*z|0]=zei();
      for(j=0;j<z;j++){ k=s.y-j; if(k<0||k>s.l) continue; a=1-k/s.l; g.fillStyle=k<1?"rgba(190,255,222,.8)":"rgba(61,220,151,"+(a*.5+.05).toFixed(2)+")"; g.fillText(s.t[j],i*ZW+ZW/2,j*ZH+1); } }
    g.restore(); }
  /* ---- Roboter: Feder mit Dämpfung (x = zur Seite, y = Höhe), dazu die Tanzbewegung ---- */
  var x=0,vx=0,y=0,vy=0,ph=0,am=0,av=c.v,dreh=0,schreck=0,cool=0,zahl=0,mn=0,tz="nacht",tid="",von=null,D=null,ub=1,kp=null;
  function setT(e,t){ e.setAttribute("transform",t); }
  function beat(dt){ var P=window.PSaver,k=H.k(),M=P&&P.teile.MOODS[k],bps=(M?M.bpm:92)/60; if(bps>1.7) bps/=2; /* schnelle Musik: halbes Tempo, bleibt entspannt */
    ph+=dt*bps; if(M&&P.api&&H.audio()){ var bpm=M.bpm/60,soll=(P.state().step/4-.55*bpm)*(bps/bpm),d=soll-ph; d-=Math.round(d); ph+=d*Math.min(1,dt*.8); } }
  function robo(dt){
    var an=H.k()!=="ohne",L=window.PSaver?PSaver.api.lev():[.4,.4,.4],i,n,hub; beat(dt);
    am+=((an?(calm?.35:1):.12)-am)*Math.min(1,dt*2); var ac=(c.v-av)/Math.max(dt,.001); av=c.v; if(ac<-1.6) schreck=Math.max(schreck,.7);
    var fx=-c.st*Math.min(1.4,c.v)*150-c.cv*40,fy=ac*26+(c.v>.05?Math.sin(c.d*5.3)*Math.sin(c.d*2.1)*26*Math.min(1.5,c.v):0); if(calm){ fx*=.4; fy*=.3; }
    for(n=Math.max(1,Math.ceil(dt/.012)),i=0;i<n;i++){ hub=dt/n; vx+=(fx-62*x-3.4*vx)*hub; x+=vx*hub; vy+=(fy-120*y-5*vy)*hub; y+=vy*hub; }
    x=Math.max(-16,Math.min(16,x)); y=Math.max(-13,Math.min(13,y));
    schreck=Math.max(0,schreck-dt); dreh=Math.max(0,dreh-dt/1.1); cool+=((c.v>2.35||turbo?1:0)-cool)*Math.min(1,dt*3);
    /* Tanz zum Sender; beim Wechsel von Sender oder Schritt weich aus der letzten Haltung überblenden */
    var kn=H.k(),nr=Math.floor(ph/16); if(TANZ[kn]) tz=kn; else if(kn==="datei") tz=TANZALLE[nr%TANZALLE.length];
    var sch=(kn==="datei"?Math.floor(nr/TANZALLE.length):nr)%2,id=tz+sch; if(id!==tid){ tid=id; von=D; ub=0; } ub=Math.min(1,ub+dt/.9);
    var Z=TANZ[tz][sch](ph),u=ub*ub*(3-2*ub); D=von?Z.map(function(v,i){ return von[i]+(v-von[i])*u; }):Z;
    var R=[30,-30,12,-12].map(function(r,i){ return r+(D[i]-r)*am; }),zack=tz==="chip"?22:11;
    zahl=(zahl||R).map(function(r,i){ return r+(R[i]-r)*Math.min(1,dt*zack); });
    kp=(kp||[0,0,0,0,0]).map(function(v,i){ return v+(D[i+4]*am-v)*Math.min(1,dt*(zack+7)); });
    var dxr=x+kp[0],dy=y+kp[1],ti=dxr*1.5+kp[2],hx=60+dxr,hy=112+dy,P1="M",j,N=10; /* Feder: Zickzack auf einer gebogenen Linie */
    for(j=0;j<=N;j++){ var f=j/N,yy=145+(hy-145)*f,xx=60+dxr*f*f+(j===0||j===N?0:(j%2?9.5:-9.5)*(1-.2*f)); P1+=(j?"L":"")+xx.toFixed(1)+" "+yy.toFixed(1); }
    fe.setAttribute("d",P1); fg.setAttribute("d",P1); var e=dreh>0?Math.cos((1-(1-dreh)*(1-dreh))*Math.PI*4):1; if(an&&!calm) e*=D[9]; if(Math.abs(e)<.12) e=e<0?-.12:.12;
    setT(ko,"translate("+hx.toFixed(2)+" "+hy.toFixed(2)+") rotate("+ti.toFixed(2)+") scale("+e.toFixed(3)+" 1)"); setT(kf,"rotate("+(-ti*.55+kp[3]+vx*.04).toFixed(2)+") translate(0 "+kp[4].toFixed(2)+")");
    setT(al,"translate(-18 -25) rotate("+zahl[0].toFixed(1)+")"); setT(ul,"translate(0 13) rotate("+zahl[2].toFixed(1)+")"); setT(ar,"translate(18 -25) rotate("+zahl[1].toFixed(1)+")"); setT(ur,"translate(0 13) rotate("+zahl[3].toFixed(1)+")");
    for(i=0;i<4;i++){ var hh=1.2+11*(an?Math.min(1,window.PSaver?PSaver.api.spec(.06+i*.2)*1.15:.4):.05); eq[i].setAttribute("height",hh.toFixed(1)); eq[i].setAttribute("y",(-12.4-hh).toFixed(1)); }
    mn+=dt; var zu=mn%4.3<.14,ge=schreck>0?2:zu?1:0; if(aug._g!==ge){ aug._g=ge; aug.setAttribute("d",ge===2?"M-9-19v4M9-19v4":ge===1?"M-12-16h6M6-16h6":"M-12-15c1-5 5-5 6 0M6-15c1-5 5-5 6 0"); mu.setAttribute("d",ge===2?"M-1.5-10h3":"M-4-11c2 2.4 6 2.4 8 0"); }
    setT(br,"translate(0 "+(-15*(1-cool)).toFixed(1)+")"); br.setAttribute("opacity",Math.min(1,cool*3).toFixed(2));
    if(neon) neon.style.opacity=(.22+.38*Math.min(1,L[0])).toFixed(2);
  }
  mass(); regen(0); robo(.016);
  return {bild:function(dt){ if(dt>0) robo(Math.min(.1,dt)); takt+=dt; if(takt>.083||!W||!dt){ var w=W,h=Hh; mass(); if(takt>.083||w!==W||h!==Hh) regen(Math.min(.2,takt)*3); takt=0; } },
    stups:function(){ vx+=(Math.random()<.5?-1:1)*95; vy+=70; dreh=calm?0:1; schreck=.5; H.say(SPRUCH[Math.random()*SPRUCH.length|0],2600); },
    huch:function(){ vy-=60; schreck=.8; }};
}

/* ================= Teil 2: Cockpit ================= */
/* Radiosender: [Kennung der Musik, Name, Frequenz, Beschreibung] */
var SENDER=[["nacht","NIGHT DRIVE","88.4","Nachtfahrt"],["traum","DREAM FM","91.7","Traumreise"],["lofi","LO-FI RADIO","94.5","Lo-fi-Beat"],["disco","DISCO BYTE","98.2","Retro-Disco"],["jazz","JAZZ.EXE","102.6","Jazz-Bar"],["chip","8-BIT FM","107.9","Chiptune"],["datei","USB","","Eigene Musik"]];
var WET=["Klar","Regen","Schnee"];
G.init=function(H){ /* H: Anschlüsse aus screensaver.js */
  var root=H.root,box=document.createElement("div"),$=function(s){ return box.querySelector(s); };
  function ic(p){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
  function b(k,l,t,p,x){ return '<button type="button" class="nf-b'+(x||"")+'" data-c="'+k+'" aria-label="'+l+'" title="'+l+(t?" (Taste "+t+")":"")+'">'+p+'</button>'; }
  box.className="ps-car"; box.setAttribute("role","group"); box.setAttribute("aria-label","Cockpit");
  box.innerHTML='<svg class="nf-dash" viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34C190 8 330 0 500 0S810 8 1000 34V150H0Z" fill="#0a1219"/><path d="M0 34C190 8 330 0 500 0S810 8 1000 34" fill="none" stroke="var(--accent)" stroke-opacity=".55" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="nf-neon" d="M0 34C190 8 330 0 500 0S810 8 1000 34" fill="none" stroke="#3ddc97" stroke-width="7" vector-effect="non-scaling-stroke"/></svg>'+
  '<div class="nf-fx">'+b("horn","Hupe","H",ic('<path d="M4 10v4h3l8 4V6l-8 4zM18.5 9.5a4 4 0 010 5"/>')+'<span>Hupe</span>')+b("hell","Fernlicht","V",ic('<path d="M13 5c5 0 7 3 7 7s-2 7-7 7c-1.5-4-1.5-10 0-14zM3 7h6M3 12h6M3 17h6"/>')+'<span>Fernlicht</span>')+b("wetter","Wetter wechseln","C",ic('<path d="M7 15a4 4 0 01.5-8 5.5 5.5 0 0110.3 1.5A3.3 3.3 0 0117 15zM9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>')+'<span>Klar</span>')+b("turbo","Turbo","B",ic('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>')+'<span>Turbo</span><i></i>')+'</div>'+
  '<div class="nf-st">'+b("li","Nach links lenken","Pfeil links",ic('<path d="M15 5l-7 7 7 7"/>')," nf-h")+
  '<div class="nf-wh"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#0a1219" fill-opacity=".9"/><defs><path id="nfRing" d="M109.7 16.1A84.5 84.5 0 1190.3 16.1"/></defs><g class="nf-rad"><circle cx="100" cy="100" r="88" fill="none" stroke="#1b2a36" stroke-width="17"/><circle cx="100" cy="100" r="96" fill="none" stroke="#33505f" stroke-width="1.5"/><circle cx="100" cy="100" r="79.5" fill="none" stroke="#33505f" stroke-width="1.5"/><text class="nf-bits"><textPath href="#nfRing" textLength="505" lengthAdjust="spacing">'+BITS+'</textPath></text><path d="M92 5h16v14H92z" fill="var(--accent)"/><path d="M20 104h36M144 104h36M100 146v36" stroke="#1b2a36" stroke-width="15"/></g></svg><div class="nf-kmh"><b>80</b><span>km/h</span></div></div>'+
  b("re","Nach rechts lenken","Pfeil rechts",ic('<path d="M9 5l7 7-7 7"/>')," nf-h")+'</div>'+
  '<div class="nf-pe">'+b("brems","Bremsen","Pfeil unten",'<span>Bremse</span>'," nf-h nf-br")+b("gas","Gas geben","Pfeil oben",'<span>Gas</span>'," nf-h nf-ga")+'<button type="button" class="nf-b nf-au" data-c="auto" title="Selbst fahren oder Autopilot (Taste O)"></button></div>'+
  '<div class="nf-ra" role="group" aria-label="Autoradio"><div class="nf-di"><b></b><em></em><span></span><time></time></div><div class="nf-rb">'+b("rz","Voriger Sender","",ic('<path d="M18 5l-9 7 9 7zM6 5v14"/>'))+b("rp","Radio ein oder aus","",ic('<path d="M12 3v9M6.5 7a8 8 0 1011 0"/>'))+b("rv","Nächster Sender","R",ic('<path d="M6 5l9 7-9 7zM18 5v14"/>'))+b("vm","Radio leiser","",ic('<path d="M5 12h14"/>'))+b("vp","Radio lauter","",ic('<path d="M5 12h14M12 5v14"/>'))+b("menu","Einstellungen ein- oder ausblenden","",ic('<path d="M4 7h16M4 12h16M4 17h16"/>')," nf-me")+'</div></div>';
  root.insertBefore(box,root.querySelector(".ps-bar")); var tun=tuning(box,H);
  /* Navi: Lernfeld, Thema und Grammatik während der Fahrt wechseln, auch im Vollbild. Spiegelt die Auswahl der Bedienleiste (wS, tS, gS) */
  var na=document.createElement("div"),nq=matchMedia("(max-width:980px) and (min-height:521px)"),maus=false; na.className="nf-na"; na.setAttribute("role","group"); na.setAttribute("aria-label","Navi: Wörter auf den Schildern");
  na.innerHTML=b("lz","Voriges Lernfeld","Umschalt + N",ic('<path d="M15 5l-7 7 7 7"/>'))+'<select class="nf-lf" aria-label="Lernfeld wählen" title="Lernfeld wählen"></select>'+b("lv","Nächstes Lernfeld","N",ic('<path d="M9 5l7 7-7 7"/>'))+'<select class="nf-th" aria-label="Thema im Lernfeld wählen" title="Thema im Lernfeld wählen"></select><select class="nf-gr" aria-label="Grammatik wählen" title="Grammatik wählen"></select>';
  var nS=[[na.querySelector(".nf-lf"),H.wS],[na.querySelector(".nf-th"),H.tS],[na.querySelector(".nf-gr"),H.gS]];
  nS[0][0].innerHTML=H.wS.innerHTML; nS[2][0].innerHTML=H.gS.innerHTML;
  function ort2(){ if(nq.matches) box.insertBefore(na,box.firstChild); else root.querySelector(".ps-stage").appendChild(na); }
  if(nq.addEventListener) nq.addEventListener("change",ort2); ort2();
  G.navi=function(){ nS[1][0].innerHTML=H.tS.innerHTML; nS.forEach(function(x){ x[0].value=x[1].value; }); nS[1][0].hidden=H.tS.options.length<2; };
  function waehle(i,v){ var q=nS[i][1]; q.value=v; q.dispatchEvent(new Event("change",{bubbles:true})); G.navi(); if(v!=="eigene"||H.eigene()) H.say(q.options[q.selectedIndex].text,1800); }
  function feld(d){ var o=[].map.call(H.wS.options,function(x){ return x.value; }).filter(function(x){ return x!=="aus"&&(x!=="eigene"||H.eigene()); }),i=o.indexOf(H.wS.value); waehle(0,o[i<0?(d>0?0:o.length-1):(i+d+o.length)%o.length]); }
  nS.forEach(function(x,i){ x[0].addEventListener("pointerdown",function(){ maus=true; leer(); }); x[0].addEventListener("change",function(){ waehle(i,x[0].value); if(maus&&document.activeElement===x[0]) x[0].blur(); }); x[0].addEventListener("blur",function(){ maus=false; }); });
  na.addEventListener("click",function(e){ e.stopPropagation(); var x=e.target.closest("[data-c]"); if(!x) return; feld(x.getAttribute("data-c")==="lv"?1:-1); H.wake(); if(e.detail) x.blur(); });
  na.addEventListener("dblclick",function(e){ e.stopPropagation(); });
  /* mit der Maus geöffnete und wieder geschlossene Liste: die nächste Fahrtaste gehört wieder dem Auto */
  function zurueck(e){ var x=e.target; if(!maus||!x.closest||!x.closest(".nf-na select")||e.key==="Tab") return; try{ if(!x.matches(":open")) x.blur(); }catch(q){} }
  var wi=document.createElement("div"); wi.className="nf-wi"; wi.setAttribute("aria-hidden","true"); wi.innerHTML="<i></i><i></i>"; root.querySelector(".ps-stage").insertBefore(wi,root.querySelector(".ps-start"));
  var rad=$(".nf-rad"),kmh=$(".nf-kmh b"),unit=$(".nf-kmh span"),dB=$(".nf-di b"),dF=$(".nf-di em"),dS=$(".nf-di span"),dT=$(".nf-di time"),au=$(".nf-au"),wis=wi.children,alt={},an=false,letzt="nacht",wt=0,ton=null,zeigt=false,ganz=0;
  function txt(e,s){ if(e._t!==s) e.textContent=e._t=s; }
  function press(k,on){ var e=$('[data-c="'+k+'"]'); if(e._p!==on){ e._p=on; e.setAttribute("aria-pressed",on?"true":"false"); } }
  function radio(){ var k=H.k(),s=SENDER.filter(function(x){ return x[0]===k; })[0]; if(s&&k!=="datei") letzt=k;
    txt(dB,s?s[1]:"RADIO AUS"); txt(dF,s&&s[2]?s[2]+" MHz":""); txt(dS,s?(H.stumm()?"Ton aus":"♪ "+s[3]):"Mit dem Ein-Knopf wieder an"); press("rp",!!s); }
  function mark(){ press("hell",hell); press("turbo",turbo); $('[data-c="wetter"] span').textContent=WET[wetter]; press("wetter",wetter>0); txt(au,man?"Autopilot":"Selbst fahren"); au.classList.toggle("on",!man); root.classList.toggle("ps-man",man); }
  function leer(){ ein.gas=ein.brems=ein.li=ein.re=0; ["gas","brems","li","re"].forEach(function(k){ $('[data-c="'+k+'"]').classList.remove("dr"); }); }
  function los(){ H.live(); if(!H.running()) H.start(); }
  function hand(on){ if(on===man) return; man=on; leer(); if(on) H.say("Du fährst: Pfeiltasten oder Pedale. Ohne Pedal hält das Auto 80 km/h.",5000); else H.say("Autopilot fährt",1800); mark(); }
  function halte(k,on){ if(on){ los(); hand(true); } ein[k]=on?1:0; $('[data-c="'+k+'"]').classList.toggle("dr",on); }
  function sender(d){ var i=SENDER.findIndex(function(x){ return x[0]===H.k(); }),n=SENDER.length; if(i<0) i=SENDER.findIndex(function(x){ return x[0]===letzt; })-d; i=(i+d+n)%n; if(SENDER[i][0]==="datei"&&!H.dateien()) i=(i+d+n)%n; var s=SENDER[i]; rausch(); H.radio(s[0]); H.live(); if(!H.running()) H.start(); radio(); if(H.voll()) H.say(s[1]+(s[2]?" · "+s[2]:"")+" · "+s[3],1800); }
  function tat(k){
    if(k==="horn"){ los(); hupe(); c.fl=1; tun.huch(); } else if(k==="robo"){ los(); boing(); tun.stups(); } else if(k==="hell"){ hell=!hell; los(); } else if(k==="wetter"){ wetter=(wetter+1)%3; los(); H.say("Wetter: "+WET[wetter],1500); }
    else if(k==="turbo"){ los(); hand(true); if(turbo) turbo=false; else if(tank>.25) turbo=true; else H.say("Der Turbo lädt noch",1500); }
    else if(k==="auto"){ los(); hand(!man); } else if(k==="rz") sender(-1); else if(k==="rv") sender(1); else if(k==="rp"){ if(H.k()==="ohne"){ rausch(); H.radio(letzt); } else H.radio("ohne"); radio(); }
    else if(k==="vm"||k==="vp"){ H.say("Lautstärke: "+H.vol(k==="vp"?10:-10)+" %",1200); radio(); } else if(k==="menu") { root.style.setProperty("--nf-h",box.offsetHeight+"px"); root.classList.toggle("ps-menu"); }
    mark();
  }
  /* gedrückt halten: Maus, Finger oder Leertaste/Eingabe auf dem Knopf */
  [].forEach.call(box.querySelectorAll(".nf-h"),function(e){ var k=e.getAttribute("data-c");
    e.addEventListener("pointerdown",function(ev){ if(ev.button) return; ev.preventDefault(); try{ e.setPointerCapture(ev.pointerId); }catch(x){} halte(k,true); });
    ["pointerup","pointercancel","lostpointercapture","blur"].forEach(function(n){ e.addEventListener(n,function(){ if(ein[k]) halte(k,false); }); });
    e.addEventListener("keydown",function(ev){ if(ev.key===" "||ev.key==="Enter"){ ev.preventDefault(); ev.stopPropagation(); if(!ev.repeat) halte(k,true); } });
    e.addEventListener("keyup",function(ev){ if(ev.key===" "||ev.key==="Enter"){ ev.preventDefault(); halte(k,false); } }); });
  box.addEventListener("contextmenu",function(e){ if(e.target.closest(".nf-b")) e.preventDefault(); });
  box.addEventListener("click",function(e){ var x=e.target.closest("[data-c]"); if(!x||x.classList.contains("nf-h")) return; tat(x.getAttribute("data-c")); if(e.detail) x.blur(); });
  var TA={ArrowUp:"gas",w:"gas",ArrowDown:"brems",s:"brems",ArrowLeft:"li",a:"li",ArrowRight:"re",d:"re"},TB={h:"horn",v:"hell",c:"wetter",b:"turbo",o:"auto",r:"rv"};
  function norm(e){ return e.key&&e.key.length===1?e.key.toLowerCase():e.key; }
  /* Tasten gelten im Vollbild; sonst erst, wenn selbst gefahren wird und das Bild zu sehen ist */
  document.addEventListener("keydown",function(e){
    if(an) zurueck(e);
    if(!an||e.ctrlKey||e.metaKey||e.altKey||(/^(SELECT|INPUT|TEXTAREA)$/.test(e.target.tagName)&&e.target===document.activeElement)||e.target.isContentEditable||root.classList.contains("ps-po")) return;
    if(!H.voll()){ if(!man) return; var r=root.querySelector(".ps-stage").getBoundingClientRect(); if(r.bottom<60||r.top>innerHeight-60) return; }
    var k=norm(e),h=TA[k],t=TB[k]; if(k==="n"){ e.preventDefault(); e.stopImmediatePropagation(); H.wake(); if(!e.repeat) feld(e.shiftKey?-1:1); return; } if(!h&&!t) return; e.preventDefault(); e.stopImmediatePropagation(); H.wake(); if(e.repeat) return; h?halte(h,true):tat(t); },true);
  document.addEventListener("keyup",function(e){ var h=TA[norm(e)]; if(h&&ein[h]) halte(h,false); },true);
  window.addEventListener("blur",leer);
  /* ---------- Geräusche: laufen über das Autoradio (Lautstärke, Stummschaltung); ohne Radio kein Ton ---------- */
  function rau(ac){ var x=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=x.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1; var s=ac.createBufferSource(); s.buffer=x; s.loop=true; return s; }
  function motor(){ var A=H.audio(); if(!A) return;
    if(!ton||ton.ac!==A.ac){ if(!man&&!wetter) return; var ac=A.ac,o1=ac.createOscillator(),o2=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain(),n=rau(ac),nf=ac.createBiquadFilter(),ng=ac.createGain(); o1.type="sawtooth"; o2.type="triangle"; lp.type="lowpass"; lp.frequency.value=160; g.gain.value=0; ng.gain.value=0; nf.type="bandpass"; nf.Q.value=.4; nf.frequency.value=500; o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(A.out); n.connect(nf); nf.connect(ng); ng.connect(A.out); o1.start(); o2.start(); n.start(); ton={ac:ac,o1:o1,o2:o2,lp:lp,g:g,nf:nf,ng:ng}; }
    var t=ton.ac.currentTime,v=c.v,f=an&&man?38+((v*2.2)%1.15)*17+v*9:40,on=an&&man; ton.o1.frequency.setTargetAtTime(f,t,.09); ton.o2.frequency.setTargetAtTime(f*2.01,t,.09); ton.lp.frequency.setTargetAtTime(120+v*70+(ein.gas?90:0),t,.1);
    ton.g.gain.setTargetAtTime(on?.05+(ein.gas||turbo?.045:0):0,t,.12); ton.nf.frequency.setTargetAtTime(c.rain>.3?1500:350+v*130,t,.3); ton.ng.gain.setTargetAtTime(an?(on?v*.006:0)+c.rain*.028+c.tb*.03:0,t,.2); }
  function hupe(){ var A=H.audio(); if(!A) return; var ac=A.ac,t=ac.currentTime+.01,g=ac.createGain(),lp=ac.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=1500; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.085,t+.02); g.gain.setValueAtTime(.085,t+.34); g.gain.linearRampToValueAtTime(0,t+.45); [349,440].forEach(function(f){ var o=ac.createOscillator(); o.type="square"; o.frequency.value=f; o.connect(lp); o.start(t); o.stop(t+.5); }); lp.connect(g); g.connect(A.out); }
  function boing(){ var A=H.audio(); if(!A) return; var ac=A.ac,t=ac.currentTime+.01,o=ac.createOscillator(),w=ac.createOscillator(),wg=ac.createGain(),g=ac.createGain(); o.type="triangle"; o.frequency.setValueAtTime(190,t); o.frequency.exponentialRampToValueAtTime(420,t+.45); w.frequency.value=17; wg.gain.setValueAtTime(60,t); wg.gain.linearRampToValueAtTime(4,t+.5); w.connect(wg); wg.connect(o.frequency); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.1,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.55); o.connect(g); g.connect(A.out); o.start(t); w.start(t); o.stop(t+.6); w.stop(t+.6); }
  function rausch(){ var A=H.audio(); if(!A) return; var ac=A.ac,t=ac.currentTime+.01,s=rau(ac),f=ac.createBiquadFilter(),g=ac.createGain(); f.type="bandpass"; f.Q.value=2.5; f.frequency.setValueAtTime(700,t); f.frequency.exponentialRampToValueAtTime(3200,t+.3); g.gain.setValueAtTime(.09,t); g.gain.linearRampToValueAtTime(0,t+.36); s.connect(f); f.connect(g); g.connect(A.out); s.start(t); s.stop(t+.4); }
  /* ---------- Anzeige ---------- */
  G.ui=function(da,dt){
    if(da!==an){ an=da; root.classList.toggle("ps-drive",da); if(!da){ wi.style.opacity=0; root.classList.remove("ps-menu"); if(man){ man=false; } leer(); } mark(); radio(); }
    if(ton||(da&&(man||wetter))) motor(); if(!da) return; tun.bild(dt||0);
    if(root.classList.contains("ps-idle")) root.classList.remove("ps-menu");
    txt(kmh,String(Math.round(c.v*50))); txt(unit,"km/h"); rad.setAttribute("transform","rotate("+((c.st*38+c.cv*30).toFixed(1))+" 100 100)");
    $('[data-c="turbo"] i').style.transform="scaleX("+tank.toFixed(2)+")"; press("turbo",turbo); $(".nf-kmh").classList.toggle("nah",nah);
    if(c.rain>.02){ wt+=(dt||0)*(calm?1.2:2.6); var w=.5-.5*Math.cos(wt); wis[0].style.transform=wis[1].style.transform="rotate("+(-82+w*96).toFixed(1)+"deg)"; } wi.style.opacity=c.rain.toFixed(2);
    if((ganz+=dt||0)>1||!zeigt){ ganz=0; zeigt=true; var z=new Date(); txt(dT,("0"+z.getHours()).slice(-2)+":"+("0"+z.getMinutes()).slice(-2)); radio(); }
  };
  G.halt=leer; G.radio=radio; G.navi(); mark(); radio();
};
})();
