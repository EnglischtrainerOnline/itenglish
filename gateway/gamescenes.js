(function(){
"use strict";
/* Spielkulissen: jedes Lernspiel hat eine eigene kleine Spielwelt über der Frage. Jede richtige Antwort bringt sie voran.
   Aufruf aus den Spielen:  GWScene.on(id,"idle",element)  Startbild, Kulisse wird vor "element" eingehängt
                            GWScene.on(id,"start",anzahl)  neue Runde ("ask" = nächste Frage)   GWScene.on(id,"ans",true|false)  Antwort
                            GWScene.on(id,"fin")           Runde beendet   GWScene.sync(id,{...})  Stand direkt setzen
   Neue Kulisse = ein Eintrag in G: nm Name, how Spielidee, tx(s) Statuszeile, end(s) Schlusszeile, draw(c,w,s).
   Zeichenfläche: immer 200 hoch, w breit. s: n Fragen, h Antworten (1 richtig, 0 falsch, -1 offen), p richtige (weich),
   q beantwortete (weich), T Zeit, up/dn Nachklang nach richtig/falsch (1 bis 0), f Schluss (0 bis 1).
   Kein Blitzen. Bei "Bewegung reduzieren" steht das Bild still. Ohne diese Datei laufen alle Spiele weiter. */

var TAU=Math.PI*2, B={};
function cl(x,a,b){ return x<a?a:x>b?b:x; }
function ez(x){ x=cl(x,0,1); return x*x*(3-2*x); }
function rs(seed){ return function(){ seed=(seed*16807)%2147483647; return seed/2147483647; }; }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function sky(c,w,a){ var g=c.createLinearGradient(0,0,0,200); a.forEach(function(x,i){ g.addColorStop(i/(a.length-1),x); }); c.fillStyle=g; c.fillRect(0,0,w,200); }
function rr(c,x,y,w,h,r,f,st,lw){ c.beginPath(); if(c.roundRect) c.roundRect(x,y,w,h,r); else c.rect(x,y,w,h); if(f){ c.fillStyle=f; c.fill(); } if(st){ c.strokeStyle=st; c.lineWidth=lw||1.5; c.stroke(); } }
function ci(c,x,y,r,f,st,lw){ c.beginPath(); c.arc(x,y,Math.max(0,r),0,TAU); if(f){ c.fillStyle=f; c.fill(); } if(st){ c.strokeStyle=st; c.lineWidth=lw||1.5; c.stroke(); } }
function po(c,p,f,st,lw,open){ c.beginPath(); for(var i=0;i<p.length;i+=2) i?c.lineTo(p[i],p[i+1]):c.moveTo(p[i],p[i+1]); if(!open) c.closePath(); if(f){ c.fillStyle=f; c.fill(); } if(st){ c.strokeStyle=st; c.lineWidth=lw||1.5; c.lineJoin="round"; c.lineCap="round"; c.stroke(); } }
function glow(c,x,y,r,rgb,a){ var g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,"rgba("+rgb+","+a+")"); g.addColorStop(1,"rgba("+rgb+",0)"); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); }
function tx(c,s,x,y,z,f,al,ft){ c.font=(ft||"700")+" "+z+"px Outfit,system-ui,sans-serif"; c.textAlign=al||"center"; c.textBaseline="middle"; c.fillStyle=f; c.fillText(s,x,y); }
function stars(c,w,n,sd,mx,T){ var r=rs(sd); for(var i=0;i<n;i++){ var x=r()*w,y=r()*mx,z=r(); c.globalAlpha=.25+.5*z*(.75+.25*Math.sin(T*.8+i)); ci(c,x,y,.5+z*.9,"#fff"); } c.globalAlpha=1; }
function ridge(c,w,y,amp,sd,col,off,step){ var r=[],k,rd=rs(sd); step=step||46; for(k=0;k<64;k++) r.push(rd()); off=off||0; var i0=Math.floor(off/step),p=[-10,210]; for(k=-1;k<w/step+3;k++){ var id=i0+k, v=r[((id%64)+64)%64]; p.push(id*step-off,y-v*amp*(id%2?1:.45)); } p.push(w+90,210); po(c,p,col); }
function spark(c,x,y,a,cols){ for(var i=0;i<14;i++){ var an=i/14*TAU+i, d=(1-a)*(30+i%5*8); c.globalAlpha=a; ci(c,x+Math.cos(an)*d,y+Math.sin(an)*d+(1-a)*(1-a)*24,2.2,cols[i%cols.length]); } c.globalAlpha=1; }
function okN(s){ var k=0; s.h.forEach(function(x){ if(x===1) k++; }); return k; }
function pc(s){ return s.n?okN(s)/s.n:0; }

