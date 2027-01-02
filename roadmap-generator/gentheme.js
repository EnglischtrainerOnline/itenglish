/* Themed look for the standalone generator pages (23 Dec 2026). Same idea as pagethemes.js in the main Gateway.
   One entry in P = one page, chosen by <script src="gentheme.js" data-look="...">:
   w = second colour, f = title font [name, unused, weight]: always Outfit, as on the Startseite, css = skin ($ = the page while nothing is generated), sc = header picture (800 x 300).
   Appearance only. Colours follow --accent and --bg, so the colour switcher works; w stays.
   In the result view (body.built / body.solo) the plain look stays, so the roadmap or cheat sheet has the whole page. */
(function(){
"use strict";
var me=document.currentScript,look=me&&me.getAttribute("data-look");
var PI=Math.PI,cos=Math.cos,sin=Math.sin;
function n(v){ return Math.round(v*10)/10; }
function many(k,f){ for(var s="",i=0;i<k;i++) s+=f(i); return s; }
function rnd(a){ var h=a*2654435761>>>0||7; return function(){ h^=h<<13; h^=h>>>17; h^=h<<5; return (h>>>0)/4294967296; }; }
function R(x,y,w,h,c,r,o){ return '<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" class="'+c+'"'+(r?' rx="'+r+'"':'')+(o?' opacity="'+o+'"':'')+'/>'; }
function C(x,y,r,c,o){ return '<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" class="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function S(d,c,o){ return '<path d="'+d+'" class="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function L(d,c,w,o){ return '<path d="'+d+'" class="ln '+c+'" stroke-width="'+(w||2)+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function T(x,y,t,s,c,a,f){ return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" class="'+(c||"lt")+(f?" "+f:"")+'" text-anchor="'+(a||"middle")+'">'+t+'</text>'; }
function G(t,s,o){ return '<g transform="'+t+'"'+(o?' opacity="'+o+'"':'')+'>'+s+'</g>'; }
function glow(x,y,r,c,o){ return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#gtG'+c+')" opacity="'+(o||1)+'"/>'; }
function gear(x,y,r,k,c){ var d="",i,a,s=PI/k; for(i=0;i<k;i++){ a=i*2*s; [[-.55,r*.82],[-.36,r],[.36,r],[.55,r*.82]].forEach(function(q,j){ d+=(i||j?"L":"M")+n(x+q[1]*cos(a+q[0]*s))+" "+n(y+q[1]*sin(a+q[0]*s)); }); } return S(d+"Z",c)+C(x,y,r*.3,"dk"); }

var P={
/* Lernpläne: motorway at night, stage signs from start to goal */
road:{w:"#FF9F5A",f:["Outfit","",700],
 css:"$ .step{border-radius:10px;padding-left:46px;background:linear-gradient(var(--w),var(--w)) 13px 0/3px 0 no-repeat,repeating-linear-gradient(180deg,var(--w) 0 16px,transparent 16px 30px) 13px 12px/3px calc(100% - 24px) no-repeat,linear-gradient(90deg,#070b0f 0 27px,rgba(232,240,245,.5) 27px 29px,transparent 29px),var(--surface)}"
  +"$ .step h3{font-family:var(--display);font-weight:700;font-size:18px}$ .step h3 .n{display:inline-flex;align-items:center;justify-content:center;min-width:27px;height:27px;padding-top:1px;border-radius:6px;background:var(--accent);color:var(--accent-ink);font:700 15px var(--display);box-shadow:inset 0 0 0 2px var(--accent),inset 0 0 0 3px var(--accent-ink)}"
  +"$ .howto li{border:0;border-radius:9px;background:color-mix(in srgb,var(--accent) 17%,var(--bg));box-shadow:inset 0 0 0 3px color-mix(in srgb,var(--accent) 17%,var(--bg)),inset 0 0 0 4.5px rgba(232,240,245,.62);padding:15px 17px;color:#C3D2DB}$ .howto li::before{background:var(--w);color:#2a1202;font-family:var(--display)}",
 sc:function(){
  function at(t){ var q=1-t; return {x:452+t*108+118*sin(t*6.6+.35)*Math.pow(q,.75),y:300-142*Math.pow(t,.62),h:92*Math.pow(q,1.7)+2.2}; }
  function strip(a,b,l,r){ var u="",v="",i,k=Math.max(2,Math.ceil((b-a)*70)),p; for(i=0;i<=k;i++){ p=at(a+(b-a)*i/k); u+=(i?"L":"M")+n(p.x+p.h*l)+" "+n(p.y); v="L"+n(p.x+p.h*r)+" "+n(p.y)+v; } return u+v+"Z"; }
  var r=rnd(5),x=236,sky=""; while(x<800){ var bw=13+r()*22,bh=16+r()*46*(1-Math.min(1,Math.abs(x-560)/330)); sky+=R(x,159-bh,bw+1,bh+2,r()>.5?"a2":"a1"); for(var j=0;j<bh/11-1;j++) if(r()>.35) sky+=R(x+4+(r()*(bw-9)),159-bh+6+j*10,3,3.4,"w3",0,.85); x+=bw; }
  function sign(t,side,txt,c,s){ var p=at(t),px=p.x+side*(p.h+16*s),w=(txt.length*11.5+20)*s,hh=30*s; return R(px-1.6*s,p.y-62*s,3.2*s,62*s,"gy")+R(px-w/2,p.y-86*s,w,hh,"lt",n(4*s))+R(px-w/2+1.8*s,p.y-84.2*s,w-3.6*s,hh-3.6*s,c,n(3*s))+T(n(px),n(p.y-65.2*s),txt,n(17*s),c==="w3"?"dk":"lt","middle","ti"); }
  var c=at(.2);
  return R(0,0,800,300,"a0")+many(46,function(){ return C(r()*800,r()*105,.6+r()*1.1,"lt",n(.25+r()*.6)); })+glow(560,162,210,"w",.95)+sky+R(0,158,800,142,"a1")+S("M0 172Q190 146 400 168T800 164V300H0Z","a1")+S("M0 226Q170 186 330 214T800 214V300H0Z","a0",.55)
   +S(strip(0,1,-1.16,1.16),"a2")+S(strip(0,1,-1,1),"dk")+S(strip(0,1,-.93,-.87),"lt",.85)+S(strip(0,1,.87,.93),"lt",.85)+many(16,function(i){ return S(strip(i/16+.008,i/16+.036,-.045,.045),"w3"); })
   +sign(.93,-1,"ZIEL","w3",.62)+sign(.6,1,"B1","a3",.8)+sign(.27,-1,"A2","a3",1)
   +G("translate("+n(c.x+c.h*.47)+" "+n(c.y)+")",S("M-21 0V-13Q-20-17-15-18L-10-29Q-9-31-6-31H6Q9-31 10-29L15-18Q20-17 21-13V0Z","a4")+S("M-11-18L-7.500-27H7.500L11-18Z","dk")+R(-19,-13,8,4,"ro",1.5)+R(11,-13,8,4,"ro",1.5)+R(-7,-9,14,5,"lt",1)+R(-18,-1,8,4,"dk",1)+R(10,-1,8,4,"dk",1))
   +R(655,60,7,196,"gy",2)+R(757,60,7,196,"gy",2)+R(624,28,166,104,"lt",9)+R(627,31,160,98,"a3",7)+T(641,59,"Subnetting",18,"lt","start","ti")+T(641,86,"Routing",18,"lt","start","ti")+T(641,113,"Firewall",18,"lt","start","ti")+[53,80,107].map(function(y){ return L("M758 "+(y+7)+"V"+(y-7)+"M752 "+(y-1)+"L758 "+(y-7)+"L764 "+(y-1),"sL",2.6); }).join(""); }},
/* Spickzettel: folded crib sheet under the magnifying glass */
spick:{w:"#E4F25C",f:["Outfit","",700],
 css:"$ .step{position:relative;border-radius:3px;margin-top:26px;background:linear-gradient(var(--k) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,var(--k) 1px,transparent 1px) 0 0/20px 20px,var(--surface);box-shadow:0 10px 22px rgba(0,0,0,.35)}$ .step::before{content:'';position:absolute;top:-11px;right:34px;width:92px;height:22px;background:color-mix(in srgb,var(--w) 62%,transparent);transform:rotate(2.5deg);clip-path:polygon(0 0,4% 25%,0 50%,4% 75%,0 100%,100% 100%,96% 75%,100% 50%,96% 25%,100% 0);pointer-events:none}$ .step:nth-of-type(even)::before{right:auto;left:34px;transform:rotate(-3deg);background:color-mix(in srgb,var(--accent) 62%,transparent)}"
  +"$ .step h3{font:700 19px/1.25 var(--display)}$ .step h3 .n{display:inline-block;padding:0 9px;border-radius:7px 3px 9px 4px;background:var(--w);color:#1d2204;font:700 17px/1.45 var(--display);transform:rotate(-3deg)}"
  +"$ .howto li{border:0;border-radius:2px;background:#ECE9DF;color:#3d4650;box-shadow:0 8px 16px rgba(0,0,0,.4)}$ .howto li b{color:#121a20;background:linear-gradient(transparent 58%,color-mix(in srgb,var(--w) 80%,transparent) 58% 92%,transparent 92%)}$ .howto li:nth-child(odd){transform:rotate(-.7deg)}$ .howto li:nth-child(even){transform:rotate(.6deg)}$ .howto li::before{background:#17232F;color:var(--w)}",
 sc:function(){ var r=rnd(12),X=292,W=76,s="",i;
  for(i=0;i<6;i++){ var up=i%2,x0=X+i*W,x1=x0+W,y0=up?92:60,y1=up?60:92,m=(y1-y0)/W; function at(x,y){ return n(x0+x)+" "+n(y0+x*m+y); }
   s+=S("M"+at(0,0)+"L"+at(W,0)+"L"+at(W,132)+"L"+at(0,132)+"Z",up?"p2":"pp")+L("M"+at(9,16)+"L"+at(44,16),i%3===1?"sA":"sd",4)
    +many(9,function(k){ var e=34+r()*28; return (r()>.72?L("M"+at(9,29+k*11)+"L"+at(e,29+k*11),"sW",8,.85):"")+L("M"+at(9,29+k*11)+"L"+at(e,29+k*11),"sd",1.6,.75); }); }
  return R(0,0,800,300,"a0")+many(41,function(i){ return R(i*20,0,1,300,"a2",0,.38); })+many(15,function(i){ return R(0,i*20,800,1,"a2",0,.38); })+glow(560,140,270,"w",.45)
   +S("M296 214L752 214L760 232L286 232Z","dk",.4)+s
   +L("M322 44V84a7 7 0 0 0 14 0V50a11 11 0 0 0-22 0V88","sG",3.2)
   +G("translate(330 262) rotate(-7)",R(0,-8,196,16,"w3",2)+R(0,-3,196,5,"dk",0,.16)+R(-26,-8,26,16,"ro",5)+R(-8,-8,10,16,"gy")+S("M196-8L224 0L196 8Z","wd")+S("M214-3L224 0L214 3Z","dk"))
   +L("M622 186L684 262","sK",19)+L("M622 186L684 262","sA",12)+C(584,136,63,"dk")+C(584,136,58,"a4")+C(584,136,50,"pp")+T(584,129,"DNS",38,"dk","middle","ha")+R(543,140,82,25,"w3",5,.9)+T(584,160,"Port 53",23,"dk","middle","ha")+L("M548 112Q556 98 572 93","sX",5,.9)
   +G("translate(708 160) rotate(7)",R(0,0,82,112,"a3",8)+R(8,9,66,22,"dk",3)+T(70,26,"256",17,"w3","end","mo")+many(12,function(i){ return R(9+i%3*23,39+Math.floor(i/3)*17,18,12,i===11?"w3":"pp",2.5,.92); })); }},
/* Prompt-Generator: idea machine, loose thoughts in, tidy prompt cards out */
prompt:{w:"#BFA2FF",f:["Outfit","",700],
 css:"$ .card{border-top:4px solid var(--w);border-radius:8px;padding:28px 26px;background:"+["12px 12px","calc(100% - 12px) 12px","12px calc(100% - 12px)","calc(100% - 12px) calc(100% - 12px)"].map(function(p){ return "radial-gradient(circle at "+p+",var(--w2) 0 3.5px,rgba(0,0,0,.5) 3.8px 4.8px,transparent 5.2px)"; }).join(",")+",linear-gradient(180deg,color-mix(in srgb,var(--w) 8%,transparent),transparent 180px),var(--panel)}"
  +"$ .field>label,$ .field>.lab{color:var(--wl)}$ .drop{border-color:var(--w2);border-width:2px;background:repeating-linear-gradient(135deg,var(--k) 0 12px,transparent 12px 24px),var(--bg)}$ .steps li{background:var(--panel);border-radius:8px}$ .steps li b{border-radius:5px}@media(min-width:560px){$ .steps li+li{position:relative;margin-left:10px}$ .steps li+li::before{content:'';position:absolute;right:100%;top:50%;width:19px;height:3px;margin-top:-1.5px;background:var(--w2)}}$ .top p:not(.gw-upd){color:#B9C8D2}$ .card .chip{border-radius:8px}",
 sc:function(){
  function bub(x,y,w,h,t,c,rot){ return G("translate("+x+" "+y+") rotate("+rot+")",S("M"+(-w/2+12)+" "+(-h/2)+"H"+(w/2-12)+"Q"+(w/2)+" "+(-h/2)+" "+(w/2)+" 0T"+(w/2-12)+" "+(h/2)+"H4L-5 "+(h/2+11)+"L-9 "+(h/2)+"H"+(-w/2+12)+"Q"+(-w/2)+" "+(h/2)+" "+(-w/2)+" 0T"+(-w/2+12)+" "+(-h/2)+"Z",c)+T(0,6,t,17,c==="pp"||c==="w3"?"dk":"lt","middle","ti")); }
  function card(x,t,c){ return R(x,164,62,76,"pp",4)+R(x,164,62,18,c,4)+T(x+31,178,t,12.5,"dk","middle","ti")+many(4,function(i){ return R(x+8,190+i*8,[46,38,44,24][i],3,"gy",1.5); })+L("M"+(x+42)+" 226l5 5 9-11","sA",3.4); }
  return R(0,0,800,300,"a0")+many(9,function(i){ return R(240+i*70,0,2,262,"a1"); })+glow(450,130,240,"w",.65)+glow(690,170,170,"a",.4)+R(0,262,800,38,"a1")+R(0,260,800,3,"a3")
   +L("M560 60H640Q660 60 660 40V0","sX",13)+L("M560 60H640Q660 60 660 40V0","sG",4,.5)
   +bub(338,38,76,32,"hmm…","a3",-8)+bub(452,31,104,32,"an idea!","w3",5)+bub(300,86,58,30,"???","pp",9)+L("M356 62Q372 72 384 76M430 48Q424 58 418 66","sW",2.5,.8)
   +S("M352 74H472L436 112H388Z","w2")+S("M346 68H478V76H346Z","w3")
   +R(342,110,222,136,"w1",14)+R(342,110,222,136,"a2",14,.45)+R(342,110,222,9,"wl",5,.45)+R(356,130,104,92,"dk",10)+gear(391,163,27,9,"w3")+gear(431,190,23,8,"a5")+gear(437,147,14,7,"wl")+S("M362 216L402 134H416L376 216Z","lt",.08)
   +C(514,156,27,"dk")+C(514,156,22,"pp")+L("M500 164A16 16 0 0 1 514 142","sR",4)+L("M514 142A16 16 0 0 1 528 164","sA",4)+L("M514 157L524 147","sK",3)+[0,1,2].map(function(i){ return C(494+i*20,202,6.5,["am","a5","w3"][i]); }).join("")
   +R(358,246,22,16,"a3")+R(526,246,22,16,"a3")
   +S("M532 110V96H526Q514 86 514 70A25 25 0 0 1 564 70Q564 86 552 96H546V110Z","am")+glow(539,70,58,"m",.9)+L("M530 74L536 66L542 74L548 66V94M530 74V94","sB",2)+R(529,98,20,12,"gy",2)
   +R(556,150,20,96,"a3",4)+R(560,160,12,80,"dk",2)
   +card(584,"Role","w3")+card(658,"Task","a4")+card(732,"Format","w3")
   +R(566,240,240,15,"dk",7)+L("M574 240H800M574 255H800","sX",3)+many(10,function(i){ return C(577+i*25,247.5,5,"gy"); })+R(606,255,8,8,"a3")+R(706,255,8,8,"a3"); }}
};
var t=P[look]; if(!t) return;

var pr=look==="prompt",ON="body:not(.built):not(.solo)",H=pr?ON+">.gt-top":ON+" header.page";
function A(v){ return "color-mix(in srgb,var(--accent) "+v+"%,var(--bg))"; }
/* 31 Dec 2026: second colour = Gateway amber on all pages, as in pagethemes.js (W2); the w values in P are kept only as a record. To go back: t.w instead of W2. */
var W2="var(--gwm,#F7A541)";
var css="body{--w:"+W2+";--w2:color-mix(in srgb,var(--w) 48%,var(--bg));--wl:color-mix(in srgb,var(--w) 55%,#fff);--k:color-mix(in srgb,var(--w) 5%,transparent)}"
 +ON+"{background:linear-gradient(180deg,color-mix(in srgb,var(--w) 6%,var(--bg)),var(--bg) 1500px) var(--bg)}"
 +ON+" :is(header.page,main,.wrap){--surface:color-mix(in srgb,var(--w) 7%,#111923);--surface2:color-mix(in srgb,var(--w) 11%,#17232F);--panel:color-mix(in srgb,var(--w) 7%,#121c25);--panel2:color-mix(in srgb,var(--w) 11%,#182632);--line:color-mix(in srgb,var(--w) 24%,#243443)}"
 +(pr?".gt-top{position:relative;height:0}"+ON+" .wrap{position:relative}"+ON+" header.top{min-height:262px;justify-content:center}"+ON+" header.top>p:not(.gw-upd){max-width:40ch}"
     :H+"{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(180deg,color-mix(in srgb,var(--w) 9%,var(--bg)),color-mix(in srgb,var(--w) 5%,var(--bg)))}"+H+" .disc{max-width:500px}"+H+" .howto{margin-top:26px}"+ON+" main{padding-top:20px}")
 +ON+" :is(header.page,header.top) h1{font-family:'"+t.f[0]+"',var(--display);font-weight:"+t.f[2]+";letter-spacing:-.01em;font-size:clamp(28px,5vw,44px)}"
 +".gt-sc{display:none}"+ON+" .gt-sc{display:block;position:absolute;z-index:"+(pr?0:-1)+";top:0;right:0;width:min(62%,800px);height:300px;pointer-events:none;-webkit-mask:linear-gradient(90deg,transparent,rgba(0,0,0,.25) 17%,#000 36%),linear-gradient(#000 80%,transparent);-webkit-mask-composite:source-in;mask:linear-gradient(90deg,transparent,rgba(0,0,0,.25) 17%,#000 36%),linear-gradient(#000 80%,transparent);mask-composite:intersect}"
 +".gt-sc .a0{fill:"+A(5)+"}.gt-sc .a1{fill:"+A(13)+"}.gt-sc .a2{fill:"+A(25)+"}.gt-sc .a3{fill:"+A(42)+"}.gt-sc .a4{fill:"+A(70)+"}.gt-sc .a5{fill:var(--accent)}"
 +".gt-sc .w1{fill:color-mix(in srgb,var(--w) 24%,var(--bg))}.gt-sc .w2{fill:var(--w2)}.gt-sc .w3{fill:var(--w)}.gt-sc .wl{fill:var(--wl)}"
 +".gt-sc .lt{fill:#E8F4F7}.gt-sc .pp{fill:#ECE9DF}.gt-sc .p2{fill:#CFCDC4}.gt-sc .dk{fill:#071016}.gt-sc .gy{fill:#7d919c}.gt-sc .am{fill:#FFC24D}.gt-sc .ro{fill:#F0566B}.gt-sc .wd{fill:#D9B58A}"
 +".gt-sc .ln{fill:none;stroke-linecap:round;stroke-linejoin:round}.gt-sc .sA{stroke:"+A(85)+"}.gt-sc .sW{stroke:var(--w)}.gt-sc .sL{stroke:#E8F4F7}.gt-sc .sX{stroke:"+A(42)+"}.gt-sc .sd{stroke:#3a4a54}.gt-sc .sK{stroke:#071016}.gt-sc .sB{stroke:#7a4e10}.gt-sc .sG{stroke:#8ea2ad}.gt-sc .sR{stroke:#E4576A}"
 +".gt-sc text{font-weight:600}.gt-sc .mo{font-family:var(--mono)}.gt-sc .ti{font-family:'"+t.f[0]+"',sans-serif;font-weight:"+t.f[2]+"}.gt-sc .ha{font-family:Outfit,sans-serif;font-weight:600}"
 +t.css.replace(/\$/g,ON)
 +"@media(max-width:1000px){"+(pr?ON+">.gt-top{height:auto}"+ON+" .wrap{padding-top:10px}"+ON+" header.top{min-height:0}"+ON+" header.top>p:not(.gw-upd){max-width:62ch}":H+"{padding-top:0}"+H+" .disc{max-width:62ch}")+ON+" .gt-sc{position:static;width:100%;height:clamp(170px,37vw,300px);margin-bottom:6px;-webkit-mask:linear-gradient(#000 78%,transparent);mask:linear-gradient(#000 78%,transparent)}}"
 +"@media(max-width:720px){"+ON+" .gt-sc{height:clamp(170px,49vw,330px)}}@media print{"+ON+" .gt-sc{display:none}}";
var st=document.createElement("style"); st.id="gtCss"; st.textContent=css;

function g(id,a){ return '<radialGradient id="'+id+'"><stop offset="0" style="stop-color:'+a+'" stop-opacity=".55"/><stop offset="1" style="stop-color:'+a+'" stop-opacity="0"/></radialGradient>'; }
var mq=window.matchMedia("(max-width:720px)");
function start(){
  document.head.appendChild(st); /* after the page's own styles in <head> */
  var h=pr?document.createElement("div"):document.querySelector("header.page"); if(!h) return;
  if(pr){ var nav=document.querySelector("nav.gnav"); if(!nav) return; h.className="gt-top"; nav.insertAdjacentElement("afterend",h); }
  h.insertAdjacentHTML("afterbegin",'<svg class="gt-sc" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs>'+g("gtGa","var(--accent)")+g("gtGw","var(--w)")+g("gtGm","#FFC24D")+'</defs>'+t.sc()+'</svg>');
  if(window.GWLook) GWLook.tv(h.querySelector(".gt-sc"),look); /* shared monitor, gwlook.js */
  function frame(){ h.querySelector(".gt-sc").setAttribute("viewBox",window.GWLook||mq.matches?"232 0 568 300":"0 0 800 300"); }
  frame(); if(mq.addEventListener) mq.addEventListener("change",frame);
}
if(!pr&&window.GWSoon) GWSoon("header.page",start); else if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
})();
