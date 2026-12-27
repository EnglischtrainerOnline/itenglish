/* Cyber library look of the Themenpool: library hall in the header, bookcases with one book per Lernfeld.
   Decoration only; all links, filters and data stay in index.html. Colours come from the page tokens, so the colour switcher works.
   If this file is missing, index.html shows the plain tiles. */
(function(){
"use strict";
function rnd(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return function(){ h=Math.imul(h^(h>>>15),2246822507); h=Math.imul(h^(h>>>13),3266489909); return ((h^=h>>>16)>>>0)/4294967296; }; }

/* circuit drawing on a cover, always the same for one Lernfeld */
function art(id){
  var r=rnd("a"+id),p="",c="",n=4+Math.floor(r()*2);
  for(var i=0;i<n;i++){ var y=6+i*(48/n),x1=18+r()*40,d=(r()<.5?-1:1)*(5+r()*6),x2=x1+Math.abs(d)+16+r()*42,y2=Math.max(4,Math.min(56,y+d));
    p+="M0 "+y.toFixed(1)+"H"+x1.toFixed(1)+"L"+(x1+Math.abs(d)).toFixed(1)+" "+y2.toFixed(1)+"H"+x2.toFixed(1); c+='<circle cx="'+(x2+2.5).toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="2.5"/>'; }
  return '<svg class="cl-art" viewBox="0 0 130 60" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path d="'+p+'"/>'+c+'</svg>';
}
function cover(id){ return "c"+Math.floor(rnd("c"+id)()*5); }

/* groups = [[title, note, half width?, [tile html, ...]], ...] */
function cases(groups){
  return '<div class="cl-cases">'+groups.map(function(g){
    return '<section class="cl-case'+(g[2]?' half':'')+'"><div class="cl-sign">'+g[0]+'<small>'+g[1]+'</small></div><div class="tiles">'+g[3].map(function(t){ return '<div class="cl-slot">'+t+'</div>'; }).join("")+'<div class="cl-slot cl-fill" aria-hidden="true"></div></div></section>';
  }).join("")+'</div>';
}
/* free places on the last shelf are filled with plain book spines */
function fill(){
  [].forEach.call(document.querySelectorAll("#app .cl-case .tiles"),function(g){
    var f=g.lastElementChild; f.style.display="none";
    var cols=getComputedStyle(g).gridTemplateColumns.split(" "); if(!g.clientWidth||!cols.length) return;
    var n=g.children.length-1,free=(cols.length-n%cols.length)%cols.length; if(!free) return;
    var w=free*parseFloat(cols[0])+(free-1)*14,r=rnd("f"+n+free),x=0,h="";
    while(x<w-14){ var b=Math.min(12+Math.floor(r()*24),w-x); h+='<i style="width:'+b+'px;height:'+Math.round(150+r()*62)+'px;--m:'+Math.round(10+r()*30)+'%"></i>'; x+=b+2; }
    f.innerHTML=h; f.style.gridColumn="span "+free; f.style.display="flex";
  });
}

/* library hall in one-point perspective */
function hall(){
  var head=document.querySelector("#page-pool>header"); if(!head||document.getElementById("clHall")) return;
  var VX=1150,VY=318,F=300,A=1.55,TOP=-1.72,BOT=1.05,r=rnd("hall"),b=["","","","",""],post="",led="",ribs="",i,s,k;
  function P(X,Y,z){ return (VX+X*F/z).toFixed(1)+" "+(VY+Y*F/z).toFixed(1); }
  function Q(X,y1,y2,z1,z2){ return "M"+P(X,y1,z1)+"L"+P(X,y1,z2)+"L"+P(X,y2,z2)+"L"+P(X,y2,z1)+"Z"; }
  var rows=8,bay=.95,z0=.42,rh=(BOT-TOP)/rows;
  for(s=-1;s<2;s+=2) for(i=0;i<9;i++){
    var za=z0+i*bay,zb=za+bay-.12;
    post+=Q(s*(A-.05),TOP,BOT,zb,zb+.12);
    for(k=0;k<rows;k++){
      var y=TOP+(k+1)*rh; if(i<7) led+="M"+P(s*A,y,za)+"L"+P(s*A,y,zb);
      for(var z=za+.01;z<zb-.03;){ var d=(.028+r()*.05)*(1+i*.16),t=r(),q=t<.34?0:t<.64?1:t<.86?2:t<.97?3:4; if(r()>.05) b[q]+=Q(s*A,y-rh*(.55+r()*.33),y-.012,z,Math.min(z+d*.88,zb)); z+=d; }
    }
  }
  for(i=1;i<9;i++){ var zz=z0+i*bay-.06,R=A*F/zz,cy=VY+TOP*F/zz; ribs+='<path class="led" stroke-width="'+(5/zz+.6).toFixed(1)+'" opacity="'+(.16+.05*i).toFixed(2)+'" d="M'+(VX-R).toFixed(1)+" "+cy.toFixed(1)+"A"+R.toFixed(1)+" "+(R*.72).toFixed(1)+" 0 0 1 "+(VX+R).toFixed(1)+" "+cy.toFixed(1)+'"/>'; }
  var ze=z0+9*bay,e=A*F/ze,et=VY+TOP*F/ze,eb=VY+BOT*F/ze,fl="";
  for(i=0;i<9;i++){ var fz=z0+i*bay; fl+="M"+P(-A,BOT,fz)+"L"+P(A,BOT,fz); }
  [-.5,.5].forEach(function(X){ fl+="M"+P(X,BOT,.42)+"L"+P(X,BOT,ze); });
  var bits=""; for(i=0;i<12;i++) bits+='<text class="bit" x="'+Math.round(VX-74+r()*140)+'" y="'+Math.round(415+r()*30)+'" style="animation-delay:-'+(r()*9).toFixed(1)+'s">'+(r()<.5?0:1)+'</text>';
  var x=VX,svg='<svg id="clHall" viewBox="0 0 1600 640" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>'
   +'<radialGradient id="clG1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".62"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></radialGradient>'
   +'<linearGradient id="clG2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".5"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient></defs>'
   +'<rect class="wall" width="1600" height="640"/><path class="floor" d="M'+P(-A,BOT,.3)+"L"+P(-A,BOT,ze)+"L"+P(A,BOT,ze)+"L"+P(A,BOT,.3)+'Z"/>'
   +b.map(function(d,j){ return '<path class="b'+j+'" d="'+d+'"/>'; }).join("")+'<path class="post" d="'+post+'"/><path class="led" stroke-width="1.6" opacity=".6" d="'+led+'"/>'+ribs
   +'<path class="led" stroke-width="1.2" opacity=".32" d="'+fl+'"/>'
   +'<path class="lite" d="M'+(x-e)+" "+eb+"V"+et+"A"+e+" "+e*.72+" 0 0 1 "+(x+e)+" "+et+"V"+eb+'Z"/><ellipse cx="'+x+'" cy="'+(VY-12)+'" rx="330" ry="250" fill="url(#clG1)"/>'
   /* reading desk with an open light book */
   +'<g transform="translate(0 -52)"><path fill="url(#clG2)" d="M'+(x-92)+" 452L"+(x-150)+" 236H"+(x+150)+"L"+(x+92)+' 452Z"/>'
   +'<path class="wall" d="M'+(x-52)+" 490H"+(x+52)+"L"+(x+76)+" 700H"+(x-76)+'Z"/><path class="post" d="M'+(x-128)+" 474H"+(x+128)+"L"+(x+112)+" 498H"+(x-112)+'Z"/><path class="led" stroke-width="3" d="M'+(x-128)+" 474H"+(x+128)+'"/>'
   +'<path class="b2" d="M'+x+" 468C"+(x-34)+" 452 "+(x-76)+" 452 "+(x-108)+" 464L"+(x-92)+" 424C"+(x-62)+" 412 "+(x-26)+" 414 "+x+" 430C"+(x+26)+" 414 "+(x+62)+" 412 "+(x+92)+" 424L"+(x+108)+" 464C"+(x+76)+" 452 "+(x+34)+" 452 "+x+' 468Z"/>'
   +'<path class="lite" d="M'+x+" 460C"+(x-30)+" 445 "+(x-68)+" 445 "+(x-96)+" 455L"+(x-84)+" 420C"+(x-58)+" 409 "+(x-24)+" 411 "+x+" 426C"+(x+24)+" 411 "+(x+58)+" 409 "+(x+84)+" 420L"+(x+96)+" 455C"+(x+68)+" 445 "+(x+30)+" 445 "+x+' 460Z"/>'
   +'<path class="led" stroke-width="2" opacity=".7" d="M'+x+" 427V459M"+(x-76)+" 428C"+(x-54)+" 421 "+(x-32)+" 423 "+(x-12)+" 432M"+(x-80)+" 438C"+(x-56)+" 431 "+(x-32)+" 433 "+(x-12)+" 442M"+(x+76)+" 428C"+(x+54)+" 421 "+(x+32)+" 423 "+(x+12)+" 432M"+(x+80)+" 438C"+(x+56)+" 431 "+(x+32)+" 433 "+(x+12)+' 442"/>'
   +bits+'</g></svg>';
  head.insertAdjacentHTML("afterbegin",svg);
}
window.CyberLib={art:art,cover:cover,cases:cases};
function start(){
  hall(); var app=document.getElementById("app"); if(!app) return;
  new MutationObserver(fill).observe(app,{childList:true});
  if(window.ResizeObserver){ var w=0; new ResizeObserver(function(){ if(app.clientWidth!==w){ w=app.clientWidth; fill(); } }).observe(app); } else window.addEventListener("resize",fill);
  fill();
}
if(document.readyState==="loading"&&!document.getElementById("app")) document.addEventListener("DOMContentLoaded",start); else start();
})();