var G={
/* Vokabelquiz: ein Hochhaus wächst Stockwerk für Stockwerk */
vq:{nm:"Term Tower",ac:"#7CC4FF",ink:"#04182B",how:"Jede richtige Antwort baut ein Stockwerk.",tx:function(s){ return okN(s)+" von "+s.n+" Stockwerken gebaut"; },end:function(s){ return pc(s)===1?"Turm fertig: der höchste der Stadt!":okN(s)+" Stockwerke stehen. Baust du weiter?"; },
 draw:function(c,w,s){
  sky(c,w,["#0b1733","#173a68","#c06a5e"]); stars(c,w,50,5,90,s.T); glow(c,w*.18,44,60,"255,240,200",.25); ci(c,w*.18,44,15,"#ffeec9");
  var r=rs(11),x,k; for(x=-10;x<w;){ var bw=26+r()*34,bh=40+r()*62; rr(c,x,200-bh,bw,bh+4,2,"#13294a"); for(k=0;k<bh/9-1;k++) for(var j=6;j<bw-5;j+=8) if(r()<.34){ c.fillStyle="rgba(255,214,140,.38)"; c.fillRect(x+j,206-bh+k*9,3.5,4); } x+=bw+3+r()*9; }
  c.fillStyle="#081427"; c.fillRect(0,188,w,12);
  var tw=92,cx=w*.62,n=s.n||10,fh=Math.min(20,142/n),base=188,done=s.p,i;
  rr(c,cx-tw/2-10,184,tw+20,6,2,"#25466e");
  for(i=0;i<Math.ceil(done);i++){ var t=ez(done-i),y=base-(i+1)*fh-(1-t)*60; c.globalAlpha=cl(t*2,0,1); rr(c,cx-tw/2,y+.8,tw,fh-1.4,2,i%2?"#3f79b5":"#4a8bcb"); c.fillStyle="#ffe2a0"; var ww=(tw-14)/7; for(k=0;k<7;k++) c.fillRect(cx-tw/2+8+k*ww,y+fh*.28,ww-5,fh*.46); c.globalAlpha=1; }
  var top=base-Math.ceil(done)*fh, kx=cx-tw/2-34, sw=Math.sin(s.T*.7)*3;
  c.strokeStyle="#f0b04a"; c.lineWidth=2; c.beginPath(); for(var yy=188;yy>30;yy-=12){ c.moveTo(kx-5,yy); c.lineTo(kx+5,yy-12); c.moveTo(kx+5,yy); c.lineTo(kx-5,yy-12); } c.moveTo(kx-5,188); c.lineTo(kx-5,24); c.moveTo(kx+5,188); c.lineTo(kx+5,24); c.moveTo(kx-30,24); c.lineTo(cx+44,24); c.moveTo(kx,12); c.lineTo(cx+36,24); c.moveTo(kx,12); c.lineTo(kx-26,24); c.stroke(); rr(c,kx-34,24,16,12,1,"#8f6a2f");
  if(s.f<1&&done<n-.02){ var hy=Math.min(60,top-fh-14); hy=Math.max(34,hy); c.strokeStyle="#dfe9f3"; c.lineWidth=1; c.beginPath(); c.moveTo(cx,24); c.lineTo(cx+sw,hy); c.lineTo(cx+sw-24,hy+7); c.moveTo(cx+sw,hy); c.lineTo(cx+sw+24,hy+7); c.stroke(); rr(c,cx+sw-30,hy+7,60,Math.min(9,fh),2,"#6aa6e0"); }
  if(s.dn>0) tx(c,"?",cx+tw/2+16,top+6,20,"rgba(255,255,255,"+s.dn*.8+")");
  if(s.f>0){ glow(c,cx,top,70*s.f,"124,196,255",.35); if(pc(s)>=.5) for(i=0;i<3;i++){ var a=1-((s.T*.35+i*.33)%1); spark(c,w*(.2+i*.33)%w,40+i*12,a*s.f*.9,["#FFD166","#7CC4FF","#FF9EC0"]); } }
 }},
/* Satz-Check: Detektivwand */
sq:{nm:"Case File",ac:"#FF9C7C",ink:"#2B0E05",how:"Jede richtige Antwort klärt eine Spur auf.",tx:function(s){ return okN(s)+" von "+s.n+" Spuren geklärt"; },end:function(s){ return pc(s)>=.8?"Fall gelöst! Starke Ermittlung.":okN(s)+" Spuren geklärt, der Rest bleibt offen."; },
 draw:function(c,w,s){
  c.fillStyle="#1d1210"; c.fillRect(0,0,w,200); rr(c,14,12,w-28,190,6,"#7a5233"); rr(c,22,20,w-44,190,3,"#a9784c");
  var r=rs(9),i; for(i=0;i<w*.5;i++){ c.fillStyle=r()<.5?"rgba(70,40,20,.28)":"rgba(255,230,190,.16)"; c.fillRect(22+r()*(w-46),20+r()*180,2,1.6); }
  var n=s.n||10,rows=n>10&&w<700?2:1,per=Math.ceil(n/rows),gap=(w-90)/per,cw=Math.min(58,gap-8),pt=[];
  if(rows===2) cw=Math.min(cw,44);
  for(i=0;i<n;i++){ var ro=Math.floor(i/per),co=i%per; pt.push([45+gap*(co+.5),rows===2?62+ro*78+(co%2?8:-6):(i%2?118:78)]); }
  c.strokeStyle="#c8302c"; c.lineWidth=1.8; var pv=null; for(i=0;i<n;i++) if(s.h[i]===1){ if(pv){ c.beginPath(); c.moveTo(pv[0],pv[1]-cw*.5); c.quadraticCurveTo((pv[0]+pt[i][0])/2,(pv[1]+pt[i][1])/2-cw*.5+9,pt[i][0],pt[i][1]-cw*.5); c.stroke(); } pv=pt[i]; }
  for(i=0;i<n;i++){ var h=s.h[i],x=pt[i][0],y=pt[i][1],last=i===s.h.length-1,sc=last&&h===1?1+s.up*.16:1; c.save(); c.translate(x,y); c.rotate((i%3-1)*.05); c.scale(sc,sc); c.globalAlpha=h==null||h===-1?.8:1;
   rr(c,-cw/2+2,-cw*.56+3,cw,cw*1.12,2,"rgba(40,18,8,.45)"); rr(c,-cw/2,-cw*.56,cw,cw*1.12,2,h===1?"#fff8ea":h===0?"#cbb9a4":"#e6d6be"); rr(c,-cw/2+4,-cw*.56+4,cw-8,cw*.76,1,h===1?"#27566a":h===0?"#6b5a4c":"#8d7a66");
   if(h===1){ po(c,[-cw*.2,-cw*.16,-cw*.05,0,cw*.22,-cw*.34],null,"#8DF0B8",cw*.09,true); } else tx(c,"?",0,-cw*.14,cw*.42,h===0?"#b7a08a":"#f3e7d3");
   c.fillStyle="#7d6a58"; c.fillRect(-cw*.32,cw*.32,cw*.64,2); c.fillRect(-cw*.32,cw*.42,cw*.42,2); c.globalAlpha=1; ci(c,0,-cw*.54,3.4,h===1?"#e0352f":"#e9b949"); c.restore(); }
  if(!s.f&&s.h.length<n){ var a=pt[s.h.length],mx=a[0]+Math.sin(s.T*.9)*5,my=a[1]+Math.cos(s.T*.7)*4; c.strokeStyle="#2b1a10"; c.lineWidth=7; c.lineCap="round"; c.beginPath(); c.moveTo(mx+18,my+18); c.lineTo(mx+36,my+37); c.stroke(); ci(c,mx,my,24,"rgba(210,240,255,.22)","#d9b36a",4.5); c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=2.5; c.beginPath(); c.arc(mx,my,17,3.5,4.5); c.stroke(); }
  glow(c,w*.5,-10,w*.42,"255,214,150",.3); var v=c.createLinearGradient(0,0,w,0); v.addColorStop(0,"rgba(20,8,4,.6)"); v.addColorStop(.25,"rgba(20,8,4,0)"); v.addColorStop(.75,"rgba(20,8,4,0)"); v.addColorStop(1,"rgba(20,8,4,.6)"); c.fillStyle=v; c.fillRect(0,0,w,200);
  if(s.f>0){ var q=ez(s.f*1.6),t=pc(s)>=.8?"CASE CLOSED":"TO BE CONTINUED"; c.save(); c.globalAlpha=q; c.translate(w/2,102); c.rotate(-.09); c.scale(2-q,2-q); c.font="700 34px Outfit,sans-serif"; var tw=c.measureText(t).width+34; rr(c,-tw/2,-28,tw,56,6,"rgba(255,246,230,.9)","#c8302c",4); tx(c,t,0,2,34,"#c8302c"); c.restore(); }
 }},
/* Phrasal Verb Gap Game: Brücke über die Dächer */
pq:{nm:"Rooftop Bridge",ac:"#C3A6FF",ink:"#180A36",how:"Jede richtige Antwort legt eine Planke über die Lücke.",tx:function(s){ return okN(s)+" von "+s.n+" Planken gelegt"; },end:function(s){ return pc(s)===1?"Lückenlos ans Ziel!":"Drüben angekommen, mit "+(s.n-okN(s))+(s.n-okN(s)===1?" Sprung.":" Sprüngen."); },
 draw:function(c,w,s){
  sky(c,w,["#150b34","#41256f","#d0648c"]); stars(c,w,40,3,80,s.T); glow(c,w*.76,118,90,"255,190,150",.4); ci(c,w*.76,118,26,"#ffd2a8");
  var r=rs(21),x,k; for(x=-6;x<w;){ var bw=20+r()*30,bh=36+r()*46; rr(c,x,200-bh,bw,bh+4,1,"#2c1955"); for(k=0;k<6;k++) if(r()<.6){ c.fillStyle="rgba(255,190,220,.4)"; c.fillRect(x+4+r()*(bw-9),206-bh+r()*(bh-14),3,4); } x+=bw+2+r()*12; }
  var x0=w*.13,x1=w*.87,Y=124,n=s.n||10,st=(x1-x0)/n,i;
  function roof(a,b){ rr(c,a,Y,b-a,90,0,"#160b33"); rr(c,a,Y-5,b-a,7,1,"#8a6bd0"); for(var u=a+12;u<b-10;u+=20) for(var v=Y+14;v<196;v+=18){ c.fillStyle=((u+v)|0)%3?"rgba(195,166,255,.16)":"rgba(255,214,140,.5)"; c.fillRect(u,v,9,9); } }
  roof(-5,x0); roof(x1,w+5);
  for(i=0;i<n;i++){ var h=s.h[i],a=x0+i*st,t=i===s.h.length-1&&s.up?ez((1-s.up)*2.4):1; if(h===1){ c.globalAlpha=t; rr(c,a+1,Y-5-(1-t)*34,st-2,9,2,"#e8c08a","#7a4f2b",1); c.fillStyle="#7a4f2b"; c.fillRect(a+4,Y-2-(1-t)*34,2,3); c.fillRect(a+st-6,Y-2-(1-t)*34,2,3); c.globalAlpha=1; } else { c.setLineDash([4,5]); c.strokeStyle=h===0?"rgba(255,160,160,.6)":"rgba(255,255,255,.34)"; c.lineWidth=1.5; c.strokeRect(a+2,Y-4,st-4,7); c.setLineDash([]); } }
  c.strokeStyle="rgba(255,255,255,.4)"; c.lineWidth=1.5; c.beginPath(); c.moveTo(x0-4,Y-34); c.quadraticCurveTo(w/2,Y-10,x1+4,Y-34); c.moveTo(x0-4,Y-34); c.lineTo(x0-4,Y-4); c.moveTo(x1+4,Y-34); c.lineTo(x1+4,Y-4); c.stroke();
  var fx=w*.945; c.strokeStyle="#e8e0ff"; c.lineWidth=3; c.beginPath(); c.moveTo(fx,Y-5); c.lineTo(fx,Y-66); c.stroke(); c.beginPath(); c.moveTo(fx,Y-66); for(k=0;k<=6;k++) c.lineTo(fx-k*5,Y-66+Math.sin(s.T*3+k*.8)*1.8*k/6); for(k=6;k>=0;k--) c.lineTo(fx-k*5,Y-46+Math.sin(s.T*3+k*.8)*1.8*k/6); c.closePath(); c.fillStyle=s.f?"#3DDC97":"#FFD166"; c.fill();
  /* Figur */
  var q=s.q, fr=q%1, px=s.h.length||s.f?x0+(q-.5)*st:x0-24; if(q<.5) px=x0-24+(st*.5+24)*q*2*.98; if(s.f) px+=(w*.905-px)*ez(s.f); var mv=(fr>.02&&fr<.98)||(s.f>0&&s.f<1), hop=mv?Math.abs(Math.sin(fr*Math.PI))*(s.h[s.h.length-1]===0?26:13):Math.abs(Math.sin(s.T*1.6))*1.2, y=Y-6-hop+(s.f>=1?-Math.abs(Math.sin(s.T*3))*5:0), L=mv?Math.sin(s.T*16)*6:0;
  ci(c,px,Y-3,8,"rgba(0,0,0,.25)"); c.strokeStyle="#5fe0ea"; c.lineWidth=4; c.lineCap="round"; c.beginPath(); c.moveTo(px-3,y-11); c.lineTo(px-3-L,y); c.moveTo(px+3,y-11); c.lineTo(px+3+L,y); c.moveTo(px-8,y-20); c.lineTo(px-14,y-(s.f>=1?32:14)-L*.5); c.moveTo(px+8,y-20); c.lineTo(px+14,y-(s.f>=1?32:14)+L*.5); c.stroke();
  rr(c,px-8,y-25,16,16,5,"#00B2CA"); rr(c,px-10,y-43,20,17,6,"#e8f7fa"); rr(c,px-7,y-39,14,8,4,"#0a2230"); ci(c,px-2,y-35,1.7,"#7AE7F5"); ci(c,px+4,y-35,1.7,"#7AE7F5"); c.strokeStyle="#e8f7fa"; c.lineWidth=2; c.beginPath(); c.moveTo(px,y-43); c.lineTo(px,y-48); c.stroke(); ci(c,px,y-49,2.4,"#FFD166");
 }},
/* Verbindungswörter: Waggons koppeln */
lq:{nm:"Link Express",ac:"#FFC06A",ink:"#2B1600",how:"Jede richtige Antwort koppelt einen Waggon an.",tx:function(s){ return okN(s)+" von "+s.n+" Waggons angekoppelt"; },end:function(s){ return "Abfahrt mit "+okN(s)+(okN(s)===1?" Waggon!":" Waggons!"); },
 draw:function(c,w,s){
  var run=s.f>0?s.ft*70*ez(s.f):0; sky(c,w,["#2b1d4e","#b3506a","#ffb765"]); glow(c,w*.3,112,130,"255,226,160",.6); ci(c,w*.3,112,24,"#fff0c4");
  ridge(c,w,128,56,4,"#7a3a5e",run*.12,70); ridge(c,w,150,44,8,"#54284d",run*.3,52);
  c.fillStyle="#311836"; c.fillRect(0,156,w,44); var k; for(k=0;k<w/90+2;k++){ var tx0=k*90-(run*.8)%90; po(c,[tx0,160,tx0+9,132,tx0+18,160],"#3f1f3f"); po(c,[tx0+3,148,tx0+9,124,tx0+15,148],"#4a2648"); }
  c.fillStyle="#1f0f24"; c.fillRect(0,176,w,24); for(k=0;k<w/18+2;k++){ c.fillStyle="#6b4634"; c.fillRect(k*18-run%18,179,10,5); } c.fillStyle="#d9c0ae"; c.fillRect(0,176,w,2.6);
  var n=s.n||10, cw=Math.min(66,(w*.74-20)/n), lx=w*.80, y=174, i, rot=run/8+s.q*5, ch=30, cols=["#d8574b","#e8983e","#3f9d8c","#4d7fc4","#a865b8"];
  function wheel(x,r){ ci(c,x,y-r+2,r,"#1a1020","#f0dcc8",1.6); c.strokeStyle="#f0dcc8"; c.lineWidth=1.2; c.beginPath(); for(var u=0;u<2;u++){ var a=rot+u*1.57; c.moveTo(x-Math.cos(a)*r,y-r+2-Math.sin(a)*r); c.lineTo(x+Math.cos(a)*r,y-r+2+Math.sin(a)*r); } c.stroke(); }
  for(i=0;i<Math.ceil(s.p);i++){ var t=ez(s.p-i), x=lx-14-(i+1)*cw-(1-t)*(lx-(i+1)*cw); rr(c,x+3,y-10-ch,cw-6,ch+2,4,cols[i%5]); rr(c,x+3,y-12-ch,cw-6,5,3,"#fbe6cc"); var nw=Math.max(1,Math.floor((cw-14)/13)); for(k=0;k<nw;k++) rr(c,x+8+k*13,y-4-ch,8,10,1.5,"#fff2c6"); c.fillStyle="#f3d9b8"; c.fillRect(x+cw-4,y-12,8,3); if(cw>26){ wheel(x+12,5.5); wheel(x+cw-12,5.5); } else wheel(x+cw/2,5); }
  /* Lok */
  rr(c,lx-14,y-50,30,42,4,"#8e2f38"); rr(c,lx-18,y-54,38,6,3,"#fbe6cc"); rr(c,lx-8,y-43,16,14,2,"#fff2c6"); rr(c,lx+12,y-36,50,28,10,"#b13b43"); rr(c,lx+22,y-36,4,28,0,"#f0c070"); rr(c,lx+42,y-36,4,28,0,"#f0c070"); rr(c,lx+46,y-52,10,18,2,"#5c1f2a"); rr(c,lx+43,y-56,16,6,2,"#f0c070"); ci(c,lx+63,y-24,4.5,"#fff6cf"); glow(c,lx+70,y-24,40,"255,240,190",.35); po(c,[lx+56,y-8,lx+76,y+1,lx+52,y+1],"#f0c070"); wheel(lx,8); wheel(lx+22,8); wheel(lx+44,8);
  for(i=0;i<5;i++){ var a=((s.T*(s.f?.7:.28)+i*.2)%1); c.globalAlpha=(1-a)*(s.f?.5:.26); ci(c,lx+51-a*(s.f?120:26),y-60-a*46,5+a*15,"#fff"); } c.globalAlpha=1;
  if(s.up>.55) spark(c,lx-14-Math.ceil(s.p)*cw+cw,y-14,(s.up-.55)/.45,["#FFD166","#fff"]);
 }},
/* History Quiz: Zeitmaschine */
hq:{nm:"Time Machine",ac:"#F2C98C",ink:"#2A1703",how:"Jede Frage bringt dich ein Stück weiter Richtung Gegenwart.",tx:function(s){ return "Jahr "+Math.round(1945+81*cl(s.h.length/s.n,0,1))+", "+okN(s)+" richtig"; },end:function(s){ return "Zurück im Jahr 2026 mit "+okN(s)+" von "+s.n+" Treffern."; },
 draw:function(c,w,s){
  var t=cl(s.q/(s.n||10),0,1),cx=w/2,cy=92,i,z,spd=s.T*.10+s.q*.6; c.fillStyle="#120b1c"; c.fillRect(0,0,w,200);
  for(i=0;i<16;i++){ z=((i/16+spd)%1); var R=Math.pow(z,2.1)*w*.72+16; c.globalAlpha=Math.min(1,z*1.6)*(1-z*.55); c.strokeStyle=i%4===0?"#F2C98C":i%2?"#6b3f78":"#3b5f86"; c.lineWidth=1+z*7; c.beginPath(); c.ellipse(cx,cy,R,R*.5,.12*Math.sin(i),0,TAU); c.stroke(); }
  var r=rs(5); for(i=0;i<40;i++){ z=((r()+spd*1.3)%1); var a=r()*TAU,d=z*z*w*.6+20; c.globalAlpha=z; ci(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.5,.6+z*1.8,"#ffe9c4"); } c.globalAlpha=1;
  glow(c,cx,cy,130,"242,201,140",.28+s.up*.2);
  /* Rechner der Epoche, wandern nach außen */
  var era=[0,.2,.42,.64,.86]; era.forEach(function(e,k){ var u=(t-e+.13)/.26; if(u<=0||u>=1) return; var al=Math.min(1,u*5,(1-u)*5), X=cx+(k%2?1:-1)*(118+u*w*.12), Y=96, S=.75+u*.55; if(k===4&&t>.95) al=1; c.save(); c.globalAlpha=al; c.translate(X,Y); c.scale(S,S);
   if(k===0){ rr(c,-34,-40,68,76,3,"#5c6b66"); for(var a=0;a<4;a++) for(var b=0;b<6;b++) ci(c,-26+b*10,-30+a*11,3,(a+b+Math.floor(s.T*1.2))%3?"#33403c":"#ffcf6a"); ci(c,-16,22,9,"#2c3733","#c9d6d0"); ci(c,14,22,9,"#2c3733","#c9d6d0"); }
   else if(k===1){ rr(c,-32,-34,64,72,4,"#b8b09a"); ci(c,-13,-12,14,"#3c4450","#e8e2cf",2); ci(c,16,-12,11,"#3c4450","#e8e2cf",2); rr(c,-24,12,48,16,2,"#3c4450"); }
   else if(k===2){ rr(c,-30,-36,60,46,6,"#d6c7a1"); rr(c,-23,-30,46,32,4,"#0d2a1c"); tx(c,"READY.",-19,-20,9,"#6df0a0","left"); rr(c,-36,14,72,16,4,"#bfae86"); for(a=0;a<8;a++) rr(c,-31+a*8,18,6,7,1,"#6e6048"); }
   else if(k===3){ rr(c,-36,-36,54,42,3,"#cfd5d8"); rr(c,-31,-31,44,31,2,"#1c6a9e"); rr(c,-20,7,22,6,1,"#aab2b6"); rr(c,22,-36,20,52,3,"#cfd5d8"); rr(c,25,-30,14,4,1,"#6d777c"); ci(c,32,6,3,"#7ef0a8"); }
   else { rr(c,-17,-36,34,66,7,"#141b26","#dfe9f3",2.5); rr(c,-13,-29,26,50,2,"#2b6fc4"); for(a=0;a<6;a++) rr(c,-10+(a%2)*11,-25+Math.floor(a/2)*13,9,9,2.5,["#FFD166","#3DDC97","#FF9EC0","#7CC4FF","#C3A6FF","#fff"][a]); }
   c.restore(); });
  rr(c,cx-74,cy-31,148,62,12,"rgba(18,11,28,.88)","#F2C98C",2.5); tx(c,String(Math.round(1945+81*t)),cx,cy+2,42,"#FFE3B5");
  var n=s.n||10,x0=w*.12,ww=w*.76; c.strokeStyle="#7b5c49"; c.lineWidth=2; c.beginPath(); c.moveTo(x0,182); c.lineTo(x0+ww,182); c.stroke(); for(i=0;i<n;i++){ var h=s.h[i]; ci(c,x0+ww*(i+.5)/n,182,h===1?6:4.5,h===1?"#3DDC97":h===0?"#FF7A7A":"#2a1c33","#F2C98C",1.5); }
  po(c,[x0+ww*t-6,168,x0+ww*t+6,168,x0+ww*t,176],"#FFE3B5");
 }},
/* Research Quiz: Tauchgang zur Datentruhe */
rq:{nm:"Deep Research",ac:"#52DDF0",ink:"#00232B",how:"Jede richtige Antwort bringt dich tiefer zum Datenschatz.",tx:function(s){ return "Tiefe "+(okN(s)*100).toLocaleString("de-DE")+" m, Ziel "+(s.n*100).toLocaleString("de-DE")+" m"; },end:function(s){ return pc(s)>=.8?"Datenschatz gefunden!":"Auftauchen aus "+okN(s)*100+" Metern Tiefe."; },
 draw:function(c,w,s){
  var t=cl(s.p/(s.n||10),0,1),cam=Math.min(1,t/.85)*560,i,x,y,T=s.T; function mix(a,b,k){ return "rgb("+a.map(function(v,j){ return Math.round(v+(b[j]-v)*k); }).join(",")+")"; }
  sky(c,w,[mix([28,150,176],[4,20,42],Math.pow(t,.6)),mix([10,88,122],[2,9,24],Math.pow(t,.6))]);
  if(t<.5){ c.globalAlpha=(.5-t)*.5; for(i=0;i<5;i++){ x=w*(.1+i*.2)+Math.sin(T*.3+i)*12; po(c,[x,-5,x+26,-5,x-30,205,x-90,205],"#d5fbff"); } c.globalAlpha=1; }
  var r=rs(17); for(i=0;i<26;i++){ x=r()*w; var by=(r()*900-cam*1.15-T*(8+r()*14)); y=((by%240)+240)%240-20; ci(c,x+Math.sin(T+i)*3,y,1.2+r()*2.8,null,"rgba(220,250,255,.4)",1); }
  for(i=0;i<9;i++){ var fy=110+i%3*24-cam*1.0+(i<5?20:190); x=((T*(14+i*2)+i*131)%(w+120))-60; if(fy>-20&&fy<220){ po(c,[x-14,fy,x-22,fy-6,x-22,fy+6],i%2?"#ffb765":"#8ee6d8"); c.beginPath(); c.ellipse(x,fy,14,7,0,0,TAU); c.fillStyle=i%2?"#ffb765":"#8ee6d8"; c.fill(); ci(c,x+8,fy-1.5,1.6,"#062230"); } }
  for(i=0;i<4;i++){ x=w*(.2+i*.22); y=450+i*36-cam+Math.sin(T*.9+i)*8; if(y>-40&&y<230){ glow(c,x,y,34,"214,150,255",.35); c.beginPath(); c.arc(x,y,14,Math.PI,0); c.fillStyle="rgba(222,170,255,.8)"; c.fill(); c.strokeStyle="rgba(222,170,255,.6)"; c.lineWidth=2; for(var k=-2;k<3;k++){ c.beginPath(); c.moveTo(x+k*5,y); c.quadraticCurveTo(x+k*5+Math.sin(T*2+k)*5,y+13,x+k*5,y+24); c.stroke(); } } }
  var fl=740-cam; if(fl<215){ po(c,[0,fl+6,w*.2,fl-6,w*.45,fl+5,w*.72,fl-3,w,fl+8,w,230,0,230],"#0d2c3a"); r=rs(33); for(i=0;i<14;i++){ x=r()*w; var hh=14+r()*26; c.strokeStyle=i%2?"#1c6a5a":"#8a4a78"; c.lineWidth=4; c.lineCap="round"; c.beginPath(); c.moveTo(x,fl+6); c.quadraticCurveTo(x+Math.sin(T+i)*8,fl-hh*.5,x+Math.sin(T+i)*5,fl-hh); c.stroke(); }
   x=w*.70; glow(c,x,fl-16,60+s.f*30,"255,214,120",.35+s.f*.4); rr(c,x-24,fl-22,48,26,3,"#8a5a2c","#f0c070",2); rr(c,x-24,fl-32-s.f*8,48,13,6,"#a56e38","#f0c070",2); ci(c,x,fl-16,4,"#ffe9a8"); if(s.f>0) for(i=0;i<5;i++) tx(c,"01101".charAt(i),x-20+i*10,fl-46-Math.abs(Math.sin(T*1.4+i))*16*s.f,13,"#FFD166"); }
  var sx=w*.36+Math.sin(T*.4)*8,sy=94+Math.sin(T*1.1)*4+s.up*8; var g=c.createLinearGradient(sx+40,0,sx+230,0); g.addColorStop(0,"rgba(255,246,200,.42)"); g.addColorStop(1,"rgba(255,246,200,0)"); po(c,[sx+42,sy-2,sx+230,sy-36,sx+230,sy+62,sx+42,sy+8],g);
  c.save(); c.translate(sx-52,sy); var pr=Math.cos(T*9)*13; rr(c,-3,-Math.abs(pr),6,Math.abs(pr)*2+2,3,"#d9e8ee"); c.restore(); po(c,[sx-52,sy-3,sx-34,sy-16,sx-34,sy+16,sx-52,sy+3],"#d89a1e"); c.beginPath(); c.ellipse(sx,sy,46,24,0,0,TAU); c.fillStyle="#ffc23d"; c.fill(); c.beginPath(); c.ellipse(sx,sy+9,42,14,0,0,Math.PI); c.fillStyle="#e39d1c"; c.fill(); rr(c,sx-12,sy-38,26,18,5,"#ffc23d"); c.strokeStyle="#d9e8ee"; c.lineWidth=4; c.beginPath(); c.moveTo(sx+4,sy-37); c.lineTo(sx+4,sy-50); c.lineTo(sx+14,sy-50); c.stroke(); [-20,0,20].forEach(function(o){ ci(c,sx+o,sy-2,7.5,"#bff3ff","#8a5a10",2.5); }); ci(c,sx+43,sy+3,5,"#fff8d8");
  var gx=w-26; rr(c,gx-5,20,10,160,5,"rgba(0,20,30,.55)","rgba(210,250,255,.5)",1); rr(c,gx-3,22,6,156*t,3,"#52DDF0"); po(c,[gx-9,22+156*t-5,gx-9,22+156*t+5,gx-3,22+156*t],"#ffc23d");
 }},
/* Tense Trainer: Uhrwerk */
tn:{nm:"Clockwork",ac:"#EBCB74",ink:"#251A02",how:"Jeder gelöste Satz setzt ein Zahnrad ins Uhrwerk.",tx:function(s){ return okN(s)+" von "+s.n+" Zahnrädern eingesetzt"; },end:function(s){ return pc(s)>=.8?"Das Uhrwerk läuft!":okN(s)+" Zahnräder drehen sich schon."; },
 draw:function(c,w,s){
  sky(c,w,["#1c1710","#2e2417","#17110a"]); var i,r=rs(4); for(i=0;i<w/46+1;i++){ c.fillStyle=i%2?"rgba(255,220,150,.028)":"rgba(0,0,0,.14)"; c.fillRect(i*46,0,46,200); }
  glow(c,w*.84,90,150,"255,214,130",.24); glow(c,w*.3,40,200,"235,190,110",.12);
  var n=s.n||10,W=w*.72-30,step=W/n,big=Math.min(37,step*.72),T=s.T*(.25+.75*cl(s.p/n,0,1))+s.q*.8, cols=["#e0b252","#b9803a","#cfd3d0","#c96f4a"];
  function gear(x,y,R,a,col,ghost){ var k=Math.max(8,Math.round(R/2.6)),j,p=[]; for(j=0;j<k*4;j++){ var an=a+j/(k*4)*TAU, rad=(j%4<2)?R:R*.84; p.push(x+Math.cos(an)*rad,y+Math.sin(an)*rad); } if(ghost){ c.setLineDash([3,4]); po(c,p,null,ghost,1.4); c.setLineDash([]); return; } po(c,p,col); ci(c,x,y,R*.66,"rgba(0,0,0,.22)"); c.strokeStyle=col; c.lineWidth=R*.15; c.beginPath(); for(j=0;j<3;j++){ var q=a+j*TAU/6; c.moveTo(x-Math.cos(q)*R*.7,y-Math.sin(q)*R*.7); c.lineTo(x+Math.cos(q)*R*.7,y+Math.sin(q)*R*.7); } c.stroke(); ci(c,x,y,R*.24,col,"rgba(0,0,0,.4)",1.5); ci(c,x,y,R*.08,"#241a0d"); }
  for(i=0;i<n;i++){ var x=24+step*(i+.5),y=i%2?128:82,R=big*(i%3===1?.86:1),h=s.h[i],last=i===s.h.length-1; if(h===1){ var t=last&&s.up?ez((1-s.up)*2.2):1; c.save(); c.translate(x,y-(1-t)*50); c.globalAlpha=t; gear(0,0,R*(1+(last?s.up*.12:0)),(i%2?-1:1)*T*(30/R),cols[i%4]); c.restore(); } else gear(x,y,R,0,null,h===0?"rgba(255,150,130,.55)":"rgba(255,230,180,.28)"); }
  var cx=w*.85,cy=94,Q=Math.min(66,w*.12); c.strokeStyle="#b9803a"; c.lineWidth=3; var pa=Math.sin(s.T*2)*.22*(s.h.length||s.demo?1:.3); c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.sin(pa)*92,cy+Math.cos(pa)*92); c.stroke(); ci(c,cx+Math.sin(pa)*92,cy+Math.cos(pa)*92,10,"#e0b252","#6b4a18",2);
  ci(c,cx,cy,Q+7,"#8a5c26"); ci(c,cx,cy,Q+3,"#e0b252"); ci(c,cx,cy,Q-2,"#fbf1da"); for(i=0;i<12;i++){ var a=i/12*TAU; c.strokeStyle="#3b2a12"; c.lineWidth=i%3?1.6:3.4; c.beginPath(); c.moveTo(cx+Math.sin(a)*(Q-8),cy-Math.cos(a)*(Q-8)); c.lineTo(cx+Math.sin(a)*(Q-(i%3?13:17)),cy-Math.cos(a)*(Q-(i%3?13:17))); c.stroke(); }
  var m=s.p/n*TAU; c.lineCap="round"; c.strokeStyle="#2b1e0c"; c.lineWidth=5; c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.sin(m/12+5.76)*Q*.45,cy-Math.cos(m/12+5.76)*Q*.45); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.sin(m)*Q*.68,cy-Math.cos(m)*Q*.68); c.stroke(); ci(c,cx,cy,4.5,"#c8302c");
  if(s.f>0&&pc(s)>=.5) for(i=1;i<4;i++){ var u=(s.T*.5+i/3)%1; c.globalAlpha=(1-u)*.5*s.f; ci(c,cx,cy,Q+8+u*46,null,"#FFE3A0",2.5); c.globalAlpha=1; }
 }},
