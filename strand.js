/* Strand: beach wallpaper for every quiz in fullscreen (31 Dec 2026, Kip's wish).
   101 drawn beach scenes (N), no photos, nothing loaded from other sites. Scene k is always the same picture: scene(k) builds an SVG from the number k.
   Loaded on demand by gwlook.js (section 7) the first time a quiz goes fullscreen; never on normal pages.
   Which views get it: the list SEL (pseudo-fullscreen classes) and FS (elements that only use the browser's fullscreen). New quiz: add its selector there.
   Order: shuffled stack kept in localStorage "gwStrand1", so no scene repeats until all 101 were shown. A new scene comes with every entry into fullscreen
   and every EVERY seconds while it stays open. Readability: SHADE lays a soft dark veil over the middle, where the questions are. */
(function(){
"use strict";
if(window.GWStrand) return;
var D=document, N=101, EVERY=120;
var SEL=".vq-arena.vq-full,.pq-arena.pq-full,.lq-arena.lq-full,.rq-arena.rq-full,.sq-arena.sq-full,.hq-arena.hq-full,#qsApp.qs-full";
var FS=".qg";
var ON=SEL+","+FS.split(",").map(function(s){ return s+".strand-on"; }).join(",");

/* ---------- drawing ---------- */
function rng(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function f(v){ return Math.round(v*10)/10; }
/* moods: sky from top to horizon, sea from horizon to shore, sand (dry, wet), silhouette colour, light colour, n = night, lo = sun low */
var M=[
 {k:"Tropenmittag",  s:["#1673c9","#3d9fe3","#8fd3f4","#d8f3fb"], w:["#1c86c9","#17a8c4","#3fd0c9","#a5efe0"], d:["#f6e3b4","#e2c68d"], t:"#1f3b2c", l:"#fffbe6", hi:1},
 {k:"Lagune",        s:["#0f8fc4","#4cc0e0","#a8e6ef","#e9fbf6"], w:["#0a8fa8","#12b8b0","#5fe0c6","#c2f7e3"], d:["#fbeccb","#e8d3a2"], t:"#1b4032", l:"#ffffff", hi:1},
 {k:"Goldene Stunde",s:["#3f6fb0","#e9a15f","#f9c676","#ffe7a8"], w:["#2f6f9a","#c98a5a","#f0b56a","#ffdf9e"], d:["#f0c98a","#c99b62"], t:"#2a1d16", l:"#fff3c4", lo:1},
 {k:"Sonnenuntergang",s:["#2a1b55","#8d3b78","#f0705a","#ffc46b"], w:["#2b2a66","#84406f","#e8765c","#ffc87a"], d:["#c98d68","#8f5a4a"], t:"#150d1c", l:"#ffe09a", lo:1},
 {k:"Abendrot",      s:["#1b2a5e","#c2477a","#ff8a5c","#ffd27a"], w:["#1f3a70","#a04a78","#f08060","#ffd08a"], d:["#d49a72","#96624f"], t:"#170f1e", l:"#fff0b8", lo:1},
 {k:"Blaue Stunde",  s:["#0a1736","#213f7a","#6c6fae","#f0a58a"], w:["#0d2147","#27457c","#6468a4","#e7a08c"], d:["#8f8793","#5f5a70"], t:"#070b18", l:"#ffd9c0", lo:1},
 {k:"Mondnacht",     s:["#030816","#0a1a3a","#16335e","#2c5486"], w:["#061024","#0c2247","#18406c","#3a6a98"], d:["#6f7f95","#48566c"], t:"#02050c", l:"#eaf4ff", n:1},
 {k:"Morgenrot",     s:["#5d8fd0","#b9b6e0","#f7c2c0","#ffe6b5"], w:["#4a86bd","#8fb0d6","#f0c0c2","#ffe3bd"], d:["#f3dcc0","#d9b999"], t:"#2a2738", l:"#fff6dc", lo:1},
 {k:"Lavendel",      s:["#2c2a72","#6d55b0","#c98ad0","#ffc4c9"], w:["#2a3180","#5c55a8","#b784c6","#f9c0cb"], d:["#cdb0c2","#93789a"], t:"#140f2a", l:"#ffe6f2", lo:1},
 {k:"Sommertag",     s:["#2a86d8","#62b4ee","#b6e0f8","#f2fbff"], w:["#1f78c2","#2ba0d2","#62cbe0","#b8eef0"], d:["#f8e8c2","#e6cf9c"], t:"#243d22", l:"#ffffff", hi:1}
];
function grad(id,c,x1,y1,x2,y2,st){ var o='<linearGradient id="'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'; for(var i=0;i<c.length;i++) o+='<stop offset="'+(st?st[i]:f(i/(c.length-1)))+'" stop-color="'+c[i]+'"/>'; return o+'</linearGradient>'; }
function palm(r,x,y,h,lean,col,sc){
 var tx=x+lean*h, ty=y-h, mx=x+lean*h*.25, my=y-h*.55, w=h*.035*sc+3, o="";
 o+='<path d="M'+f(x-w)+' '+f(y+8)+' Q'+f(mx-w*.7)+' '+f(my)+' '+f(tx-w*.35)+' '+f(ty)+' L'+f(tx+w*.35)+' '+f(ty)+' Q'+f(mx+w*.9)+' '+f(my)+' '+f(x+w)+' '+f(y+8)+'Z"/>';
 var n=9+(r()*4|0), L=h*(.5+r()*.12);
 for(var i=0;i<n;i++){
  var a=(200-240*(i/(n-1)))*Math.PI/180+(r()-.5)*.2, len=L*(.75+r()*.4), dx=Math.cos(a), dy=-Math.sin(a);
  var ex=tx+dx*len, ey=ty+dy*len*.5+len*(.3+.42*Math.abs(dx)), cx=tx+dx*len*.55, cy=ty+dy*len*.6-len*.3, bw=len*.11;
  o+='<path d="M'+f(tx)+' '+f(ty-3)+' Q'+f(cx)+' '+f(cy)+' '+f(ex)+' '+f(ey)+' Q'+f(cx-dx*len*.06)+' '+f(cy+bw*2.1)+' '+f(tx)+' '+f(ty+5)+'Z"/>';
 }
 o+='<circle cx="'+f(tx-3)+'" cy="'+f(ty+7)+'" r="'+f(w*.9)+'"/><circle cx="'+f(tx+w)+'" cy="'+f(ty+9)+'" r="'+f(w*.8)+'"/>';
 return '<g fill="'+col+'">'+o+'</g>';
}
function hill(r,x0,x1,hy,h,col,op){
 var n=4+(r()*4|0), d="M"+f(x0)+" "+hy, i, px=x0, py=hy;
 for(i=1;i<=n;i++){ var x=x0+(x1-x0)*i/n, y=i===n?hy:hy-h*(.35+r()*.65)*Math.sin(Math.PI*i/n+.2), cx=(px+x)/2; d+=" C"+f(cx)+" "+f(py)+" "+f(cx)+" "+f(y)+" "+f(x)+" "+f(y); px=x; py=y; }
 return '<path d="'+d+'Z" fill="'+col+'" opacity="'+op+'"/>';
}
function cloud(r,x,y,s,col,op){
 var o="", n=4+(r()*4|0);
 for(var i=0;i<n;i++) o+='<ellipse cx="'+f(x+(i-(n-1)/2)*s*.62+(r()-.5)*s*.2)+'" cy="'+f(y-(r()*.35)*s*(i>0&&i<n-1?1:.2))+'" rx="'+f(s*(.55+r()*.35))+'" ry="'+f(s*(.22+r()*.16))+'"/>';
 o+='<ellipse cx="'+f(x)+'" cy="'+f(y+s*.14)+'" rx="'+f(s*n*.36)+'" ry="'+f(s*.16)+'"/>';
 return '<g fill="'+col+'" opacity="'+op+'" filter="url(#b)">'+o+'</g>';
}
function scene(k){
 k=((k%N)+N)%N;
 var r=rng(k*7919+101), m=M[k%M.length], W=1600, H=900, i, o="", defs="";
 var hy=Math.round(H*(.5+r()*.1));                       /* horizon */
 var side=r()<.5?-1:1;                                    /* -1: sand rises to the left, 1: to the right */
 var sx=W*(.2+r()*.6), sy=m.n?H*(.1+r()*.18):m.hi?H*(.08+r()*.14):hy-H*(.02+r()*.14), sr=m.n?38+r()*16:m.hi?44+r()*14:52+r()*30;
 defs+=grad("s",m.s,0,0,0,1,[0,.45,.8,1])+grad("w",m.w,0,0,0,1,[0,.35,.75,1])+grad("d",[m.d[0],m.d[1]],0,0,0,1);
 defs+='<radialGradient id="g"><stop offset="0" stop-color="'+m.l+'" stop-opacity="'+(m.n?.55:.9)+'"/><stop offset=".25" stop-color="'+m.l+'" stop-opacity="'+(m.n?.22:.45)+'"/><stop offset="1" stop-color="'+m.l+'" stop-opacity="0"/></radialGradient>';
 defs+='<filter id="b" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><filter id="b2"><feGaussianBlur stdDeviation="2.2"/></filter>';
 /* sky */
 o+='<rect width="'+W+'" height="'+(hy+2)+'" fill="url(#s)"/>';
 if(m.n||m.k==="Blaue Stunde"||m.k==="Lavendel"){ var ns=m.n?150:60; for(i=0;i<ns;i++){ var yy=r()*hy*.92; o+='<circle cx="'+f(r()*W)+'" cy="'+f(yy)+'" r="'+f(.6+r()*1.5)+'" fill="#fff" opacity="'+f((.25+r()*.7)*(1-yy/hy*.7))+'"/>'; } }
 o+='<circle cx="'+f(sx)+'" cy="'+f(sy)+'" r="'+f(sr*(m.n?5:m.hi?6:7.5))+'" fill="url(#g)"/>';
 o+='<circle cx="'+f(sx)+'" cy="'+f(sy)+'" r="'+f(sr)+'" fill="'+m.l+'"'+(m.n?'':' filter="url(#b2)"')+'/>';
 if(m.n){ var ph=r(); if(ph<.6) o+='<circle cx="'+f(sx+sr*(.35+ph*.6))+'" cy="'+f(sy-sr*.12)+'" r="'+f(sr*.92)+'" fill="'+m.s[1]+'"/>'; else for(i=0;i<5;i++) o+='<circle cx="'+f(sx+(r()-.5)*sr*1.2)+'" cy="'+f(sy+(r()-.5)*sr*1.2)+'" r="'+f(sr*(.08+r()*.12))+'" fill="#b9c8dc" opacity=".55"/>'; }
 var nc=2+(r()*5|0), cc=m.n?"#8aa3c4":m.hi?"#ffffff":m.l;
 for(i=0;i<nc;i++){ var cy=hy*(.12+r()*.62); o+=cloud(r,r()*W,cy,50+r()*70*(1-cy/hy*.5),cc,f(m.n?.16+r()*.14:m.hi?.75+r()*.2:.38+r()*.3)); }
 if(m.lo) for(i=0;i<3;i++){ var by=hy-18-r()*90; o+='<ellipse cx="'+f(r()*W)+'" cy="'+f(by)+'" rx="'+f(160+r()*260)+'" ry="'+f(5+r()*8)+'" fill="'+m.s[0]+'" opacity="'+f(.22+r()*.2)+'" filter="url(#b)"/>'; }
 /* far land on the horizon */
 var far=m.n?"#0a1730":m.hi?m.s[1]:m.s[0], nl=r()<.82?1+(r()*2|0):0;
 for(i=0;i<nl;i++){ var lw=180+r()*460, lx=r()<.5?-60+r()*200:W-lw+60-r()*200; if(nl===1&&r()<.4) lx=r()*(W-lw); o+=hill(r,lx,lx+lw,hy+1,36+r()*110,far,f(m.hi?.42+r()*.2:.6+r()*.3)); }
 /* sea */
 o+='<rect y="'+hy+'" width="'+W+'" height="'+(H-hy)+'" fill="url(#w)"/>';
 o+='<rect y="'+hy+'" width="'+W+'" height="3" fill="'+m.l+'" opacity="'+(m.n?.18:.4)+'"/>';
 /* light path on the water */
 var gl="", gw=m.hi?70:m.n?46:60;
 for(i=0;i<46;i++){ var t=i/46, y=hy+4+(H-hy)*.78*t*t+t*14, sp=gw*(.5+t*3.4), x=sx+(r()-.5)*sp*2, len=(10+r()*46)*(.5+t*2.2); gl+='<rect x="'+f(x-len/2)+'" y="'+f(y)+'" width="'+f(len)+'" height="'+f(1.4+t*3.4)+'" rx="2" opacity="'+f((.85-t*.55)*(.4+r()*.6))+'"/>'; }
 o+='<g fill="'+m.l+'" opacity="'+(m.hi?.5:m.n?.6:.85)+'">'+gl+'</g>';
 /* soft wave lines */
 var wl="";
 for(i=0;i<34;i++){ var t2=r(), y2=hy+8+(H-hy)*t2*t2*.9, x2=r()*W, l2=(30+r()*120)*(.4+t2*1.6); wl+='<rect x="'+f(x2)+'" y="'+f(y2)+'" width="'+f(l2)+'" height="'+f(1+t2*2.2)+'" rx="1.5" opacity="'+f(.12+r()*.22)+'"/>'; }
 o+='<g fill="#fff">'+wl+'</g>';
 /* small things at sea */
 var dk=m.t, e=r();
 if(e<.42){ var bx=W*(.15+r()*.7), bs=.6+r()*.9, bcol=m.hi?"#ffffff":dk; if(Math.abs(bx-sx)<90) bx+=180; o+='<g transform="translate('+f(bx)+' '+(hy+3)+') scale('+f(bs)+')" fill="'+bcol+'"><path d="M-2 -6 L-2 -54 L-26 -8Z"/><path d="M3 -8 L3 -46 L22 -8Z" opacity=".85"/><path d="M-30 -4 L30 -4 L22 5 L-22 5Z" fill="'+dk+'"/></g>'; }
 else if(e<.56){ var px=W*(.2+r()*.6); o+='<g transform="translate('+f(px)+' '+(hy+2)+')" fill="'+dk+'" opacity=".8"><rect x="-46" y="-8" width="92" height="9" rx="2"/><rect x="8" y="-22" width="22" height="14"/><rect x="14" y="-34" width="6" height="12"/></g>'; }
 if(r()<.55){ var nb=3+(r()*6|0), bx0=W*(.1+r()*.75), by0=hy*(.25+r()*.45), bb=""; for(i=0;i<nb;i++){ var qx=bx0+(r()-.5)*230, qy=by0+(r()-.5)*80, qs=7+r()*9; bb+='<path d="M'+f(qx-qs)+' '+f(qy-qs*.2)+' Q'+f(qx-qs*.45)+' '+f(qy-qs*.75)+' '+f(qx)+' '+f(qy)+' Q'+f(qx+qs*.45)+' '+f(qy-qs*.75)+' '+f(qx+qs)+' '+f(qy-qs*.2)+'"/>'; } o+='<g fill="none" stroke="'+(m.hi?"#2c4a66":dk)+'" stroke-width="2.2" stroke-linecap="round" opacity=".75">'+bb+'</g>'; }
 /* shore: sand comes in from one side */
 var a=H*(.7+r()*.1), b=H*(.86+r()*.1), c1=W*(.25+r()*.2), c2=W*(.6+r()*.2), ya=side<0?a:b, yb=side<0?b:a, bend=(r()-.3)*70;
 function shore(dy){ return "M0 "+f(ya+dy)+" C"+f(c1)+" "+f(ya+dy+bend)+" "+f(c2)+" "+f(yb+dy-bend)+" "+W+" "+f(yb+dy); }
 o+='<path d="'+shore(-26)+' L'+W+' '+H+' L0 '+H+'Z" fill="'+m.w[3]+'" opacity=".5"/>';
 o+='<path d="'+shore(-12)+'" fill="none" stroke="#fff" stroke-width="5" opacity="'+(m.n?.3:.6)+'" stroke-linecap="round"/>';
 o+='<path d="'+shore(0)+' L'+W+' '+H+' L0 '+H+'Z" fill="'+m.d[1]+'"/>';
 o+='<path d="'+shore(0)+'" fill="none" stroke="#fff" stroke-width="9" opacity="'+(m.n?.4:.85)+'" stroke-linecap="round" filter="url(#b2)"/>';
 o+='<path d="'+shore(20)+' L'+W+' '+H+' L0 '+H+'Z" fill="url(#d)"/>';
 /* sand details */
 var sd="";
 for(i=0;i<60;i++){ var gx=r()*W, gy=Math.max(ya,yb)+10+r()*(H-Math.max(ya,yb)); if(gy<H) sd+='<ellipse cx="'+f(gx)+'" cy="'+f(gy)+'" rx="'+f(6+r()*22)+'" ry="'+f(1.2+r()*2.4)+'" opacity="'+f(.1+r()*.16)+'"/>'; }
 o+='<g fill="'+m.d[1]+'">'+sd+'</g>';
 var hiY=Math.min(ya,yb), hx=side<0?0:W;                 /* the high corner of the sand */
 /* headland or rocks behind the palms */
 var x7=r();
 if(x7<.3){ var hw=260+r()*320; o+=hill(r,side<0?-80:W-hw+80,side<0?hw:W+80,hiY+40,120+r()*170,m.n?"#050a16":m.t,f(m.hi?.82:.94)); }
 else if(x7<.5){ for(i=0;i<3+(r()*3|0);i++){ var rx=side<0?40+r()*420:W-40-r()*420, ry=hiY+30+r()*70, rs=22+r()*50; o+='<path d="M'+f(rx-rs)+' '+f(ry)+' Q'+f(rx-rs*.8)+' '+f(ry-rs*.9)+' '+f(rx-rs*.1)+' '+f(ry-rs)+' Q'+f(rx+rs*.9)+' '+f(ry-rs*.8)+' '+f(rx+rs*1.1)+' '+f(ry)+'Z" fill="'+dk+'" opacity=".92"/>'; } }
 /* palms: always on the high side, sometimes one more on the other */
 var np=1+(r()*3|0), pc=m.hi?m.t:dk;
 for(i=0;i<np;i++){ var ph2=300+r()*260, pxx=side<0?70+i*120+r()*80:W-70-i*120-r()*80, py=hiY+60+r()*(H-hiY-90)*.5+i*14; o+=palm(r,pxx,py,ph2,(side<0?1:-1)*(.12+r()*.4),pc,1); }
 if(r()<.3){ var ph3=220+r()*160, px3=side<0?W-90-r()*160:90+r()*160; o+=palm(r,px3,H-30-r()*40,ph3,(side<0?-1:1)*(.1+r()*.35),pc,1); }
 /* one thing on the sand */
 var u=r(), ux=side<0?W*(.3+r()*.25):W*(.45+r()*.25), uy=H-70-r()*50;
 if(u<.22){ var uc=m.hi?["#ff6b5e","#ffffff"]:[dk,dk]; o+='<g transform="translate('+f(ux)+' '+f(uy)+')"><rect x="-2.5" y="-120" width="5" height="128" fill="'+dk+'"/><path d="M-84 -104 Q0 -178 84 -104 Q56 -118 28 -104 Q0 -118 -28 -104 Q-56 -118 -84 -104Z" fill="'+uc[0]+'"/><path d="M-28 -104 Q-18 -150 0 -160 Q18 -150 28 -104 Q0 -118 -28 -104Z" fill="'+uc[1]+'" opacity="'+(m.hi?.95:.0)+'"/><path d="M26 6 L96 6 L112 -22 L104 -24 L90 0 L26 0Z" fill="'+(m.hi?"#2f8fb8":dk)+'"/></g>'; }
 else if(u<.38){ o+='<g transform="translate('+f(ux)+' '+f(uy)+')" fill="'+dk+'"><path d="M-70 0 Q-60 26 0 28 Q60 26 78 -4 L-70 0Z"/><rect x="-22" y="-2" width="5" height="12" opacity=".0"/><path d="M-10 -2 L44 -74 L48 -72 L-4 0Z" opacity=".9"/></g>'; }
 else if(u<.5){ o+='<g transform="translate('+f(ux)+' '+f(uy+14)+')" fill="'+(m.hi?"#ff8a65":dk)+'"><path d="M0 -20 L5 -6 L20 -6 L8 3 L12 18 L0 9 L-12 18 L-8 3 L-20 -6 L-5 -6Z"/></g>'; }
 else if(u<.62){ var sc=m.hi?["#ffd166","#ef476f"]:[dk,dk]; o+='<g transform="translate('+f(ux)+' '+f(uy+16)+') rotate('+f(-8+r()*16)+')"><path d="M0 0 Q-22 -70 0 -150 Q22 -70 0 0Z" fill="'+sc[0]+'"/><path d="M-2.5 -4 L-2.5 -146 L2.5 -146 L2.5 -4Z" fill="'+sc[1]+'"/></g>'; }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice"><defs>'+defs+'</defs>'+o+'</svg>';
}

/* ---------- order and display ---------- */
function load(){ try{ var s=JSON.parse(localStorage.getItem("gwStrand1")||"null"); if(s&&s.q&&s.q.length) return s; }catch(e){} return {q:[]}; }
function nextK(){
 var s=load(), i, j, t;
 if(!s.q.length){ for(i=0;i<N;i++) s.q.push(i); for(i=N-1;i>0;i--){ j=Math.random()*(i+1)|0; t=s.q[i]; s.q[i]=s.q[j]; s.q[j]=t; } if(s.last===s.q[s.q.length-1]) s.q.unshift(s.q.pop()); }
 s.last=s.q.pop();
 try{ localStorage.setItem("gwStrand1",JSON.stringify(s)); }catch(e){}
 return s.last;
}
var cur=-1, timer=0, was=false;
function url(k){ return 'url("data:image/svg+xml,'+encodeURIComponent(scene(k)).replace(/%20/g," ").replace(/%3D/g,"=").replace(/%3A/g,":").replace(/%2F/g,"/").replace(/%2C/g,",")+'")'; }
function show(k){ cur=k; D.documentElement.style.setProperty("--strand",url(k)); }
function next(){ show(nextK()); }
function fsEl(){ return D.fullscreenElement||D.webkitFullscreenElement||null; }
function check(){
 var e=fsEl(), old=D.querySelectorAll(".strand-on"), i;
 for(i=0;i<old.length;i++) if(old[i]!==e) old[i].classList.remove("strand-on");
 if(e&&e.matches&&e.matches(FS)) e.classList.add("strand-on");
 var on=!!D.querySelector(ON);
 if(on&&!was){ next(); clearInterval(timer); timer=setInterval(function(){ if(D.querySelector(ON)&&!D.hidden) next(); },EVERY*1000); }
 if(!on&&was){ clearInterval(timer); timer=0; }
 was=on;
}
var SHADE="radial-gradient(ellipse 66% 74% at 50% 50%,rgba(6,12,18,.74) 0%,rgba(6,12,18,.66) 58%,rgba(6,12,18,0) 100%),linear-gradient(rgba(6,12,18,.1),rgba(6,12,18,.1))";
var SHADE2="linear-gradient(rgba(6,12,18,.66),rgba(6,12,18,.6))";    /* phones: the questions fill the whole screen */
var st=D.createElement("style"); st.id="strandCss";
function rule(sh){ return ON.split(",").map(function(s){ return "html "+s; }).join(",")+"{background:"+sh+",var(--strand,none) 50% 50%/cover no-repeat,#0A0F14!important}"; }
st.textContent=rule(SHADE)+"@media(max-width:720px){"+rule(SHADE2)+"}@media print{"+ON+"{background:none!important}}";
(D.head||D.documentElement).appendChild(st);
["fullscreenchange","webkitfullscreenchange"].forEach(function(n){ D.addEventListener(n,function(){ setTimeout(check,0); }); });
D.addEventListener("click",function(){ setTimeout(check,60); },true);
D.addEventListener("keyup",function(ev){ if(ev.key==="Escape"||ev.key==="f"||ev.key==="F") setTimeout(check,60); },true);
window.addEventListener("hashchange",function(){ setTimeout(check,60); });
window.GWStrand={N:N,scene:scene,show:show,next:next,check:check,sel:ON,name:function(k){ return M[k%M.length].k; },get current(){ return cur; }};
check();
})();
