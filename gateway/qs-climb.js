/* Gipfelsturm: Spielwelt (Plattform-Klettern) für die Quizshow #qs-gipfel. Die Show selbst (Fragen, Live-Spiel, Rangliste) steht in qs-tycoon.js.
   window.GWClimb = {BOARDS, ROUTES, thumb(id), create(canvas, {board, route, cp, name})}
   Eine Welt = ein Eintrag in BOARDS: Himmel (unten/oben), Gestirn, Landschaftsschichten, Plattform-Aussehen, Teilchen und die Regeln für den Streckenbau (gen).
   Die Strecke entsteht aus Welt + Route mit einem festen Zufallsgenerator: Alle Geräte eines Live-Spiels bauen dieselbe Strecke.
   Maße in Welt-Einheiten: Breite 900, 30 Einheiten = 1 Meter. Bewegen kostet Energie (0,5 je Einheit, 20 je Sprung), Sprungfedern sind gratis.
   Neue Welt: einen Eintrag in BOARDS ergänzen (id nie ändern, sonst passen Routen und Rekorde nicht mehr). */
(function(){
"use strict";
var WW=900,GR=1800,JV=640,RUN=270,BW=34,BH=40,UM=30,JC=20,WC=.5,ROUTES=5;   /* JC = Energie je Sprung, WC = Energie je gelaufener Einheit */
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rgb(h){var n=parseInt(h.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
function mixc(a,b,t){a=rgb(a);b=rgb(b);return "rgb("+Math.round(a[0]+(b[0]-a[0])*t)+","+Math.round(a[1]+(b[1]-a[1])*t)+","+Math.round(a[2]+(b[2]-a[2])*t)+")";}
function rgba(h,a){var c=rgb(h);return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")";}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

/* sky: [oben, Mitte, Horizont] am Boden und in der Höhe · orb: Sonne/Mond · L: Schichten von hinten nach vorn (st = Stil, c = [oben, unten], h = Höhe, f = Rauheit)
   plat: b = Körper [oben, unten], cap = Oberkante, pat = Muster, glow = Leuchtkante · gen: pat = Streckenform, dy = Höhenabstand, dx = Seitenabstand, w = Breite, mov/spr/ice = Anteil */
var BOARDS=[
 {id:"alpen",n:"Alpengipfel",d:"Schneegipfel im Morgenlicht",sky:[["#27407A","#E88D67","#FFD9A0"],["#060B1E","#16264F","#4A6FA5"]],orb:{x:.74,y:.6,r:.07,c:"#FFF1C9",g:"#FFB36B"},stars:.25,
  L:[{st:"peaks",c:["#A9B8DA","#7183B5"],h:.62,f:1.1,snow:.55},{st:"peaks",c:["#6C7BA8","#43507C"],h:.46,f:1.5,snow:.7},{st:"pines",c:["#24344F","#131E33"],h:.24,f:2}],
  plat:{b:["#7D8798","#3D4657"],cap:"#F6FAFF",pat:"cracks"},part:"snow",fog:"#FFE3C4",ground:["#E9F1FB","#8FA1BF"],gen:{pat:"wander",dy:[72,96],dx:170,w:[110,190],mov:.07,spr:.06,ice:.14}},
 {id:"server",n:"Serverschacht",d:"Rechenzentrum im Neonlicht",sky:[["#04101C","#072A3A","#0B4D5C"],["#02060C","#051522","#082B3A"]],stars:0,
  L:[{st:"racks",c:["#0A2230","#06141D"],h:.9,f:1,led:["#00E5FF","#3DDC97"]},{st:"racks",c:["#0E3142","#081C28"],h:.62,f:1.4,led:["#00B2CA","#F5B84B"]},{st:"racks",c:["#12495C","#0A2836"],h:.34,f:2,led:["#5FD4E4","#FF5C7A"]}],
  plat:{b:["#2A3B47","#121C24"],cap:"#00B2CA",pat:"grid",glow:"#00E5FF"},part:"bits",fog:"#00B2CA",ground:["#17303C","#0A161D"],gen:{pat:"zigzag",dy:[70,90],dx:190,w:[100,170],mov:.16,spr:.05,ice:0}},
 {id:"skyline",n:"Wolkenkratzer",d:"Über den Dächern der Nacht",sky:[["#0B1030","#3A2463","#E0607E"],["#03040F","#0A0E2A","#1B1F4B"]],orb:{x:.2,y:.3,r:.05,c:"#F4F1FF",g:"#9FA8FF"},stars:.8,
  L:[{st:"city",c:["#2A2A5A","#1B1B40"],h:.58,f:1,win:"#FFD27A"},{st:"city",c:["#191A3C","#0F1029"],h:.42,f:1.5,win:"#8FE3FF"},{st:"city",c:["#0C0D22","#060714"],h:.26,f:2.2,win:"#FFB36B"}],
  plat:{b:["#4B4F78","#23264A"],cap:"#C9CEF5",pat:"grid",glow:"#8FA8FF"},part:"dust",fog:"#E0607E",ground:["#2B2E55","#101229"],gen:{pat:"towers",dy:[74,94],dx:170,w:[110,180],mov:.1,spr:.08,ice:0}},
 {id:"dschungel",n:"Dschungeltempel",d:"Lianen, Nebel und alte Steine",sky:[["#0E5E5A","#5FBF8F","#E9F5B8"],["#06302F","#1A7566","#8ED6A8"]],orb:{x:.3,y:.42,r:.06,c:"#FFFBD6",g:"#E6F58A"},stars:0,
  L:[{st:"hills",c:["#5BA783","#3A7F65"],h:.6,f:.8},{st:"canopy",c:["#2E7355","#1C4E3B"],h:.46,f:1.2,temple:1},{st:"canopy",c:["#143B2C","#0A2219"],h:.28,f:1.8,vines:1}],
  plat:{b:["#8C8A6B","#4C4B38"],cap:"#6FCB5A",pat:"bricks"},part:"firefly",fog:"#DFF5C8",ground:["#4F8A3C","#253F1D"],gen:{pat:"spiral",dy:[70,92],dx:150,w:[100,170],mov:.06,spr:.1,ice:0}},
 {id:"canyon",n:"Wüstencanyon",d:"Tafelberge im Abendrot",sky:[["#5B2A6E","#F0703F","#FFD083"],["#1A0E33","#6E2F5C","#E3764A"]],orb:{x:.6,y:.7,r:.09,c:"#FFE3A1",g:"#FF8A3D"},stars:.3,
  L:[{st:"mesa",c:["#C96F4A","#9A4A37"],h:.56,f:.8},{st:"mesa",c:["#8E3F33","#632A2A"],h:.4,f:1.2},{st:"dunes",c:["#4A1F24","#2A1217"],h:.2,f:1}],
  plat:{b:["#C98654","#7A452C"],cap:"#F3C98A",pat:"strata"},part:"dust",fog:"#FFB36B",ground:["#D99A5B","#7A4A2B"],gen:{pat:"stairs",dy:[72,96],dx:160,w:[120,200],mov:.08,spr:.07,ice:0}},
 {id:"polar",n:"Polarlicht",d:"Eisberge unter tanzendem Himmel",sky:[["#041226","#0B3B4F","#1F8A83"],["#01050F","#04122A","#0A2C4A"]],orb:{x:.8,y:.25,r:.04,c:"#F2FBFF",g:"#A7E8FF"},stars:1,aurora:1,
  L:[{st:"peaks",c:["#BFE6F2","#7FB6D1"],h:.5,f:1.8,snow:1},{st:"peaks",c:["#8CC3DE","#4F87AE"],h:.36,f:2.2,snow:1},{st:"hills",c:["#DDF3FA","#9CC7DE"],h:.16,f:.7}],
  plat:{b:["#BEE9F7","#6FA9C9"],cap:"#FFFFFF",pat:"facets",glow:"#B8F4FF",a:.92},part:"snow",fog:"#7FE3D4",ground:["#EAF8FD","#94C2DA"],gen:{pat:"wander",dy:[72,94],dx:160,w:[110,180],mov:.05,spr:.05,ice:.45}},
 {id:"vulkan",n:"Vulkanschlot",d:"Glühende Lava, schwarzer Fels",sky:[["#1A0508","#6B1414","#FF7A2F"],["#070203","#200608","#5A1410"]],stars:.15,
  L:[{st:"lava",c:["#3A1414","#1F0A0C"],h:.64,f:1.3,cone:1},{st:"lava",c:["#240C0E","#130607"],h:.42,f:1.7},{st:"peaks",c:["#0E0506","#050203"],h:.22,f:2.4}],
  plat:{b:["#3B3033","#171215"],cap:"#FF7A2F",pat:"cracks",glow:"#FF5A1F"},part:"ember",fog:"#FF5A1F",ground:["#3A2226","#120A0C"],gen:{pat:"zigzag",dy:[74,98],dx:180,w:[95,160],mov:.18,spr:.09,ice:0}},
 {id:"tiefsee",n:"Tiefseekabel",d:"Am Seekabel entlang nach oben",sky:[["#021B33","#04405E","#0B6E86"],["#01101F","#033150","#1BA1B8"]],stars:0,rays:1,
  L:[{st:"reef",c:["#0A4C63","#07354A"],h:.5,f:1},{st:"reef",c:["#073345","#04202E"],h:.36,f:1.5,kelp:1},{st:"reef",c:["#031C28","#020F17"],h:.2,f:2,kelp:1}],
  plat:{b:["#2F7F8C","#154650"],cap:"#F58FA8",pat:"coral"},part:"bubble",fog:"#3FD0E0",ground:["#C8B98A","#6E6442"],gen:{pat:"spiral",dy:[72,94],dx:150,w:[110,185],mov:.14,spr:.08,ice:0},float:1},
 {id:"orbit",n:"Raumstation",d:"Solarmodule hoch über der Erde",sky:[["#050818","#0A1638","#1C3F7A"],["#000003","#02030D","#050A1F"]],orb:{x:.82,y:.2,r:.03,c:"#FFFFFF",g:"#CFE4FF"},stars:1,
  L:[{st:"planet",c:["#2E7FD1","#0D3A78"],h:.5,f:1,land:"#3FA36C"},{st:"truss",c:["#3A4660","#1C2436"],h:.3,f:1}],
  plat:{b:["#C7CFDD","#6E7A90"],cap:"#2D5BD1",pat:"solar",glow:"#7FB0FF"},part:"star",fog:"#4F8DFF",ground:["#AEB8C9","#4E586B"],gen:{pat:"towers",dy:[76,100],dx:175,w:[110,180],mov:.2,spr:.1,ice:0}},
 {id:"herbst",n:"Herbstwald",d:"Buntes Laub im Morgennebel",sky:[["#6F8FB0","#F2C48D","#FFE9C7"],["#2E4A73","#7FA2C7","#D9E7F2"]],orb:{x:.68,y:.5,r:.06,c:"#FFF6DA",g:"#FFD08A"},stars:0,
  L:[{st:"hills",c:["#B9A58F","#8F7B6B"],h:.52,f:.8},{st:"trees",c:["#C4622D","#7A3519"],h:.44,f:1,col:["#E08A2E","#C4452A","#E8B93B","#9C3B22"]},{st:"trees",c:["#5A2A16","#2E150C"],h:.28,f:1.5,col:["#B5521F","#8C2E1B","#C98A24"]}],
  plat:{b:["#8A5A36","#4A2E1B"],cap:"#D9862B",pat:"planks"},part:"leaf",fog:"#FFE9C7",ground:["#9C6A2E","#4A3016"],gen:{pat:"stairs",dy:[70,90],dx:150,w:[120,200],mov:.05,spr:.12,ice:0}},
 {id:"kueste",n:"Küstenklippen",d:"Leuchtturm, Brandung, Möwenhöhe",sky:[["#2F7FC4","#8FCBEA","#E8F6FB"],["#0E3F86","#3C8CD3","#A9D8F2"]],orb:{x:.25,y:.3,r:.06,c:"#FFFDF0",g:"#FFF3B8"},stars:0,clouds:1,
  L:[{st:"sea",c:["#2B88B8","#125C8A"],h:.3,f:1},{st:"mesa",c:["#8A9A86","#56664F"],h:.46,f:1.1,light:1},{st:"hills",c:["#3F6B3A","#234223"],h:.2,f:1.2}],
  plat:{b:["#A7A69A","#5F5E55"],cap:"#7CC36A",pat:"bricks"},part:"dust",fog:"#FFFFFF",ground:["#6FAE5A","#2F5A2A"],gen:{pat:"wander",dy:[72,96],dx:180,w:[100,175],mov:.12,spr:.1,ice:0}},
 {id:"platine",n:"Platinenstadt",d:"Leiterbahnen bis zum Prozessor",sky:[["#03221C","#075E48","#19A67C"],["#01120F","#043528","#0C7558"]],stars:0,
  L:[{st:"pcb",c:["#0B5A45","#073B2E"],h:.7,f:1,tr:"#3DDC97"},{st:"chips",c:["#0A3D30","#052219"],h:.4,f:1.4,tr:"#F5B84B"},{st:"chips",c:["#04241B","#02120D"],h:.24,f:2,tr:"#00E5FF"}],
  plat:{b:["#1E2A2A","#0B1212"],cap:"#F5B84B",pat:"pins",glow:"#F5B84B"},part:"bits",fog:"#3DDC97",ground:["#0E6B52","#053426"],gen:{pat:"zigzag",dy:[70,92],dx:185,w:[105,175],mov:.12,spr:.12,ice:0}}
];
function boardOf(id){for(var i=0;i<BOARDS.length;i++)if(BOARDS[i].id===id)return BOARDS[i];return BOARDS[0];}

/* ---------- Strecke ---------- */
function build(b,route){
  var r=rng(hash(b.id+"|"+route)),g=b.gen,P=[{x:-600,y:0,w:WW+1200,t:0,g:1}],cx=WW/2,y=0,N=108,spr=false,ph=r()*6,dir=r()<.5?-1:1,i;
  for(i=1;i<=N;i++){
    var last=i===N,cp=!last&&i%10===0,w=last?420:cp?250:g.w[0]+r()*(g.w[1]-g.w[0]),nx;
    y+=spr?196+r()*30:g.dy[0]+r()*(g.dy[1]-g.dy[0]);
    if(g.pat==="zigzag")nx=WW/2+(i%2?1:-1)*(50+r()*g.dx*.5)+Math.sin(i*.13+ph)*150;
    else if(g.pat==="spiral")nx=WW/2+Math.sin(i*.42+ph)*300;
    else if(g.pat==="towers")nx=WW/2+clamp(2.2*Math.sin(i*.24+ph),-1,1)*230+(r()-.5)*70;
    else if(g.pat==="stairs"){nx=cx+dir*g.dx*(.55+r()*.4);if(nx<140||nx>WW-140){dir=-dir;nx=cx+dir*g.dx*.7;}}
    else nx=cx+(r()*2-1)*g.dx;
    if(last)nx=WW/2;
    var lim=spr?110:185;nx=clamp(clamp(nx,cx-lim,cx+lim),w/2+16,WW-w/2-16);
    var t=last?5:cp?4:0,q=r();
    if(!t&&!spr&&i>3){if(q<g.mov)t=1;else if(q<g.mov+g.spr&&i<N-1)t=2;else if(q<g.mov+g.spr+g.ice)t=3;}
    var p={x:nx-w/2,y:y,w:w,t:t,i:i};
    if(t===1){p.ax=35+r()*45;p.sp=.7+r()*.8;p.ph=r()*6;p.x0=p.x;p.dx=0;}
    if(t===2){p.w=Math.max(96,Math.min(p.w,130));p.x=nx-p.w/2;p.k=0;}
    P.push(p);spr=t===2;cx=nx;
    if(!last&&!cp&&r()<.32){var sw=80+r()*80,sx=nx+(r()<.5?-1:1)*(250+r()*130);if(sx>sw/2+10&&sx<WW-sw/2-10)P.push({x:sx-sw/2,y:y+(r()*40-20),w:sw,t:0,s:1,i:i});}
  }
  return {P:P,top:y};
}

/* ---------- Landschaft ---------- */
function noise(r,n,oct,rough){
  var out=new Float32Array(n+1),o,i,amp=1,tot=0,cells=3;
  for(o=0;o<oct;o++){var k=cells+1,v=[],j;for(j=0;j<=k;j++)v.push(r());
    for(i=0;i<=n;i++){var x=i/n*cells,a=Math.floor(x),f=x-a,s=(1-Math.cos(f*Math.PI))/2;out[i]+=(v[a]*(1-s)+v[a+1]*s)*amp;}
    tot+=amp;amp*=rough;cells*=2;}
  for(i=0;i<=n;i++)out[i]/=tot;return out;
}
function lin(c,x0,y0,x1,y1,stops){var g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
function rad(c,x,y,r,stops){var g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(function(s){g.addColorStop(s[0],s[1]);});return g;}
/* eine Schicht in ein eigenes Bild malen: w × h, Boden unten */
function paintLayer(b,l,li,w,h){
  var cv=document.createElement("canvas");cv.width=w;cv.height=h;var c=cv.getContext("2d"),r=rng(hash(b.id+"L"+li)),n=Math.max(40,Math.round(w/5)),st=l.st,i,x,y;
  var top=h*(1-l.h),span=h*l.h*.62,hs,pt=function(i){return top+(1-hs[i])*span;};
  if(st==="peaks"||st==="lava"){var a=noise(r,n,5,.55);hs=new Float32Array(n+1);for(i=0;i<=n;i++)hs[i]=Math.pow(1-Math.abs(a[i]*2-1),1.25)*.85;}
  else if(st==="mesa"){var m=noise(r,n,3,.4),d=noise(r,n,5,.6);hs=new Float32Array(n+1);for(i=0;i<=n;i++)hs[i]=Math.round(m[i]*4)/4*.8+d[i]*.08;}
  else if(st==="dunes"||st==="sea"||st==="planet"||st==="pcb"||st==="truss")hs=noise(r,n,st==="dunes"?2:1,.3);
  else hs=noise(r,n,4,.5);
  if(st==="sea"||st==="pcb"||st==="truss"){for(i=0;i<=n;i++)hs[i]=.5;}
  var path=function(){c.beginPath();c.moveTo(0,h);for(i=0;i<=n;i++)c.lineTo(i/n*w,pt(i));c.lineTo(w,h);c.closePath();};
  var fill=lin(c,0,top,0,h,[[0,l.c[0]],[1,l.c[1]]]);
  if(st==="city"||st==="racks"||st==="chips"){
    x=-10;c.fillStyle=fill;
    while(x<w){var bw=(st==="racks"?26:st==="chips"?40:22)+r()*(st==="racks"?10:st==="chips"?70:46),bh=span*(.35+r()*.65)+(st==="racks"?span*.4:0),by=h-(h*l.h*.38)-bh;
      c.fillStyle=fill;c.fillRect(x,by,bw,h-by);
      c.fillStyle="rgba(255,255,255,.05)";c.fillRect(x,by,2,h-by);c.fillStyle="rgba(0,0,0,.22)";c.fillRect(x+bw-3,by,3,h-by);
      if(st==="city"){var wx,wy;for(wy=by+8;wy<h-6;wy+=9)for(wx=x+5;wx<x+bw-6;wx+=7)if(r()<.38){c.fillStyle=rgba(l.win,.35+r()*.6);c.fillRect(wx,wy,3.2,4.5);}
        if(r()<.3){c.fillStyle=l.c[0];c.fillRect(x+bw/2-1,by-18,2,18);c.fillStyle="#FF4D5E";c.beginPath();c.arc(x+bw/2,by-19,2.2,0,7);c.fill();}}
      else if(st==="racks"){var ry;for(ry=by+7;ry<h-4;ry+=7){c.fillStyle="rgba(0,0,0,.28)";c.fillRect(x+3,ry,bw-7,4);if(r()<.8){c.fillStyle=rgba(l.led[r()<.75?0:1],.5+r()*.5);c.fillRect(x+5+Math.floor(r()*3)*4,ry+1,2.4,2);}if(r()<.4){c.fillStyle=rgba(l.led[1],.7);c.fillRect(x+bw-9,ry+1,2.4,2);}}}
      else{c.fillStyle="rgba(0,0,0,.35)";c.fillRect(x+5,by+5,bw-10,Math.min(bh-8,bw*.6));c.fillStyle=rgba(l.tr,.75);var px;for(px=x+3;px<x+bw-3;px+=6){c.fillRect(px,by-4,2.4,4);}
        c.strokeStyle=rgba(l.tr,.5);c.lineWidth=1.4;c.beginPath();c.moveTo(x+bw/2,by-4);c.lineTo(x+bw/2,by-14-r()*26);c.lineTo(x+bw/2+(r()-.5)*60,by-30-r()*30);c.stroke();}
      x+=bw+(st==="racks"?3:st==="chips"?10+r()*30:1+r()*6);}
    return cv;
  }
  if(st==="planet"){
    var R=w*1.5,cx=w*.42,cy=top+span*.3+R;
    c.fillStyle=rad(c,cx,cy,R+60,[[(R-4)/(R+60),"rgba(120,190,255,.55)"],[1,"rgba(120,190,255,0)"]]);c.fillRect(0,0,w,h);
    c.save();c.beginPath();c.arc(cx,cy,R,0,7);c.clip();c.fillStyle=rad(c,cx-w*.2,cy-R*.95,R*1.2,[[0,l.c[0]],[1,l.c[1]]]);c.fillRect(0,0,w,h);
    for(i=0;i<46;i++){c.fillStyle=rgba(l.land,.35+r()*.4);c.beginPath();c.ellipse(r()*w,top+span*.3+r()*h*.7,20+r()*90,6+r()*22,r()*.6-.3,0,7);c.fill();}
    for(i=0;i<70;i++){c.fillStyle="rgba(255,255,255,"+(.1+r()*.3)+")";c.beginPath();c.ellipse(r()*w,top+span*.3+r()*h*.7,30+r()*110,3+r()*9,r()*.4-.2,0,7);c.fill();}
    c.fillStyle=lin(c,0,0,w,0,[[0,"rgba(0,0,20,0)"],[1,"rgba(0,0,20,.55)"]]);c.fillRect(0,0,w,h);c.restore();return cv;
  }
  if(st==="truss"){c.strokeStyle=l.c[0];c.lineWidth=3;y=h-h*l.h*.5;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.moveTo(0,y+30);c.lineTo(w,y+30);for(x=0;x<w;x+=30){c.moveTo(x,y);c.lineTo(x+15,y+30);c.lineTo(x+30,y);}c.stroke();
    for(x=40;x<w;x+=220+r()*120){c.fillStyle=l.c[1];c.fillRect(x,y-70,10,70);c.fillStyle=lin(c,0,y-110,0,y-60,[[0,"#3566C9"],[1,"#12306F"]]);c.fillRect(x-45,y-110,100,44);c.strokeStyle="rgba(255,255,255,.25)";c.lineWidth=1;for(i=1;i<5;i++){c.beginPath();c.moveTo(x-45+i*20,y-110);c.lineTo(x-45+i*20,y-66);c.stroke();}c.strokeStyle=l.c[0];c.lineWidth=3;}
    return cv;}
  path();c.fillStyle=fill;c.fill();
  c.save();path();c.clip();
  /* Seitenlicht und Dunst nur innerhalb der Silhouette */
  c.fillStyle=lin(c,0,0,w,0,[[0,"rgba(255,255,255,.10)"],[.5,"rgba(255,255,255,0)"],[1,"rgba(0,0,0,.16)"]]);c.fillRect(0,0,w,h);
  if(st==="peaks"||st==="lava"){
    /* Grate: dunkle Schattenflanken rechts von jedem Gipfel */
    for(i=2;i<n-2;i++)if(hs[i]>hs[i-1]&&hs[i]>=hs[i+1]&&hs[i]>.35){var px0=i/n*w,py0=pt(i);c.fillStyle="rgba(0,0,0,.16)";c.beginPath();c.moveTo(px0,py0);c.lineTo(px0+span*.5,h);c.lineTo(px0+span*.08,h);c.closePath();c.fill();}
    if(l.snow){var thr=1-l.snow*.75,dp=function(i){return Math.max(0,hs[i]-thr)*span*1.25*(.72+.28*Math.sin(i*1.9)+.18*Math.sin(i*.37));};
      c.fillStyle=lin(c,0,top,0,top+span,[[0,"rgba(255,255,255,.97)"],[1,"rgba(225,238,255,.9)"]]);c.beginPath();c.moveTo(0,pt(0)-2);for(i=0;i<=n;i++)c.lineTo(i/n*w,pt(i)-2);for(i=n;i>=0;i--)c.lineTo(i/n*w,pt(i)+dp(i));c.closePath();c.fill();
      c.fillStyle="rgba(90,120,170,.22)";for(i=2;i<n-2;i++)if(hs[i]>hs[i-1]&&hs[i]>=hs[i+1]&&hs[i]>thr){c.beginPath();c.moveTo(i/n*w,pt(i));c.lineTo(i/n*w+dp(i)*.9,pt(i)+dp(i)*1.1);c.lineTo(i/n*w+dp(i)*.15,pt(i)+dp(i)*1.1);c.closePath();c.fill();}}
    if(st==="lava"){c.strokeStyle="rgba(255,120,40,.75)";c.lineWidth=1.6;c.shadowColor="#FF5A1F";c.shadowBlur=8;for(i=0;i<16;i++){x=r()*w;y=pt(Math.round(x/w*n))+8;c.beginPath();c.moveTo(x,y);var k;for(k=0;k<6;k++){x+=(r()-.5)*26;y+=10+r()*22;c.lineTo(x,y);}c.stroke();}c.shadowBlur=0;}
  }
  if(st==="mesa"){for(y=top;y<h;y+=7+r()*9){c.fillStyle="rgba(0,0,0,"+(.04+r()*.1)+")";c.fillRect(0,y,w,2+r()*3);}}
  if(st==="dunes"){for(i=0;i<7;i++){c.strokeStyle="rgba(255,220,170,.10)";c.lineWidth=2;c.beginPath();y=top+span*.5+i*14;c.moveTo(0,y);c.bezierCurveTo(w*.3,y-30,w*.6,y+30,w,y-10);c.stroke();}}
  if(st==="sea"){for(i=0;i<160;i++){y=pt(0)+r()*(h-pt(0));c.fillStyle="rgba(255,255,255,"+(.05+r()*.22)+")";c.fillRect(r()*w,y,6+r()*40*(y-pt(0))/h*3,1.4);}
    c.fillStyle=lin(c,w*.15,0,w*.4,0,[[0,"rgba(255,250,210,0)"],[.5,"rgba(255,250,210,.35)"],[1,"rgba(255,250,210,0)"]]);c.fillRect(0,pt(0),w,h);}
  if(st==="pcb"){c.strokeStyle=rgba(l.tr,.45);c.lineWidth=2;for(i=0;i<70;i++){x=r()*w;y=pt(0)+r()*(h-pt(0));c.beginPath();c.moveTo(x,y);var s2;for(s2=0;s2<3;s2++){if(r()<.5)x+=(r()<.5?-1:1)*(20+r()*70);else y+=(r()<.5?-1:1)*(10+r()*40);c.lineTo(x,y);}c.stroke();c.fillStyle=rgba(l.tr,.8);c.beginPath();c.arc(x,y,3,0,7);c.fill();}}
  c.restore();
  if(st==="pines"){c.fillStyle=l.c[0];for(x=0;x<w;x+=5+r()*9){var th=14+r()*34,ty=pt(Math.round(x/w*n))+4;c.beginPath();c.moveTo(x,ty-th);c.lineTo(x+th*.2,ty-th*.6);c.lineTo(x+th*.1,ty-th*.6);c.lineTo(x+th*.3,ty-th*.25);c.lineTo(x+th*.16,ty-th*.25);c.lineTo(x+th*.36,ty+2);c.lineTo(x-th*.36,ty+2);c.lineTo(x-th*.16,ty-th*.25);c.lineTo(x-th*.3,ty-th*.25);c.lineTo(x-th*.1,ty-th*.6);c.lineTo(x-th*.2,ty-th*.6);c.closePath();c.fill();}}
  if(st==="canopy"||st==="trees"){
    if(l.temple){var tx=w*.62,tb=pt(Math.round(.62*n))+10;c.fillStyle=mixc(l.c[0],"#C9C2A0",.45);for(i=0;i<5;i++)c.fillRect(tx-90+i*16,tb-(i+1)*22,180-i*32,24);c.fillStyle="rgba(0,0,0,.35)";c.fillRect(tx-9,tb-106,18,22);}
    for(x=-10;x<w+10;x+=9+r()*16){var rr=12+r()*26,yy=pt(clamp(Math.round(x/w*n),0,n))-rr*.3+r()*10,col=l.col?l.col[Math.floor(r()*l.col.length)]:mixc(l.c[0],l.c[1],r()*.6);
      if(st==="trees"){c.fillStyle=l.c[1];c.fillRect(x-1.5,yy,3,rr*1.6);}
      c.fillStyle=col;c.beginPath();c.arc(x,yy,rr,0,7);c.arc(x+rr*.6,yy+rr*.25,rr*.7,0,7);c.arc(x-rr*.6,yy+rr*.3,rr*.65,0,7);c.fill();
      c.fillStyle="rgba(255,255,255,.10)";c.beginPath();c.arc(x-rr*.25,yy-rr*.3,rr*.5,0,7);c.fill();}
    if(l.vines){c.strokeStyle=l.c[1];c.lineWidth=2;for(i=0;i<26;i++){x=r()*w;y=pt(Math.round(x/w*n))-10;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(r()-.5)*50,y+40,x+(r()-.5)*30,y+60+r()*70);c.stroke();}}
  }
  if(st==="reef"){for(x=0;x<w;x+=14+r()*26){y=pt(clamp(Math.round(x/w*n),0,n));var kind=r();
      if(l.kelp&&kind<.5){c.strokeStyle=mixc(l.c[0],"#3FBF8F",.5);c.lineWidth=3;c.beginPath();c.moveTo(x,y+6);var kh=30+r()*90;c.bezierCurveTo(x+14,y-kh*.3,x-14,y-kh*.7,x+6,y-kh);c.stroke();}
      else{c.fillStyle=mixc(l.c[0],kind<.75?"#F58FA8":"#F5B84B",.35+r()*.3);var k2;for(k2=0;k2<4;k2++){c.beginPath();c.arc(x+(r()-.5)*18,y-4-r()*16,4+r()*8,0,7);c.fill();}}}}
  if(l.cone){var vx=w*.3,vi=Math.round(.3*n);c.fillStyle=rad(c,vx,pt(vi)-10,span*1.1,[[0,"rgba(255,150,50,.8)"],[.3,"rgba(255,90,30,.3)"],[1,"rgba(255,60,20,0)"]]);c.fillRect(0,0,w,h);}
  if(l.light){var lx=w*.7,ly=pt(Math.round(.7*n));c.fillStyle="#F4F4EC";c.beginPath();c.moveTo(lx-7,ly+4);c.lineTo(lx-4.5,ly-52);c.lineTo(lx+4.5,ly-52);c.lineTo(lx+7,ly+4);c.fill();c.fillStyle="#D8463A";c.fillRect(lx-6,ly-30,12,9);c.fillRect(lx-6,ly-58,12,7);c.fillStyle="#FFF3B0";c.fillRect(lx-3.4,ly-51,6.8,5);}
  return cv;
}
function makeScene(b,w,h){
  var r=rng(hash(b.id+"sky")),stars=[],clouds=[],i;
  for(i=0;i<170;i++)stars.push([r(),r(),.4+r()*1.3,r()*6]);
  for(i=0;i<16;i++)clouds.push([r(),r(),.6+r()*1.2,r()]);
  return {w:w,h:h,stars:stars,clouds:clouds,layers:b.L.map(function(l,li){return paintLayer(b,l,li,w,Math.round(h*.8));})};
}
function cloud(c,x,y,s,a,col){
  var i,k=[[0,0,60,22],[-42,6,40,16],[44,8,46,17],[10,-12,36,16],[-16,-8,30,14]];
  for(i=0;i<k.length;i++){var e=k[i];c.fillStyle=rad(c,x+e[0]*s,y+e[1]*s,e[2]*s,[[0,rgba(col,a)],[1,rgba(col,0)]]);c.beginPath();c.ellipse(x+e[0]*s,y+e[1]*s,e[2]*s,e[3]*s,0,0,7);c.fill();}
}
/* alt 0 = am Boden, 1 = am Gipfel; shift = wie weit die Landschaft schon nach unten gewandert ist (in Bildpunkten bei Parallaxe 1) */
function drawBack(c,b,sc,w,h,alt,shift,T,lift){lift=lift||0;
  var s0=b.sky[0],s1=b.sky[1],i;
  c.fillStyle=lin(c,0,0,0,h,[[0,mixc(s0[0],s1[0],alt)],[.55,mixc(s0[1],s1[1],alt)],[1,mixc(s0[2],s1[2],alt)]]);c.fillRect(0,0,w,h);
  var sa=clamp(b.stars+alt*(b.stars>0?.6:0),0,1);
  if(sa>0)for(i=0;i<sc.stars.length;i++){var st=sc.stars[i];c.fillStyle="rgba(255,255,255,"+(sa*(.35+.65*Math.abs(Math.sin(T*.8+st[3]))))+")";c.fillRect(st[0]*w,st[1]*h*.9,st[2],st[2]);}
  if(b.aurora){c.save();c.globalCompositeOperation="lighter";for(i=0;i<3;i++){c.beginPath();var x,y0=h*(.16+i*.09);c.moveTo(0,y0);for(x=0;x<=w;x+=24)c.lineTo(x,y0+Math.sin(x*.006+T*.35+i*2)*26+Math.sin(x*.017-T*.22)*10);c.lineTo(w,y0+150);c.lineTo(0,y0+150);c.closePath();
      c.fillStyle=lin(c,0,y0-30,0,y0+150,[[0,i===1?"rgba(160,110,255,.30)":"rgba(70,255,190,.34)"],[1,"rgba(70,255,190,0)"]]);c.fill();}c.restore();}
  if(b.orb){var o=b.orb,ox=o.x*w,oy=o.y*h+shift*.04,or=o.r*Math.min(w,h*1.4);
    c.fillStyle=rad(c,ox,oy,or*6,[[0,rgba(o.g,.55)],[.35,rgba(o.g,.16)],[1,rgba(o.g,0)]]);c.fillRect(0,0,w,h);
    c.fillStyle=rad(c,ox,oy,or,[[0,"#FFFFFF"],[.6,o.c],[1,rgba(o.c,.0)]]);c.beginPath();c.arc(ox,oy,or,0,7);c.fill();}
  if(b.rays){c.save();c.globalCompositeOperation="lighter";for(i=0;i<6;i++){var rx=w*(.1+i*.16)+Math.sin(T*.2+i)*30;c.fillStyle=lin(c,0,0,0,h,[[0,"rgba(140,240,255,.16)"],[1,"rgba(140,240,255,0)"]]);c.beginPath();c.moveTo(rx,0);c.lineTo(rx+50,0);c.lineTo(rx+190,h);c.lineTo(rx+60,h);c.fill();}c.restore();}
  var par=[.08,.16,.3,.4];
  for(i=0;i<sc.layers.length;i++){var ly=sc.layers[i],yy=h-ly.height-lift+shift*par[i];if(yy<h){c.drawImage(ly,0,yy);if(b.L[i].st!=="truss"&&yy+ly.height<h){c.fillStyle=b.L[i].c[1];c.fillRect(0,yy+ly.height-1,w,h-yy-ly.height+1);}
      c.fillStyle=lin(c,0,yy+ly.height*.35,0,h,[[0,rgba(b.fog,0)],[1,rgba(b.fog,.20-i*.05)]]);c.fillRect(0,yy,w,h-yy);}}
  /* Wolken- und Nebelbänke ziehen mit der Höhe vorbei */
  for(i=0;i<sc.clouds.length;i++){var cl=sc.clouds[i],cy=(cl[1]*h*3.2-h*1.6)+shift*.55,cx=((cl[0]*w*1.4+T*(6+cl[3]*10))%(w*1.4))-w*.2;
    if(cy>-80&&cy<h+80)cloud(c,cx,cy,cl[2]*Math.max(.45,w/900),b.clouds?.75:.34,b.clouds?"#FFFFFF":b.fog);}
}
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
/* Plattform: x, y = linke obere Ecke auf dem Bildschirm, w = Breite, s = Maßstab */
function drawPlat(c,b,p,x,y,w,s,T,part){
  var pl=b.plat,h=(p.t===4||p.t===5?26:20)*s,ice=p.t===3,body=ice?["#D9F6FF","#8CC7E6"]:pl.b,cap=ice?"#FFFFFF":pl.cap,i;
  if(part!==2){c.fillStyle="rgba(0,0,0,.30)";c.beginPath();c.ellipse(x+w/2,y+h+7*s,w*.46,5*s,0,0,7);c.fill();}
  if(part===1){if(pl.glow){c.save();c.shadowColor=pl.glow;c.shadowBlur=16*s;c.fillStyle=rgba(pl.glow,.45);rr(c,x+3,y+3,w-6,h-6,6*s);c.fill();c.restore();}return;}
  if(part!==2){
  if(pl.glow||p.t===1){c.save();c.shadowColor=p.t===1?"#FFFFFF":pl.glow;c.shadowBlur=14*s;c.fillStyle=rgba(pl.glow||"#FFFFFF",.5);rr(c,x+2,y+2,w-4,h-4,6*s);c.fill();c.restore();}
  c.globalAlpha=ice?.88:pl.a||1;
  rr(c,x,y,w,h,6*s);c.fillStyle=lin(c,0,y,0,y+h,[[0,body[0]],[1,body[1]]]);c.fill();
  c.save();rr(c,x,y,w,h,6*s);c.clip();
  var pat=ice?"facets":pl.pat;c.strokeStyle="rgba(0,0,0,.25)";c.lineWidth=Math.max(1,1.2*s);
  if(pat==="bricks"){for(i=0;i<w;i+=22*s){c.strokeRect(x+i,y+6*s,22*s,7*s);c.strokeRect(x+i-11*s,y+13*s,22*s,7*s);}}
  else if(pat==="planks"){for(i=18*s;i<w;i+=26*s){c.beginPath();c.moveTo(x+i,y);c.lineTo(x+i,y+h);c.stroke();}c.fillStyle="rgba(255,255,255,.06)";c.fillRect(x,y+9*s,w,2*s);}
  else if(pat==="grid"||pat==="solar"){c.strokeStyle=pat==="solar"?"rgba(255,255,255,.3)":"rgba(255,255,255,.10)";for(i=12*s;i<w;i+=14*s){c.beginPath();c.moveTo(x+i,y+5*s);c.lineTo(x+i,y+h);c.stroke();}c.beginPath();c.moveTo(x,y+12*s);c.lineTo(x+w,y+12*s);c.stroke();}
  else if(pat==="strata"){c.fillStyle="rgba(0,0,0,.14)";c.fillRect(x,y+8*s,w,2*s);c.fillRect(x,y+14*s,w,3*s);}
  else if(pat==="facets"){c.fillStyle="rgba(255,255,255,.35)";for(i=0;i<w;i+=30*s){c.beginPath();c.moveTo(x+i,y+h);c.lineTo(x+i+12*s,y+4*s);c.lineTo(x+i+20*s,y+h);c.fill();}}
  else if(pat==="pins"){c.fillStyle=rgba(pl.cap,.85);for(i=8*s;i<w-6*s;i+=10*s)c.fillRect(x+i,y+h-5*s,4*s,5*s);}
  else if(pat==="coral"){for(i=6*s;i<w;i+=13*s){c.fillStyle="rgba(255,255,255,.12)";c.beginPath();c.arc(x+i,y+13*s,3.5*s,0,7);c.fill();}}
  else{c.beginPath();for(i=14*s;i<w;i+=34*s){c.moveTo(x+i,y+5*s);c.lineTo(x+i+6*s,y+11*s);c.lineTo(x+i+2*s,y+h);}c.stroke();}
  c.fillStyle=lin(c,0,y,0,y+6*s,[[0,cap],[1,rgba(cap.charAt(0)==="#"?cap:"#FFFFFF",.75)]]);c.fillRect(x,y,w,5.5*s);
  c.fillStyle="rgba(255,255,255,.45)";c.fillRect(x,y,w,1.6*s);c.fillStyle="rgba(0,0,0,.22)";c.fillRect(x,y+h-3*s,w,3*s);
  c.restore();c.globalAlpha=1;
  }
  if(p.t===1){c.fillStyle="rgba(255,255,255,.85)";var a=6*s;[[x-3*s,-1],[x+w+3*s,1]].forEach(function(e){c.beginPath();c.moveTo(e[0]+e[1]*a,y+h/2);c.lineTo(e[0],y+h/2-a*.7);c.lineTo(e[0],y+h/2+a*.7);c.fill();});}
  if(p.t===2){var k=p.k||0,sy=y-(10-6*k)*s;c.strokeStyle="#D9DEE8";c.lineWidth=2.4*s;c.beginPath();for(i=0;i<=6;i++){c.lineTo(x+w/2+(i%2?-1:1)*10*s,y-(i/6)*(10-6*k)*s);}c.stroke();
    rr(c,x+w/2-30*s,sy-6*s,60*s,7*s,3*s);c.fillStyle=lin(c,0,sy-6*s,0,sy+s,[[0,"#FF6B7D"],[1,"#C92F4A"]]);c.fill();c.fillStyle="rgba(255,255,255,.5)";c.fillRect(x+w/2-26*s,sy-5*s,52*s,1.5*s);}
  if(p.t===4||p.t===5){var fx=x+w-26*s,fh=(p.t===5?74:44)*s,wv=Math.sin(T*3+p.i)*3*s;
    if(p.t===5){c.save();c.globalCompositeOperation="lighter";c.fillStyle=lin(c,0,y-520*s,0,y,[[0,"rgba(255,230,140,0)"],[1,"rgba(255,230,140,.38)"]]);c.beginPath();c.moveTo(x+w/2-30*s,y);c.lineTo(x+w/2+30*s,y);c.lineTo(x+w/2+110*s,y-520*s);c.lineTo(x+w/2-110*s,y-520*s);c.fill();c.restore();fx=x+w/2;}
    c.fillStyle="#E8ECF2";c.fillRect(fx-1.5*s,y-fh,3*s,fh);c.fillStyle=p.t===5?"#FFD45C":"#3DDC97";c.beginPath();c.moveTo(fx+1.5*s,y-fh);c.quadraticCurveTo(fx+16*s,y-fh+4*s+wv,fx+30*s,y-fh+9*s);c.quadraticCurveTo(fx+16*s,y-fh+14*s-wv,fx+1.5*s,y-fh+18*s);c.fill();}
}
/* ---------- PBR: Materialien und Beleuchtung (WebGL) ----------
   Jede Fläche (Plattform, Boden, Roboter) bekommt ein Material aus gateway/pbr/: Albedo, Normal Map und ein Bild mit Occlusion, Roughness und Leuchtmaske
   (gebaut von tools/pbr/build.mjs). Beleuchtet wird mit einem Mikrofacetten-Modell (GGX), Lichtrichtung und -farbe kommen vom Gestirn der Welt.
   MATS je Welt: p = Plattform, g = Boden, m/gm = Metallanteil, gt = Farbton des Bodens, cap = [Farbe, Höhe, Roughness, leuchtet] der Oberkante, em = [Leuchtfarbe, Stärke].
   Ohne WebGL oder solange die Bilder laden, zeichnet die Welt die Flächen wie bisher in 2D. */
var MATS={alpen:{p:"granite",g:"snow",gt:"#DCE8FF",cap:["#F6FAFF",7,.8]},server:{p:"metal",g:"metal",pt:1.9,m:.7,gm:.7,cap:["#00B2CA",2.5,.3,1],em:["#00E5FF",1.6]},
  skyline:{p:"concrete",g:"concrete",pt:1.25,cap:["#AEB6FF",2,.4,1]},dschungel:{p:"mossbrick",g:"soil",gt:"#5E9A47",cap:["#6FCB5A",5,.9]},canyon:{p:"sandstone",g:"sand",gt:"#D99A5B",cap:["#F3C98A",3,.9]},
  polar:{p:"ice",g:"snow",cap:["#FFFFFF",6,.8]},vulkan:{p:"basalt",g:"basalt",cap:["#FF7A2F",1.5,.5,1],em:["#FF5A1F",1.5]},tiefsee:{p:"coral",g:"sand",gt:"#C8B98A",cap:["#F58FA8",3,.5]},
  orbit:{p:"solar",g:"metal",m:.15,gm:1,cap:["#C7CFDD",2,.3]},herbst:{p:"wood",g:"soil",gt:"#9C6A2E",cap:["#D9862B",3,.8]},kueste:{p:"mossbrick",g:"soil",gt:"#6FAE5A",cap:["#7CC36A",5,.9]},
  platine:{p:"pcb",g:"pcb",m:.25,gm:.25,cap:["#F5B84B",2,.3,1]}};
function lin3(h,k){var c=rgb(h);k=k==null?1:k;return [Math.pow(c[0]/255,2.2)*k,Math.pow(c[1]/255,2.2)*k,Math.pow(c[2]/255,2.2)*k];}
function lightOf(b){
  var o=b.orb,L=o?[(o.x-.5)*1.7,(.62-o.y)*1.6+.4,.78]:[-.38,.78,.6],n=Math.hypot(L[0],L[1],L[2]),at=lin3(b.sky[0][0],.9),ab=lin3(b.sky[0][2],.45);
  return {L:[L[0]/n,L[1]/n,L[2]/n],Lc:lin3(o?o.c:b.fog,o?3.4:2.6),AT:[at[0]+.07,at[1]+.07,at[2]+.08],AB:[ab[0]+.03,ab[1]+.03,ab[2]+.03]};
}
var VS="attribute vec2 aP;uniform vec2 uRes;uniform vec4 uRect;uniform vec4 uUV;varying vec2 vP;varying vec2 vUV;void main(){vP=aP*uRect.zw;vUV=uUV.xy+vP*uUV.zw;vec2 q=(uRect.xy+vP)/uRes*2.-1.;gl_Position=vec4(q.x,-q.y,0.,1.);}";
var FSH="precision highp float;uniform sampler2D uA;uniform sampler2D uN;uniform sampler2D uO;uniform vec3 uL;uniform vec3 uLc;uniform vec3 uAT;uniform vec3 uAB;varying vec2 vP;varying vec2 vUV;"+
"float sdRR(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}"+
"float Dg(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d);}"+
"float Gs(float nv,float nl,float k){return (nv/(nv*(1.-k)+k))*(nl/(nl*(1.-k)+k));}"+
"vec3 pbr(vec3 alb,vec3 N,float rough,float metal,float ao,vec3 em){vec3 V=vec3(0.,0.,1.);vec3 H=normalize(V+uL);float nl=max(dot(N,uL),0.);float nv=max(dot(N,V),.001);float nh=max(dot(N,H),0.);float vh=max(dot(V,H),0.);"+
"float a=max(rough*rough,.004);float k=(rough+1.)*(rough+1.)/8.;vec3 F0=mix(vec3(.04),alb,metal);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);"+
"vec3 spec=F*Dg(nh,a)*Gs(nv,nl,k)/(4.*nv*nl+.001);vec3 dif=alb*(1.-metal)*(1.-F)/3.14159;vec3 R=reflect(-V,N);"+
"vec3 col=(dif+spec)*uLc*nl+mix(uAB,uAT,N.y*.5+.5)*alb*(1.-metal*.6)*ao+(mix(uAB,uAT,R.y*.5+.5)*2.+vec3(.09)+uLc*.06)*F0*ao*(1.-rough*.6)+em;col=col/(1.+col*.7);return pow(col,vec3(1./2.2));}";
/* Plattform und Boden */
var FS1=FSH+"uniform vec2 uSize;uniform float uR;uniform float uBev;uniform vec4 uCap;uniform vec3 uCapP;uniform vec3 uTint;uniform float uMetal;uniform vec3 uEm;uniform float uAl;"+
"void main(){vec2 p=vP-uSize*.5;vec2 b=uSize*.5;float d=sdRR(p,b,uR);float al=clamp(.5-d,0.,1.);if(al<=0.)discard;"+
"vec3 alb=pow(texture2D(uA,vUV).rgb,vec3(2.2))*uTint;vec3 n=texture2D(uN,vUV).xyz*2.-1.;vec3 o=texture2D(uO,vUV).rgb;float rough=o.g;float ao=o.r;"+
"float e=clamp(1.+d/uBev,0.,1.);vec2 g=vec2(sdRR(p+vec2(1.,0.),b,uR)-sdRR(p-vec2(1.,0.),b,uR),sdRR(p+vec2(0.,1.),b,uR)-sdRR(p-vec2(0.,1.),b,uR));g=g/(length(g)+.0001);"+
"float ct=uCapP.x>0.?smoothstep(uCapP.x+1.5,uCapP.x-1.5,vP.y+(o.g-.5)*uCapP.x*.9+(n.x)*2.):0.;alb=mix(alb,uCap.rgb,ct*.92);rough=mix(rough,uCapP.y,ct);float metal=uMetal*(1.-ct);"+
"vec3 N=normalize(n+vec3(g.x,-g.y,0.)*e*e*1.7);ao*=mix(1.,.72,e*e*step(0.,p.y));"+
"vec3 em=uEm*o.b*(1.-ct)+uCap.rgb*ct*uCapP.z;vec3 col=pbr(alb,N,rough,metal,ao,em);gl_FragColor=vec4(col*al*uAl,al*uAl);}";
/* Roboter: gewölbter Körper aus lackiertem Metall, Visier aus Glas, leuchtende Augen */
var FS2=FSH+"uniform vec2 uSize;uniform vec3 uCol;uniform vec4 uEye;uniform float uAl;uniform float uS;"+
"void main(){vec2 p=vP-uSize*.5;vec2 b=uSize*.5-vec2(1.);float d=sdRR(p,b,10.*uS);float al=clamp(.5-d,0.,1.);if(al<=0.)discard;"+
"vec2 q=p/b;vec3 n=texture2D(uN,vUV).xyz*2.-1.;vec3 o=texture2D(uO,vUV).rgb;vec3 N=normalize(vec3(q.x*.9,-q.y*.75,1.25-dot(q,q)*.55)+vec3(n.xy*.35,0.));"+
"vec3 alb=pow(texture2D(uA,vUV).rgb,vec3(2.2))*uCol*1.3;float rough=o.g;float metal=.22;vec3 em=vec3(0.);"+
"vec2 vc=p-vec2(0.,-b.y+15.5*uS);float dv=sdRR(vc,vec2(b.x*.74,6.8*uS),6.*uS);float vm=clamp(.5-dv,0.,1.);"+
"alb=mix(alb,vec3(.012,.02,.03),vm);rough=mix(rough,.07,vm);metal=mix(metal,0.,vm);N=normalize(mix(N,vec3(q.x*.5,-q.y*.3+.15,1.),vm));"+
"float rim=smoothstep(-3.*uS,0.,dv)*(1.-smoothstep(0.,1.5*uS,dv));alb=mix(alb,alb*.35,rim*(1.-vm));"+
"vec2 e1=(vc-vec2(-b.x*.3+uEye.x,0.))/vec2(2.8*uS,3.7*uS*uEye.y);vec2 e2=(vc-vec2(b.x*.3+uEye.x,0.))/vec2(2.8*uS,3.7*uS*uEye.y);float ed=min(dot(e1,e1),dot(e2,e2));"+
"vec3 ec=mix(vec3(.75,1.,1.),vec3(.3,.7,1.),uEye.z);em+=ec*(smoothstep(1.2,.6,ed)*2.2+exp(-ed*.45)*.5)*vm;"+
"float ao=mix(.62,1.,smoothstep(-1.,.2,-q.y+.3))*o.r;vec3 col=pbr(alb,N,rough,metal,ao,em);gl_FragColor=vec4(col*al*uAl,al*uAl);}";
function makeGL(b,names){
  var cv=document.createElement("canvas"),gl=null,T={},n=0,need=0,ok=false,lost=false,L=lightOf(b);
  try{gl=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});}catch(e){}
  if(!gl)return null;
  function sh(t,src){var s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
  function prog(fs){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,"aP");gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));var u={},k,cnt=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
    for(k=0;k<cnt;k++){var nm=gl.getActiveUniform(p,k).name;u[nm]=gl.getUniformLocation(p,nm);}return {p:p,u:u};}
  var P1,P2;try{P1=prog(FS1);P2=prog(FS2);}catch(e){if(window.console)console.warn("Gipfelsturm PBR:",e.message);return null;}
  var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
  cv.addEventListener("webglcontextlost",function(e){e.preventDefault();lost=true;});
  function tex(src){var t=gl.createTexture(),im=new Image();need++;
    im.onload=function(){if(lost)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);n++;if(n===need)ok=true;};
    im.onerror=function(){lost=true;};im.src=src;return t;}
  names.forEach(function(m){if(!T[m])T[m]={a:tex("pbr/"+m+"_a.webp"),n:tex("pbr/"+m+"_n.webp"),o:tex("pbr/"+m+"_o.webp")};});
  var cur=null,W=1,H=1,dpr=1;
  function use(P,m){
    if(cur!==P){cur=P;gl.useProgram(P.p);gl.uniform2f(P.u.uRes,W,H);gl.uniform3fv(P.u.uL,L.L);gl.uniform3fv(P.u.uLc,L.Lc);gl.uniform3fv(P.u.uAT,L.AT);gl.uniform3fv(P.u.uAB,L.AB);gl.uniform1i(P.u.uA,0);gl.uniform1i(P.u.uN,1);gl.uniform1i(P.u.uO,2);}
    var t=T[m];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.a);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.n);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t.o);
  }
  return {cv:cv,ready:function(){return ok&&!lost;},
    begin:function(w,h,d){dpr=d;W=Math.round(w*d);H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);cur=null;},
    /* o: m Material, x y w h (CSS-Bildpunkte), r Eckenradius, bev Fasenbreite, u v Texturanfang, ts Kachelgröße in Bildpunkten, cap, metal, tint, em, al */
    quad:function(o){var u=P1.u,c=o.cap;use(P1,o.m);gl.uniform4f(u.uRect,o.x*dpr,o.y*dpr,o.w*dpr,o.h*dpr);gl.uniform2f(u.uSize,o.w*dpr,o.h*dpr);gl.uniform4f(u.uUV,o.u,o.v,1/(o.ts*dpr),1/(o.ts*dpr));
      gl.uniform1f(u.uR,o.r*dpr);gl.uniform1f(u.uBev,Math.max(1,o.bev*dpr));gl.uniform4f(u.uCap,c?c[0][0]:0,c?c[0][1]:0,c?c[0][2]:0,1);gl.uniform3f(u.uCapP,c?c[1]*dpr:0,c?c[2]:.5,c?c[3]:0);
      gl.uniform3fv(u.uTint,o.tint||[1,1,1]);gl.uniform1f(u.uMetal,o.metal||0);gl.uniform3fv(u.uEm,o.em||[0,0,0]);gl.uniform1f(u.uAl,o.al==null?1:o.al);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},
    bot:function(x,y,w,h,s,col,eye,al){var u=P2.u;use(P2,"paint");gl.uniform4f(u.uRect,x*dpr,y*dpr,w*dpr,h*dpr);gl.uniform2f(u.uSize,w*dpr,h*dpr);gl.uniform4f(u.uUV,col[3],.3,1/(90*s*dpr),1/(90*s*dpr));
      gl.uniform3f(u.uCol,col[0],col[1],col[2]);gl.uniform4f(u.uEye,eye[0]*dpr,eye[1],eye[2],0);gl.uniform1f(u.uAl,al);gl.uniform1f(u.uS,s*dpr);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},
    kill:function(){try{var x=gl.getExtension("WEBGL_lose_context");if(x)x.loseContext();}catch(e){}}};
}
function hsl2lin(h,s,l){var a=s*Math.min(l,1-l),f=function(n){var k=(n+h/30)%12;return Math.pow(l-a*Math.max(-1,Math.min(k-3,9-k,1)),2.2);};return [f(0),f(8),f(4)];}
function hue(name){return hash(String(name))%360;}
/* Figur: kleiner Roboter. x = Mitte, y = Füße (Bildschirm) */
function drawBot(c,x,y,s,name,face,vx,vy,air,T,ghost,frozen,part){
  var hu=hue(name),w=BW*s,h=BH*s,sq=air?clamp(1+vy/2600,.86,1.16):1+Math.sin(T*9)*(Math.abs(vx)>20?.03:0),bw=w/sq,bh=h*sq,run=Math.abs(vx)>20&&!air?Math.sin(T*18):0;
  c.save();c.globalAlpha=ghost?.62:1;
  if(!air&&part!==2){c.fillStyle="rgba(0,0,0,.34)";c.beginPath();c.ellipse(x,y+2*s,w*.5,3.8*s,0,0,7);c.fill();}
  if(part===1){c.restore();return;}
  c.fillStyle="hsl("+hu+",45%,26%)";rr(c,x-bw*.36+run*3*s,y-7*s,bw*.28,8*s,3*s);c.fill();rr(c,x+bw*.08-run*3*s,y-7*s,bw*.28,8*s,3*s);c.fill();
  var by=y-bh;
  if(part!==2){
  rr(c,x-bw/2,by,bw,bh-5*s,10*s);c.fillStyle=lin(c,x-bw/2,by,x+bw/2,y,[[0,"hsl("+hu+",78%,68%)"],[.55,"hsl("+hu+",70%,50%)"],[1,"hsl("+hu+",72%,34%)"]]);c.fill();
  c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=1.4*s;c.stroke();
  c.fillStyle="rgba(255,255,255,.35)";rr(c,x-bw*.36,by+3*s,bw*.4,4*s,2*s);c.fill();
  rr(c,x-bw*.36,by+9*s,bw*.72,13*s,6*s);c.fillStyle="#0B1620";c.fill();
  var ex=face*2.4*s;c.fillStyle=frozen?"#7FD4FF":"#EFFFFF";c.shadowColor=frozen?"#7FD4FF":"hsl("+hu+",100%,75%)";c.shadowBlur=ghost?0:8*s;
  var blink=Math.sin(T*1.3+hu)>.985?.15:1;c.beginPath();c.ellipse(x-bw*.15+ex,by+15.5*s,2.8*s,3.6*s*blink,0,0,7);c.ellipse(x+bw*.15+ex,by+15.5*s,2.8*s,3.6*s*blink,0,0,7);c.fill();c.shadowBlur=0;
  }
  c.strokeStyle="hsl("+hu+",40%,30%)";c.lineWidth=2*s;c.beginPath();c.moveTo(x,by);c.lineTo(x+face*2*s,by-8*s);c.stroke();c.fillStyle="#FFD45C";c.shadowColor="#FFD45C";c.shadowBlur=ghost?0:10*s;c.beginPath();c.arc(x+face*2*s,by-9*s,2.8*s,0,7);c.fill();c.shadowBlur=0;
  c.restore();
  if(part===3)return;
  if(name){c.font="600 "+Math.max(10,11*s)+"px Outfit,system-ui,sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="rgba(0,0,0,.6)";c.strokeText(name,x,by-15*s);c.fillStyle=ghost?"rgba(255,255,255,.8)":"#FFFFFF";c.fillText(name,x,by-15*s);}
}

/* ---------- Welt ---------- */
function create(cv,o){
  var b=boardOf(o.board),lay=build(b,o.route|0),P=lay.P,c=cv.getContext("2d"),r=rng(hash(b.id)+7),W={};
  var me={x:WW/2,y:0,vx:0,vy:0,on:P[0],j:0,face:1,grace:false},cam=-150,T=0,last=0,raf=0,dead=false,sc=null,cw=0,ch=0,sc_=1,ox=0,dpr=1,parts=[],puffs=[],cp=P[0],i;
  W.board=b;W.top=lay.top;W.topM=Math.round(lay.top/UM);W.energy=o.energy||0;W.lock=false;W.frozen=false;W.ghosts=[];W.follow="me";W.name=o.name||"";W.maxY=0;W.summit=false;W.in={l:0,r:0,j:0};W.me=me;
  for(i=0;i<70;i++)parts.push([r(),r(),.4+r(),r()*6]);
  var mt=MATS[b.id]||MATS.alpen,mn=[mt.p,mt.g,"paint"],R=null,ICE=lin3("#FFFFFF"),capP=mt.cap?[lin3(mt.cap[0]),mt.cap[1],mt.cap[2],mt.cap[3]?2.4:0]:null,capG=capP?[capP[0],Math.max(capP[1],4)*1.6,capP[2],capP[3]]:null,
      gtint=mt.gt?lin3(mt.gt,2.1):[1,1,1],ptint=mt.pt?[mt.pt,mt.pt,mt.pt]:null,emc=mt.em?lin3(mt.em[0],mt.em[1]):[0,0,0];
  if(b.gen.ice)mn.push("ice");
  if(!o.flat)try{R=makeGL(b,mn);}catch(e){R=null;}
  function size(){
    var bx=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);cw=Math.max(200,Math.round(bx.width));ch=Math.max(200,Math.round(bx.height));
    if(cv.width!==Math.round(cw*dpr)||cv.height!==Math.round(ch*dpr)||!sc){cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);sc=makeScene(b,cw,ch);}
    sc_=cw/WW;if(ch/sc_<560)sc_=ch/560;ox=(cw-WW*sc_)/2;
  }
  function step(dt){
    var p,k;T+=dt;
    for(k=0;k<P.length;k++){p=P[k];if(p.t===1){var nx=p.x0+Math.sin(T*p.sp+p.ph)*p.ax;p.dx=nx-p.x;p.x=nx;}if(p.t===2&&p.k>0)p.k=Math.max(0,p.k-dt*3);}
    if(W.follow!=="me")return;
    if(me.on&&me.on.t===1)me.x+=me.on.dx;
    var free=!W.lock&&!W.frozen,can=free&&(W.energy>0||(me.grace&&!me.on)),want=can?(W.in.r?1:0)-(W.in.l?1:0):0,acc=(me.on?(me.on.t===3?420:3000):1700)*dt,tv=want*RUN;
    if(want)me.face=want;
    me.vx+=clamp(tv-me.vx,-acc,acc);
    if(want&&W.energy>0)W.energy=Math.max(0,W.energy-Math.abs(me.vx)*dt*WC);
    if(W.in.j){W.in.j=0;if(free&&me.j<2&&W.energy>0){me.vy=JV*(me.j?.9:1);me.j++;me.on=null;me.grace=true;W.energy=Math.max(0,W.energy-JC);puff(me.x,me.y,8);if(W.onJump)W.onJump();}}
    me.vy=Math.max(-1500,me.vy-GR*(b.float?.8:1)*dt);
    var oy=me.y;me.x=clamp(me.x+me.vx*dt,BW/2,WW-BW/2);me.y+=me.vy*dt;
    var was=me.on;me.on=null;
    if(me.vy<=0){var best=null;for(k=0;k<P.length;k++){p=P[k];if(oy>=p.y-.5&&me.y<=p.y&&me.x+BW/2-7>p.x&&me.x-BW/2+7<p.x+p.w&&(!best||p.y>best.y))best=p;}
      if(best){me.y=best.y;if(best.t===2){me.vy=JV*1.56;me.j=1;best.k=1;me.grace=true;puff(me.x,me.y,14);if(W.onJump)W.onJump();}
        else{if(!was&&me.vy<-300)puff(me.x,me.y,6);me.vy=0;me.on=best;me.j=0;me.grace=false;
          if(best.y>W.maxY)W.maxY=best.y;
          if((best.t===4||best.t===5)&&best.y>cp.y)cp=best;
          if(best.t===5&&!W.summit){W.summit=true;if(W.onSummit)W.onSummit();}}}}
    if(o.cp&&me.y<cp.y-320){me.x=cp.x+cp.w/2;me.y=cp.y+4;me.vx=me.vy=0;puff(me.x,me.y,12);}
    if(me.y<-200){me.y=0;me.vy=0;}
  }
  function puff(x,y,n){for(var k=0;k<n;k++)puffs.push([x+(Math.random()-.5)*20,y,(Math.random()-.5)*120,Math.random()*90,.5]);}
  function sy(y){return ch-(y-cam)*sc_;}
  function render(dt){
    var k,p,g,tx,ty=me.y;
    if(W.follow!=="me"){ty=0;for(k=0;k<W.ghosts.length;k++)if(W.ghosts[k].y>ty)ty=W.ghosts[k].y;}
    var vh=ch/sc_,target=Math.max(-150,ty-vh*.36);cam+=(target-cam)*Math.min(1,dt*5);
    var alt=clamp((cam+150)/W.top,0,1),shift=(cam+150)*sc_;
    c.setTransform(dpr,0,0,dpr,0,0);
    drawBack(c,b,sc,cw,ch,alt,shift,T,150*sc_);
    /* Höhenmarken */
    c.font="500 11px Outfit,system-ui,sans-serif";c.textAlign="left";
    for(k=Math.ceil(Math.max(0,cam)/(25*UM));k*25*UM<cam+vh;k++){if(!k)continue;var my=sy(k*25*UM);c.fillStyle="rgba(255,255,255,.14)";c.fillRect(0,my,cw,1);c.fillStyle="rgba(255,255,255,.6)";c.fillText(k*25+" m",8,my-4);}
    /* Teilchen hinter den Plattformen */
    drawParts(.5);
    var vis=[],gl=R&&R.ready(),gy=sy(0),bots=[];
    for(k=0;k<P.length;k++){p=P[k];if(!p.g&&p.y>=cam-40&&p.y<=cam+vh+140)vis.push(p);}
    for(k=0;k<W.ghosts.length;k++){g=W.ghosts[k];g.sx=g.sx==null?g.x:g.sx+(g.x-g.sx)*Math.min(1,dt*6);g.sy=g.sy==null?g.y:g.sy+(g.y-g.sy)*Math.min(1,dt*6);
      if(g.sy<cam-60||g.sy>cam+vh+60)continue;bots.push([ox+g.sx*sc_,sy(g.sy),g.n,g.x>=g.sx?1:-1,(g.x-g.sx)*4,0,false,W.follow==="me",false]);}
    if(W.follow==="me")bots.push([ox+me.x*sc_,sy(me.y),W.name,me.face,me.vx,me.vy,!me.on,false,W.frozen]);
    if(!gl){
      if(gy<ch+2){c.fillStyle=lin(c,0,gy,0,gy+90*sc_,[[0,b.ground[0]],[.1,b.ground[0]],[.13,b.ground[1]],[1,mixc(b.ground[1],"#000000",.45)]]);c.fillRect(0,gy,cw,ch-gy+2);c.fillStyle="rgba(255,255,255,.35)";c.fillRect(0,gy,cw,2);}
      for(k=0;k<vis.length;k++){p=vis[k];drawPlat(c,b,p,ox+p.x*sc_,sy(p.y),p.w*sc_,sc_,T);}
      for(k=0;k<bots.length;k++){g=bots[k];drawBot(c,g[0],g[1],sc_,g[2],g[3],g[4],g[5],g[6],T,g[7],g[8]);}
    }else{
      /* PBR: erst die Schatten (2D), dann alle Flächen beleuchtet (WebGL), dann Aufbauten und Namen (2D) */
      for(k=0;k<vis.length;k++){p=vis[k];drawPlat(c,b,p,ox+p.x*sc_,sy(p.y),p.w*sc_,sc_,T,1);}
      for(k=0;k<bots.length;k++){g=bots[k];drawBot(c,g[0],g[1],sc_,"",g[3],g[4],g[5],g[6],T,g[7],g[8],1);}
      R.begin(cw,ch,dpr);
      if(gy<ch+2)R.quad({m:mt.g,x:-60,y:gy,w:cw+120,h:ch-gy+80,r:0,bev:10*sc_,u:(-ox-60)/(220*sc_),v:0,ts:220*sc_,cap:capG?[capG[0],capG[1]*sc_,capG[2],capG[3]]:null,metal:mt.gm||0,tint:mt.gt?gtint:ptint,em:[emc[0]*.45,emc[1]*.45,emc[2]*.45]});
      for(k=0;k<vis.length;k++){p=vis[k];var ic=p.t===3&&mt.p!=="ice";
        R.quad({m:ic?"ice":mt.p,x:ox+p.x*sc_,y:sy(p.y),w:p.w*sc_,h:(p.t===4||p.t===5?26:20)*sc_,r:6*sc_,bev:7*sc_,u:(p.x0!=null?p.x0:p.x)/90,v:p.i*.37,ts:90*sc_,
          cap:ic?[ICE,5*sc_,.8,0]:capP?[capP[0],capP[1]*sc_,capP[2],capP[3]]:null,metal:ic?0:mt.m||0,tint:ic?null:ptint,em:ic?null:emc,al:ic||mt.p==="ice"?.93:1});}
      for(k=0;k<bots.length;k++){g=bots[k];var hu=hue(g[2]),air=g[6],sq=air?clamp(1+g[5]/2600,.86,1.16):1+Math.sin(T*9)*(Math.abs(g[4])>20?.03:0),bw=BW*sc_/sq,bh=BH*sc_*sq,
          col=hsl2lin(hu,.78,.56),blink=Math.sin(T*1.3+hu)>.985?.15:1;col.push(hu/360);
        R.bot(g[0]-bw/2,g[1]-bh,bw,bh-5*sc_,sc_,col,[g[3]*2.4*sc_,blink,g[8]?1:0],g[7]?.66:1);}
      c.drawImage(R.cv,0,0,cw,ch);
      if(gy<ch){c.fillStyle=lin(c,0,gy,0,ch,[[0,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.5)"]]);c.fillRect(0,gy+10*sc_,cw,ch-gy);}
      for(k=0;k<vis.length;k++){p=vis[k];if(p.t)drawPlat(c,b,p,ox+p.x*sc_,sy(p.y),p.w*sc_,sc_,T,2);}
      for(k=0;k<bots.length;k++){g=bots[k];drawBot(c,g[0],g[1],sc_,g[2],g[3],g[4],g[5],g[6],T,g[7],g[8],2);}
    }
    for(k=puffs.length-1;k>=0;k--){p=puffs[k];p[4]-=dt;if(p[4]<=0){puffs.splice(k,1);continue;}p[0]+=p[2]*dt;p[1]+=p[3]*dt;c.fillStyle="rgba(255,255,255,"+p[4]*.9+")";c.beginPath();c.arc(ox+p[0]*sc_,sy(p[1]),(1-p[4])*9*sc_+2,0,7);c.fill();}
    drawParts(1);
    /* Rand abdunkeln */
    c.fillStyle=rad(c,cw/2,ch/2,Math.max(cw,ch)*.75,[[.55,"rgba(0,0,0,0)"],[1,"rgba(0,0,0,.42)"]]);c.fillRect(0,0,cw,ch);
  }
  function drawParts(z){
    var k,q,x,y,t=b.part,n=z<1?parts.length/2:parts.length;
    for(k=z<1?0:parts.length/2;k<n;k++){q=parts[k];
      if(t==="snow"){x=(q[0]*cw+Math.sin(T*.8+q[3])*30)%cw;y=(q[1]*ch+T*(26+q[2]*40)+cam*sc_*.6)%ch;c.fillStyle="rgba(255,255,255,"+(.35+q[2]*.4)*z+")";c.beginPath();c.arc(x,y,(1+q[2]*1.8)*z,0,7);c.fill();}
      else if(t==="ember"){x=(q[0]*cw+Math.sin(T+q[3])*24)%cw;y=ch-((q[1]*ch+T*(30+q[2]*50)-cam*sc_*.6)%ch+ch)%ch;c.fillStyle="rgba(255,"+Math.round(120+q[2]*90)+",40,"+(.4+.5*Math.abs(Math.sin(T*3+q[3])))*z+")";c.fillRect(x,y,2.2*z,2.2*z);}
      else if(t==="bubble"){x=(q[0]*cw+Math.sin(T*1.2+q[3])*14)%cw;y=ch-((q[1]*ch+T*(22+q[2]*34)-cam*sc_*.6)%ch+ch)%ch;c.strokeStyle="rgba(200,245,255,"+.45*z+")";c.lineWidth=1;c.beginPath();c.arc(x,y,(2+q[2]*4)*z,0,7);c.stroke();}
      else if(t==="leaf"){x=(q[0]*cw+T*18+Math.sin(T+q[3])*40)%cw;y=(q[1]*ch+T*(24+q[2]*26)+cam*sc_*.6)%ch;c.save();c.translate(x,y);c.rotate(T*2+q[3]);c.fillStyle=["#E08A2E","#C4452A","#E8B93B"][k%3];c.globalAlpha=.8*z;c.beginPath();c.ellipse(0,0,5*z,2.4*z,0,0,7);c.fill();c.restore();}
      else if(t==="firefly"){x=q[0]*cw+Math.sin(T*.5+q[3])*50;y=((q[1]*ch+cam*sc_*.5)%ch+ch)%ch+Math.cos(T*.7+q[3])*30;var a=.3+.7*Math.abs(Math.sin(T*1.6+q[3]));c.fillStyle=rad(c,x,y,7*z,[[0,"rgba(230,255,140,"+a*z+")"],[1,"rgba(230,255,140,0)"]]);c.fillRect(x-8,y-8,16,16);}
      else if(t==="bits"){x=q[0]*cw;y=(q[1]*ch+T*(16+q[2]*30)+cam*sc_*.6)%ch;c.fillStyle=rgba(b.fog,(.2+.4*Math.abs(Math.sin(T*2+q[3])))*z);c.fillRect(x,y,2.4*z,7*z);}
      else if(t==="star"){if(z<1)continue;x=(q[0]*cw*3-T*(90+q[2]*160))%(cw*3);if(x<0)x+=cw*3;y=q[1]*ch*.7;if(x<cw&&k%9===0){c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+26,y-7);c.stroke();}}
      else{x=(q[0]*cw+T*(10+q[2]*22))%cw;y=((q[1]*ch+cam*sc_*.5)%ch+ch)%ch;c.fillStyle=rgba(b.fog,.16*z);c.beginPath();c.arc(x,y,(1+q[2]*2)*z,0,7);c.fill();}
    }
  }
  function loop(t){
    if(dead)return;if(!cv.isConnected){W.destroy();return;}
    var dt=Math.min(.033,last?(t-last)/1000:.016);last=t;
    if(!cw)size();
    step(dt);render(dt);if(W.onFrame)W.onFrame();
    raf=requestAnimationFrame(loop);
  }
  var KM={arrowleft:"l",a:"l",arrowright:"r",d:"r",arrowup:"j",w:"j"," ":"j"};
  function kd(e){if(dead||W.lock||e.ctrlKey||e.metaKey||e.altKey)return;var tg=e.target&&e.target.tagName;if(tg==="INPUT"||tg==="SELECT"||tg==="TEXTAREA")return;var k=KM[e.key.toLowerCase()];if(!k||W.follow!=="me")return;e.preventDefault();if(k==="j"){if(!e.repeat)W.in.j=1;}else W.in[k]=1;}
  function ku(e){var k=KM[(e.key||"").toLowerCase()];if(k&&k!=="j")W.in[k]=0;}
  function blur(){W.in.l=W.in.r=0;}
  var ro=window.ResizeObserver?new ResizeObserver(function(){size();}):null;if(ro)ro.observe(cv);
  document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);window.addEventListener("blur",blur);
  W.metres=function(){return Math.round(W.maxY/UM);};
  W.pos=function(){return [Math.round(me.x),Math.round(me.y)];};
  W.place=function(x,y){me.x=clamp(+x||WW/2,BW/2,WW-BW/2);me.y=Math.max(0,+y||0)+2;me.vx=me.vy=0;W.maxY=Math.max(W.maxY,me.y-2);for(var k=0;k<P.length;k++)if((P[k].t===4||P[k].t===5)&&P[k].y<=me.y&&P[k].y>cp.y)cp=P[k];};
  W.setGhosts=function(list){var old={},k;for(k=0;k<W.ghosts.length;k++)old[W.ghosts[k].n]=W.ghosts[k];W.ghosts=list.map(function(g){var q=old[g[0]]||{n:g[0]};q.x=+g[1]||0;q.y=+g[2]||0;return q;});};
  W.pbr=function(){return !!(R&&R.ready());};
  W.destroy=function(){if(dead)return;dead=true;if(R)R.kill();cancelAnimationFrame(raf);document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);window.removeEventListener("blur",blur);if(ro)ro.disconnect();};
  size();raf=requestAnimationFrame(loop);
  return W;
}
/* Vorschaubild einer Welt für die Auswahl */
var TH={};
function thumb(id){
  if(TH[id])return TH[id];
  try{var b=boardOf(id),w=320,h=180,cv=document.createElement("canvas");cv.width=w;cv.height=h;var c=cv.getContext("2d"),sc=makeScene(b,w,h),r=rng(hash(id)+3),i;
    drawBack(c,b,sc,w,h,0,0,1.5);
    for(i=0;i<5;i++)drawPlat(c,b,{t:i===3?2:i===1&&b.gen.ice?3:0,i:i,k:0},30+r()*40+i*52,150-i*30,60+r()*30,.5,1);
    drawBot(c,60,150,.62,"",1,0,0,false,1,false,false);
    TH[id]=cv.toDataURL("image/jpeg",.82);}catch(e){TH[id]="";}
  return TH[id];
}
window.GWClimb={BOARDS:BOARDS,ROUTES:ROUTES,UM:UM,JC:JC,thumb:thumb,create:create,boardOf:boardOf,topOf:function(id,route){return Math.round(build(boardOf(id),route|0).top/UM);}};
if(window.GWTyReg)window.GWTyReg();
})();