/* Lückentext: Platine bestücken */
gx:{nm:"Board Builder",ac:"#FF9BC2",ink:"#33071C",how:"Jede richtige Antwort setzt einen Chip ein.",tx:function(s){ return okN(s)+" von "+s.n+" Chips eingesetzt"; },end:function(s){ return pc(s)>=.8?"Der Rechner startet!":okN(s)+" Chips sitzen. Der Rest fehlt noch."; },
 draw:function(c,w,s){
  c.fillStyle="#0b2f2a"; c.fillRect(0,0,w,200); var r=rs(8),i,k; c.strokeStyle="rgba(120,230,190,.13)"; c.lineWidth=1.6; for(i=0;i<w/16;i++){ var x=r()*w,y=r()*200,d=20+r()*60; c.beginPath(); c.moveTo(x,y); c.lineTo(x+d,y); c.lineTo(x+d+14,y+(r()<.5?14:-14)); c.lineTo(x+d+44,y+(r()<.5?14:-14)); c.stroke(); ci(c,x,y,2.6,null,"rgba(120,230,190,.25)",1.4); }
  var n=s.n||10,mon=Math.min(210,w*.27),W=w-mon-60,rows=n>10?2:1; if(W/n<44) rows=2; var per=Math.ceil(n/rows),st=W/per,cs=Math.min(rows>1?38:46,st-12),bus=116;
  c.strokeStyle="#e8c06a"; c.lineWidth=5; c.beginPath(); c.moveTo(20,bus); c.lineTo(w-mon-24,bus); c.stroke(); c.strokeStyle="#0b2f2a"; c.lineWidth=1.5; c.beginPath(); c.moveTo(20,bus); c.lineTo(w-mon-24,bus); c.stroke();
  for(i=0;i<n;i++){ var X=24+st*(i%per+.5),up=rows>1?i<per:i%2===0,Y=up?bus-20-cs/2:bus+18+cs/2,h=s.h[i],on=h===1,last=i===s.h.length-1,t=last&&s.up?ez((1-s.up)*2.4):1; c.strokeStyle=on?"#FF9BC2":"rgba(232,192,106,.35)"; c.lineWidth=on?3.5:2.5; c.beginPath(); c.moveTo(X,bus); c.lineTo(X,Y); c.stroke();
   rr(c,X-cs/2,Y-cs/2,cs,cs,4,"#082019",h===0?"rgba(255,122,122,.8)":"rgba(232,240,245,.35)",1.6); if(h===0) po(c,[X-7,Y-7,X+7,Y+7],null,"rgba(255,122,122,.7)",3,true),po(c,[X+7,Y-7,X-7,Y+7],null,"rgba(255,122,122,.7)",3,true);
   if(on){ c.save(); c.globalAlpha=t; c.translate(X,Y-(1-t)*40); c.fillStyle="#d8e2e8"; for(k=0;k<4;k++){ var o=-cs*.33+k*cs*.22; c.fillRect(o-1.5,-cs/2-3,3.5,cs+6); c.fillRect(-cs/2-3,o-1.5,cs+6,3.5); } rr(c,-cs/2+2,-cs/2+2,cs-4,cs-4,4,"#1b2430","#465568",1.5); rr(c,-cs*.2,-cs*.2,cs*.4,cs*.4,3,"#FF9BC2"); ci(c,-cs*.33,-cs*.33,2,"#fff"); c.restore(); if(t>.9){ glow(c,X,Y,cs*.8,"255,155,194",.22); var u=((s.T*.45+i*.17)%1), ex=w-mon-24; if(X+(ex-X)*u<ex) ci(c,X+(ex-X)*u,bus,3.4,"#fff"); } } }
  var mx=w-mon-14,done=cl(s.p/n,0,1); rr(c,mx+mon/2-14,150,28,26,2,"#5d6b78"); rr(c,mx+mon/2-34,174,68,8,4,"#7d8b98"); rr(c,mx,26,mon,126,10,"#28323e","#8b99a6",2); rr(c,mx+9,35,mon-18,108,5,"#0a1420"); tx(c,s.f>0&&pc(s)>=.8?"HELLO, WORLD!":"BOOT "+Math.round(done*100)+" %",mx+mon/2,78,Math.min(21,mon*.105),s.f>0&&pc(s)>=.8?"#8DF0B8":"#FFD0E2"); rr(c,mx+24,100,mon-48,12,6,"#1d2b3a"); if(done>.02) rr(c,mx+24,100,Math.max(12,(mon-48)*done),12,6,"#FF9BC2"); ci(c,mx+mon-14,146,2.5,done>0?"#3DDC97":"#FF7A7A");
 }},
/* Test-Generator: Gipfelsturm */
tb:{nm:"Summit Test",ac:"#A9B6FF",ink:"#0B1036",how:"Jede Frage bringt dich höher zum Gipfel.",tx:function(s){ return Math.round(s.h.length/s.n*3000).toLocaleString("de-DE")+" m erreicht, Gipfel bei 3.000 m"; },end:function(s){ return "Gipfel erreicht, "+okN(s)+" von "+s.n+" richtig!"; },
 draw:function(c,w,s){
  sky(c,w,["#141c4c","#5165b8","#f3b7a3"]); stars(c,w,36,13,60,s.T); glow(c,w*.2,128,120,"255,226,190",.5); ci(c,w*.2,128,20,"#fff1d6"); ridge(c,w,150,70,31,"#5a6bb4",0,64); ridge(c,w,168,60,12,"#3d4c94",0,50);
  var P=[[.06,192],[.2,170],[.17,150],[.34,138],[.30,116],[.47,104],[.44,84],[.58,70],[.565,52],[.655,28]]; if(w<520) P=P.map(function(p){ return [p[0]*1.05,p[1]]; }); var pk=P[9][0]*w;
  po(c,[-10,210,w*.12,176,w*.27,128,w*.40,92,w*.52,56,pk,20,w*.74,66,w*.83,104,w*.93,150,w+10,186,w+10,210],"#26326e"); po(c,[pk,20,w*.74,66,w*.83,104,w*.93,150,w+10,186,w+10,210,w*.7,210,w*.72,140,w*.67,80],"#1a2454"); po(c,[pk,20,w*.585,41,w*.605,50,w*.63,42,w*.655,56,w*.68,44,w*.705,52],"#f2f5ff");
  var L=[0],i; for(i=1;i<10;i++) L.push(L[i-1]+Math.hypot((P[i][0]-P[i-1][0])*w,P[i][1]-P[i-1][1])); function at(u){ var d=cl(u,0,1)*L[9],k=1; while(k<9&&L[k]<d) k++; var f=(d-L[k-1])/(L[k]-L[k-1]); return [(P[k-1][0]+(P[k][0]-P[k-1][0])*f)*w,P[k-1][1]+(P[k][1]-P[k-1][1])*f]; }
  c.setLineDash([6,6]); c.strokeStyle="rgba(255,255,255,.55)"; c.lineWidth=2.4; c.beginPath(); P.forEach(function(p,j){ j?c.lineTo(p[0]*w,p[1]):c.moveTo(p[0]*w,p[1]); }); c.stroke(); c.setLineDash([]);
  var n=s.n||10; for(i=0;i<s.h.length;i++){ var a=at((i+1)/n); ci(c,a[0],a[1],n>30?2.4:4,s.h[i]===1?"#3DDC97":s.h[i]===0?"#FF8f8f":"#A9B6FF","#141c4c",1.2); }
  [.33,.66].forEach(function(u){ var a=at(u); po(c,[a[0]+12,a[1]+2,a[0]+22,a[1]-13,a[0]+32,a[1]+2],"#ffb14d"); po(c,[a[0]+19,a[1]+2,a[0]+22,a[1]-7,a[0]+25,a[1]+2],"#7a3a16"); });
  c.strokeStyle="#fff"; c.lineWidth=2.5; c.beginPath(); c.moveTo(pk+5,22); c.lineTo(pk+5,2); c.stroke(); var fl=Math.sin(s.T*3)*2; po(c,[pk+5,2,pk+26,6+fl,pk+5,13],s.f?"#3DDC97":"#FFD166");
  var b=at(s.q/n),bo=Math.abs(Math.sin(s.q*TAU*1.5))*3,X=b[0],Y=b[1]-bo; c.strokeStyle="#0f1538"; c.lineWidth=3.4; c.lineCap="round"; c.beginPath(); c.moveTo(X-2,Y-8); c.lineTo(X-5,Y); c.moveTo(X+2,Y-8); c.lineTo(X+5,Y); c.stroke(); rr(c,X-10,Y-21,7,12,3,"#FFD166"); rr(c,X-5,Y-21,11,14,4,"#e2504a"); ci(c,X+1,Y-26,5.5,"#f5cfae"); c.beginPath(); c.arc(X+1,Y-27.5,6,Math.PI,0); c.fillStyle="#2b3da0"; c.fill(); c.strokeStyle="#5d3a1c"; c.lineWidth=2; c.beginPath(); c.moveTo(X+11,Y+1); c.lineTo(X+9,Y-22); c.moveTo(X+5,Y-16); c.lineTo(X+10,Y-14); c.stroke(); if(s.f>0) c.strokeStyle="#e2504a",c.lineWidth=3.5,c.beginPath(),c.moveTo(X-4,Y-18),c.lineTo(X-10,Y-32),c.stroke();
  for(i=0;i<4;i++){ x=((s.T*5+i*w*.3)%(w+160))-80; c.globalAlpha=.3; ci(c,x,60+i*26,12,"#fff"); ci(c,x+15,56+i*26,16,"#fff"); ci(c,x+33,61+i*26,11,"#fff"); } c.globalAlpha=1; var x;
 }},
/* IT-Jeopardy: Fernsehstudio */
jp:{nm:"Live im Studio",ac:null,how:"Die Show beginnt gleich. Wählt Teams und Kategorien.",tx:function(s){ return s.h.length+" von "+s.n+" Feldern gespielt"; },end:function(){ return "Das Publikum steht auf!"; },
 draw:function(c,w,s){
  sky(c,w,["#070d3a","#1b2f9c","#0a1250"]); var i,k,cx=w/2; for(i=0;i<9;i++){ var a=(i-4)*.2+Math.sin(s.T*.35+i)*.05; var g=c.createLinearGradient(0,0,0,170); g.addColorStop(0,"rgba(150,190,255,.26)"); g.addColorStop(1,"rgba(150,190,255,0)"); var X=cx+(i-4)*w*.115; po(c,[X-3,8,X+3,8,X+a*150+26,170,X+a*150-26,170],g); ci(c,X,8,5,"#fff3c8"); }
  c.fillStyle="#050a2c"; c.fillRect(0,0,w,6);
  var bw=Math.min(330,w*.42),tw=bw/6,used=s.n?s.h.length/s.n:0; rr(c,cx-bw/2-8,26,bw+16,92,8,"#050a2c","#FFD45C",2.5); for(i=0;i<4;i++) for(k=0;k<6;k++){ var id=(k*7+i*11)%24, off=id<used*24; rr(c,cx-bw/2+k*tw+2,31+i*21,tw-4,18,2,off?"#0d1750":"#2a56e8"); if(!off&&i>0) tx(c,String(i*200),cx-bw/2+(k+.5)*tw,41+i*21,Math.min(11,tw*.28),"#FFD45C"); }
  po(c,[0,150,w,150,w,205,0,205],"#0c1450"); c.strokeStyle="rgba(130,170,255,.35)"; c.lineWidth=2; c.beginPath(); c.moveTo(0,150); c.lineTo(w,150); c.stroke();
  [-1,0,1].forEach(function(o){ var X=cx+o*Math.min(104,w*.15),j=o===0?0:0; po(c,[X-27,122,X+27,122,X+21,160,X-21,160],["#c2456c","#1f9d8c","#e08a2c"][o+1]); rr(c,X-31,117,62,7,3,"#fff3d6"); rr(c,X-15,130,30,16,3,"#0a1250"); tx(c,"?",X,139,12,"#FFD45C"); });
  /* Publikum von hinten */
  var E=Math.max(s.up,s.f),r=rs(3); for(k=0;k<2;k++){ var sp=k?34:28; for(i=-1;i<w/sp+1;i++){ var z=r(),X2=i*sp+(k?15:0)+z*7,b=E>.05&&z<E*1.3?Math.abs(Math.sin(s.T*(5+z*3)+i))*7*E:0,Y2=(k?196:182)-b,R=k?11:9,col=k?"#050822":"#0a1038"; if(E>.35&&z<E*.7){ c.strokeStyle=col; c.lineWidth=R*.55; c.lineCap="round"; c.beginPath(); c.moveTo(X2-R,Y2+8); c.lineTo(X2-R*1.3,Y2-R*1.9); c.moveTo(X2+R,Y2+8); c.lineTo(X2+R*1.3,Y2-R*1.9); c.stroke(); } ci(c,X2,Y2,R,col); c.beginPath(); c.ellipse(X2,Y2+R*2,R*1.75,R*1.3,0,0,TAU); c.fillStyle=col; c.fill(); } }
 }}
};

/* ---------- Kulisse einhängen und bewegen ---------- */
var ROOT={vq:"xVQuiz",sq:"xSQuiz",pq:"xPQuiz",lq:"xLQuiz",hq:"xHQuiz",rq:"xRQuiz",tn:"xTense"};
var FY={vq:.8,sq:.35,pq:.45,lq:.95,hq:.35,rq:.4,tn:.45,gx:.55,tb:.3,jp:.3};
var CSS=""
+".gsc{position:relative;z-index:1;width:100%;height:190px;margin:0;border-radius:16px 16px 0 0;overflow:hidden;background:#0a0f14;flex:none;isolation:isolate}"
+".gsc canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"
+".gsc p{position:absolute;margin:0;left:12px;top:10px;max-width:calc(100% - 24px);padding:5px 12px;border-radius:999px;background:rgba(5,9,14,.82);color:#E8F0F5;font:500 14px/1.35 var(--body)}.gsc p b{font:600 14.5px var(--display);color:var(--accent);margin-right:8px}"
+".gsc[data-g=sq] p{top:auto;bottom:8px}.gsc[data-g=jp]{height:216px;border-radius:14px;margin-bottom:-30px}.gsc[data-g=jp]+.gz-hero{padding-top:42px}.gsc[data-g=jp] p b{color:#FFD45C}"
+".gsc[data-g=gx]{border-radius:12px;margin:0 0 14px}"
+".gsc[data-g=tb]{border-radius:14px;margin:0 0 14px}"
+".gsc.gsc-gone{display:none}"
+"@media (max-width:720px){.gsc,.gsc[data-g=jp]{height:172px;display:flex;flex-direction:column}.gsc canvas{position:static;flex:1 1 0;min-height:0;height:auto}.gsc p,.gsc[data-g=sq] p{position:static;flex:none;max-width:none;border-radius:0;font-size:13px;padding:6px 12px;background:#0a1118}.gsc p b{font-size:13.5px}.gsc-low .gsc p{display:none}}"
+"@media print{.gsc{display:none}}";
["vq","sq","pq","lq","hq","rq","tn"].forEach(function(p){ var a="#"+ROOT[p]+" ."+p+"-arena",g=G[p];
 CSS+=a+"{--accent:"+g.ac+";--accent-ink:"+g.ink+"}"
 +a+" ."+p+"-stage."+p+"-stage{border-radius:0 0 16px 16px;border-top:0;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 13%,#0d141c),#0f1721 55%)}"
 +a+"."+p+"-full."+p+"-full{background:radial-gradient(1100px 620px at 50% 0%,color-mix(in srgb,var(--accent) 20%,#0a0f14),#0a0f14 72%)}"
 +a+"."+p+"-full .gsc{width:100%;max-width:1120px;margin:auto auto 0;height:clamp(96px,21vh,230px)}"
 +a+"."+p+"-full .gsc+."+p+"-stage."+p+"-stage{margin-top:0;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 11%,#0d141c),#0f1721 55%)}"
 +a+"."+p+"-full."+p+"-tight .gsc,"+a+"."+p+"-full.gsc-low .gsc{height:64px}"+a+"."+p+"-full.gsc-low ."+p+"-stats,"+a+"."+p+"-full.gsc-low ."+p+"-keys{display:none}"+a+"."+p+"-full ."+p+"-stage,"+a+"."+p+"-full ."+p+"-fsbar{flex-shrink:0}"
 +"@media (max-height:640px){"+a+"."+p+"-full .gsc{height:74px}}"
 +btn(a+" ."+p+"-opt","kbd")+key(a+" ."+p+"-btn."+p+"-go"); });
CSS+="#gx{--accent:"+G.gx.ac+";--accent-ink:"+G.gx.ink+"}#gx.gx-full{background:radial-gradient(1100px 620px at 50% 0%,color-mix(in srgb,var(--accent) 17%,#0a0f14),#0a0f14 72%)}#gx.gx-full .gsc{height:clamp(84px,19vh,210px);margin:8px auto 14px}#gx.gx-full.gsc-low .gsc{height:64px}"+btn("#gx .gx-o",".gx-k")+key("#gx .btn.key")
+"#tbApp:has(>.gsc){--accent:"+G.tb.ac+";--accent-ink:"+G.tb.ink+"}#tbApp.tb-full{background:radial-gradient(1100px 620px at 50% 0%,color-mix(in srgb,var(--accent) 17%,#0a0f14),#0a0f14 72%)}#tbApp.tb-full .gsc{height:clamp(84px,18vh,200px)}#tbApp.tb-full.tb-tight .gsc,#tbApp.tb-full.gsc-low .gsc{height:64px;margin-bottom:8px}#tbApp.tb-full.gsc-low .tb-stats{display:none}#tbApp.tb-full.gsc-low .vt-card{padding:16px 24px}"+btn("#tbApp:has(>.gsc) .vt-opt","b")+key("#tbApp:has(>.gsc) .vt-act .gw");
CSS+="@media (prefers-reduced-motion:reduce){.gsc~* button{transition:none!important}}";
/* Antworttasten und Startknopf wie am Spielautomaten */
function btn(q,k){ return q+"{border-radius:14px;border-bottom-width:5px;transition:transform .12s,border-color .12s,background .12s}"+q+":not([class*=ok]):not([class*=bad]):not(.right):not(.wrong) "+k+"{background:color-mix(in srgb,var(--accent) 22%,#0d141c);border-color:transparent}@media (hover:hover){"+q+":not([disabled]):not([aria-disabled=true]):hover{transform:translateY(-2px);border-color:var(--accent)}}"+q+":not([disabled]):not([aria-disabled=true]):active{transform:translateY(3px);border-bottom-width:2px;margin-bottom:3px}"; }
function key(q){ return q+"{border-radius:14px;box-shadow:0 5px 0 color-mix(in srgb,var(--accent) 52%,#000);transition:transform .1s,box-shadow .1s}"+q+":active{transform:translateY(4px);box-shadow:0 1px 0 color-mix(in srgb,var(--accent) 52%,#000)}"; }

var io=null;
function mount(id,before){
  var b=B[id]; if(!G[id]||!before||!before.parentNode) return null;
  if(!b){
    if(!document.getElementById("gscCss")){ var st=document.createElement("style"); st.id="gscCss"; st.textContent=CSS; document.head.appendChild(st); }
    var d=document.createElement("div"); d.className="gsc"; d.setAttribute("data-g",id); d.innerHTML='<canvas aria-hidden="true"></canvas><p></p>';
    b=B[id]={id:id,el:d,cv:d.firstChild,tx:d.lastChild,vis:true,raf:0,last:0,s:demo(id)}; b.cx=b.cv.getContext("2d");
    if(window.IntersectionObserver){ if(!io) io=new IntersectionObserver(function(es){ es.forEach(function(e){ var q=B[e.target.getAttribute("data-g")]; q.vis=e.isIntersecting; if(q.vis) wake(q); }); }); io.observe(d); }
    if(window.ResizeObserver) new ResizeObserver(function(){ paint(b); }).observe(d);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ paint(b); });
  }
  if(b.el.nextSibling!==before) before.parentNode.insertBefore(b.el,before);
  return b;
}
function fresh(n){ return {n:n,h:[],p:0,q:0,T:0,up:0,dn:0,f:0,ft:0,over:false,demo:false}; }
function demo(id){ var s=fresh(10); s.h=id==="jp"?[]:[1,1,1,0,1,1]; s.p=okN(s); s.q=s.h.length; s.demo=true; s.T=2; if(id==="jp") s.n=0; return s; }
function text(b){ var g=G[b.id],s=b.s,n=g.nm,t=s.demo?g.how:s.over?g.end(s):g.tx(s); b.tx.innerHTML="<b></b>"; b.tx.firstChild.textContent=n; b.tx.appendChild(document.createTextNode(t)); }
function paint(b){
  var w=b.cv.clientWidth,h=b.cv.clientHeight; if(!w||!h) return; var d=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);
  if(b.cv.width!==W||b.cv.height!==H){ b.cv.width=W; b.cv.height=H; }
  var k=H/200,c=b.cx; k=Math.max(k,Math.min(.46*d,k*1.5)); c.setTransform(k,0,0,k,0,(H-200*k)*FY[b.id]); c.globalAlpha=1; c.lineCap="butt"; try{ G[b.id].draw(c,W/k,b.s); }catch(e){ if(window.console) console.error("Kulisse "+b.id,e); }
}
function settle(s){ s.p=okN(s); s.q=s.h.length; s.up=s.dn=0; s.f=s.over?1:0; s.ft=3; }
function wake(b){ if(reduced()){ settle(b.s); paint(b); return; } if(!b.raf&&b.vis) b.raf=requestAnimationFrame(function(t){ step(b,t); }); }
function step(b,t){
  b.raf=0; if(!b.vis||!b.el.isConnected||!b.el.getClientRects().length){ b.last=0; return; }
  b.raf=requestAnimationFrame(function(u){ step(b,u); }); if(b.last&&t-b.last<30) return;
  var dt=b.last?Math.min(.1,(t-b.last)/1000):.03,s=b.s; b.last=t; s.T+=dt;
  function to(v,g,r){ var d=g-v; return Math.abs(d)<.004?g:v+cl(d,-r*dt,r*dt); }
  s.p=to(s.p,okN(s),1.5); s.q=to(s.q,s.h.length,1.5); s.up=Math.max(0,s.up-dt/1.4); s.dn=Math.max(0,s.dn-dt/1.4); if(s.over){ s.f=Math.min(1,s.f+dt/1.6); s.ft+=dt; } paint(b);
}
/* Vollbild auf kleinen Bildschirmen: Passt nach der Antwort nicht alles aufs Bild, wird die Kulisse für die Runde schmal;
   reicht das nicht, macht sie bis zur nächsten Frage ganz Platz. Die Erklärung hat immer Vorrang. */
function hostOf(b){ return b.el.parentNode; }
function fit(b){
  var h=hostOf(b); if(!h||!/-full(\s|$)/.test(h.className)||b.s.over) return; function o(){ return h.scrollHeight-h.clientHeight; }
  if(o()>1) h.classList.add("gsc-low"); if(o()>1&&o()<=74) b.el.classList.add("gsc-gone"); paint(b);
}
function on(id,ev,d){
  if(ev==="idle"){ var m=mount(id,d); if(!m) return; m.s=demo(id); text(m); wake(m); paint(m); return; }
  var b=B[id]; if(!b) return; var s=b.s;
  b.el.classList.remove("gsc-gone"); if(ev!=="ans"&&ev!=="ask"&&hostOf(b)) hostOf(b).classList.remove("gsc-low");
  if(ev==="ans"){ clearTimeout(b.f1); clearTimeout(b.f2); b.f1=setTimeout(function(){ fit(b); },60); b.f2=setTimeout(function(){ fit(b); },600); }
  if(ev==="ask") return;
  if(ev==="start") b.s=fresh(d);
  else if(ev==="ans"&&!s.demo&&s.h.length<s.n){ s.h.push(d===true?1:d===false?0:-1); s[d?"up":"dn"]=1; }
  else if(ev==="fin"&&!s.demo){ s.over=true; clearTimeout(b.f1); clearTimeout(b.f2); }
  text(b); wake(b);
}
/* Stand auf einmal setzen (Test-Generator, Jeopardy): Seite wird dort bei jedem Schritt neu aufgebaut */
function sync(id,o){
  var b=mount(id,o.before); if(!b) return; var s=b.s;
  if(o.demo){ b.s=demo(id); }
  else { if(s.demo||s.key!==o.key||o.h.length<s.h.length){ s=b.s=fresh(o.n); s.key=o.key; hostOf(b).classList.remove("gsc-low"); s.h=o.h.slice(); s.p=okN(s); s.q=s.h.length; }
    else if(o.h.length>s.h.length){ var l=o.h[o.h.length-1]; s.h=o.h.slice(); s[l===0?"dn":"up"]=1; }
    s.n=o.n; s.over=!!o.over; }
  b.el.classList.remove("gsc-gone"); clearTimeout(b.f1); clearTimeout(b.f2); b.f1=setTimeout(function(){ fit(b); },80); b.f2=setTimeout(function(){ fit(b); },600);
  if(o.cheer) b.s.up=1; text(b); wake(b); paint(b);
}
window.GWScene={on:function(a,e,d){ try{ on(a,e,d); }catch(x){ if(window.console) console.error(x); } },sync:function(a,o){ try{ sync(a,o); }catch(x){ if(window.console) console.error(x); } },ids:Object.keys(G),_b:B};
})();
