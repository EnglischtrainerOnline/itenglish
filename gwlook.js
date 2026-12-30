/* Shared look of the whole IT English Gateway: cyber future with a touch of retro (24 Dec 2026). Same file in all 11 parts; load in <head> right after gateway-color.js.
   Idea: every page shows its own picture on the same old monitor (as in the main Gateway picture). What all pages share is defined here and only here:
   1. monitor .gwl-tv (case, scanlines, glass, amber power light, channel number)   2. title in the Gateway colour with an amber cursor
   3. neon line under the menu   4. dark ground with grid floor at the foot of every page header   5. amber marker on section labels
   What makes a page unique (picture, second colour, skins) stays in pagethemes.js, gentheme.js, cyberlib.js, press.js, podium.js ...
   New page: scene in pagethemes.js (frame comes by itself) or one entry in V below ("page id": function returning SVG, 568 x 300).
   Colours: --gwa = Gateway colour (follows the colour switcher), --gwm = amber, stays. Appearance only; without this file the pages still work. */
(function(){
"use strict";
if(window.GWLook) return;
var D=document,me=D.currentScript,part=me&&me.getAttribute("data-part")||"main";
function mix(p,b){ return "color-mix(in srgb,var(--gwa) "+p+"%,"+(b||"var(--gwb)")+")"; }
var still="@media(prefers-reduced-motion:no-preference)";
var H=".page>header:not(.x)";
var css=
":root{--gwa:var(--accent,var(--cyan,var(--th-a,#00B2CA)));--gwb:var(--bg,#0A0F14);--gwm:#F7A541}"
/* 1 monitor */
+".gwl-tv{position:absolute;z-index:1;top:18px;right:max(20px,calc((100% - 1080px)/2));width:min(44%,452px);box-sizing:border-box;padding:11px 11px 25px;border-radius:24px 24px 20px 20px;pointer-events:none;background:linear-gradient(180deg,"+mix(20,"#141c20")+","+mix(8,"#0a1013")+" 60%,"+mix(5,"#06090b")+");box-shadow:inset 0 1px 0 "+mix(46,"#39474d")+",inset 0 0 0 1px "+mix(24,"#0c1417")+",0 14px 30px rgba(0,0,0,.45),0 0 44px color-mix(in srgb,var(--gwa) 16%,transparent)}"
+".gwl-s{position:relative;display:block;overflow:hidden;aspect-ratio:568/300;border-radius:20px/17px;background:"+mix(6)+";box-shadow:0 0 0 2px #03070a,0 0 0 3px "+mix(30,"#0c1417")+"}"
+".gwl-s>svg{position:static!important;display:block!important;width:100%!important;height:100%!important;margin:0!important;-webkit-mask:none!important;mask:none!important}"
+".gwl-s::before,.gwl-s::after{content:'';position:absolute;inset:0;border-radius:inherit}"
+".gwl-s::before{z-index:1;background:var(--gwa);mix-blend-mode:soft-light;opacity:.42}"
+".gwl-s::after{z-index:2;background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.03) 24%,transparent 25%),repeating-linear-gradient(180deg,rgba(0,0,0,.24) 0 1px,transparent 1px 3px),radial-gradient(120% 120% at 50% 50%,transparent 58%,rgba(0,0,0,.6));box-shadow:inset 0 0 26px rgba(0,0,0,.65)}"
+".gwl-tv i{position:absolute;bottom:9px;font-style:normal}.gwl-led{right:24px;width:17px;height:7px;border-radius:2px;background:var(--gwm);box-shadow:0 0 10px var(--gwm)}.gwl-ch{left:24px;bottom:5px!important;font:500 11px/15px 'IBM Plex Mono',ui-monospace,monospace;color:"+mix(62,"#93A8B8")+"}"
+still+"{.gwl-s{animation:gwlOn .5s cubic-bezier(.2,.8,.2,1)}.gwl-led{animation:gwlLed 4s ease-in-out infinite}}@keyframes gwlOn{0%{transform:scale(.96,.02);filter:brightness(3)}55%{transform:scale(1,.05);filter:brightness(2.4)}100%{transform:none;filter:none}}@keyframes gwlLed{50%{opacity:.62}}"
/* 2 title */
+T1(".page>header h1,header.page h1,header.top>h1,.hero h1,#game>header h1,#lobby>.top h1,.mast h1")
+still+"{"+sel("::after")+"{animation:gwlCur 1.2s steps(1) infinite}}@keyframes gwlCur{50%{opacity:0}}"
/* 3 menu line */
+"nav.site,nav.gnav{border-bottom:2px solid transparent!important;background-image:linear-gradient(90deg,"+mix(20)+","+mix(90)+" 30%,var(--gwm) 50%,"+mix(90)+" 70%,"+mix(20)+")!important;background-size:100% 2px!important;background-position:0 100%!important;background-repeat:no-repeat!important;background-origin:border-box!important;background-clip:border-box!important}"
/* 4 grid floor */
+".gwl-hd{position:relative;isolation:isolate;overflow:hidden;border-bottom:1px solid "+mix(42)+"!important}"
+".gwl-fl{position:absolute;z-index:-1;left:-30%;right:-30%;bottom:-2px;height:150px;pointer-events:none;background:linear-gradient(90deg,"+mix(62)+" 1.5px,transparent 1.5px) 50% 0/56px 100%,linear-gradient(0deg,"+mix(62)+" 1.5px,transparent 1.5px) 0 100%/100% 30px;transform:perspective(170px) rotateX(58deg);transform-origin:50% 100%;opacity:.5;-webkit-mask:linear-gradient(0deg,#000,transparent 88%);mask:linear-gradient(0deg,#000,transparent 88%)}"
/* 5 section labels (not where a page has its own marker) */
+"h2.sec:not(:is(#page-datenschutz,#page-praesentieren,#page-mindmap,#page-arbeitsblatt) *)::before{content:'';display:inline-block;width:9px;height:9px;margin-right:10px;background:var(--gwm);border-radius:2px;box-shadow:0 0 8px color-mix(in srgb,var(--gwm) 55%,transparent)}"
/* room for the monitor */
+"@media(min-width:1001px){.gwl-hd.gwl-has{min-height:306px}.gwl-has .top>div{max-width:min(560px,calc(100% - 484px))!important}}"
+"@media(max-width:1000px){.gwl-tv{position:relative;top:auto;right:auto;width:min(100% - 32px,520px);margin:14px auto 16px}.gwl-hd.gwl-has{padding-top:0!important}}"
+"@media(max-width:480px){.gwl-tv{padding:9px 9px 22px;border-radius:20px 20px 16px 16px}.gwl-tv i{bottom:7px}.gwl-ch{bottom:3px!important}}"
+"@media print{.gwl-tv,.gwl-fl{display:none!important}h1::after{display:none!important}nav.site,nav.gnav{background-image:none!important}}"
;
var SELS;
function sel(x){ return SELS.split(",").map(function(s){ return s+x; }).join(","); }
function T1(s){ SELS=s; return s+"{text-shadow:0 0 24px color-mix(in srgb,var(--gwa) 38%,transparent)}"
 +"header.page h1,header.top>h1,#game>header h1,.page>header h1>span,header.page h1>span{color:var(--gwa)!important}"
 +sel("::after")+"{content:'\\00a0\\00a0';background:linear-gradient(var(--gwm),var(--gwm)) 70% 58%/.42em .7em no-repeat;text-shadow:none;letter-spacing:0}"
 +(part==="start"||part==="arcade"?"h1::after{content:none!important}h1 span::after{content:'\\00a0\\00a0';background:linear-gradient(var(--gwm),var(--gwm)) 70% 58%/.42em .7em no-repeat;text-shadow:none}"+still+"{h1 span::after{animation:gwlCur 1.2s steps(1) infinite}}":""); }

/* ---- small drawing kit, same class names as in pagethemes.js ---- */
var PI=Math.PI;
function n(v){ return Math.round(v*10)/10; }
function many(k,f){ for(var s="",i=0;i<k;i++) s+=f(i); return s; }
function R(x,y,w,h,c,r,o){ return '<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" class="'+c+'"'+(r?' rx="'+r+'"':'')+(o?' opacity="'+o+'"':'')+'/>'; }
function C(x,y,r,c,o){ return '<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" class="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function S(d,c,o){ return '<path d="'+d+'" class="'+c+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function L(d,c,w,o){ return '<path d="'+d+'" class="ln '+c+'" stroke-width="'+(w||2)+'"'+(o?' opacity="'+o+'"':'')+'/>'; }
function T(x,y,t,s,c,a,f){ return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" class="'+(c||"lt")+(f?" "+f:"")+'" text-anchor="'+(a||"middle")+'">'+t+'</text>'; }
function G(t,s,o){ return '<g transform="'+t+'"'+(o?' opacity="'+o+'"':'')+'>'+s+'</g>'; }
function pix(m,x,y,s,c){ return m.map(function(r,j){ return r.split("").map(function(q,i){ return q==="#"?R(x+i*s,y+j*s,s+.3,s+.3,c):""; }).join(""); }).join(""); }
/* horizon with sun and grid: the ground of all monitor pictures below */
function base(h,sun){ return R(0,0,568,300,"a0")+(sun?C(sun,h-6,58,"m2",.8)+many(5,function(i){ return R(sun-70,h-14-i*13,140,6-i,"a0"); }):"")+R(0,h,568,300-h,"a1")+many(17,function(i){ var k=i-8; return L("M"+(284+k*30)+" "+h+"L"+(284+k*110)+" 300","sA",1,.45); })+[0,.12,.3,.56,.9].map(function(q){ return L("M0 "+n(h+(300-h)*q)+"H568","sA",q?1:2,q?.4:.9); }).join(""); }
var INV=["..#...#..","...###...","..#####..",".##.#.##.","#########","#.#####.#","#.#...#.#","...#.#..."],INV2=["...##...","..####..",".######.","##.##.##","########","..#..#..",".#.##.#.","#.#..#.#"];
var V={
chillzone:function(){ return base(214,0)+many(23,function(i){ var h=[30,58,88,46,110,72,134,96,60,120,150,104,140,82,116,64,128,90,52,100,70,40,24][i]; return R(8+i*24.4,212-h,16,h,i%3===1?"m1":"a2",2); })
  +R(120,78,328,190,"a3",16)+R(128,86,312,174,"a1",11)+R(150,100,268,34,"pp",4)+T(284,124,"MUSIKECKE",21,"dk","middle","mo")+R(178,148,212,72,"dk",36)+[222,346].map(function(x){ return C(x,184,27,"a2")+C(x,184,19,"dk")+many(6,function(k){ return G("rotate("+k*60+" "+x+" 184)",R(x-2.5,166,5,8,"lt")); }); }).join("")+R(262,164,44,40,"m1",3)+S("M184 260L200 228H368L384 260Z","a3")+C(230,246,5,"dk")+C(284,246,5,"dk")+C(338,246,5,"dk"); },
edutainment:function(){ return R(0,0,568,300,"a0")+S("M196 118L568 6V262Z","m0")+S("M196 118L568 40V226Z","m1",.45)+R(356,56,186,142,"pp",3,.92)+L("M449 56V198M356 127H542","sX",2,.5)+'<circle cx="449" cy="127" r="54" class="ln sX" stroke-width="4"/>'+T(449,151,"3",68,"dk","middle","mo")
  +[[92,72,46],[174,58,34]].map(function(c){ return C(c[0],c[1],c[2],"a4")+C(c[0],c[1],c[2]*.88,"a2")+many(5,function(k){ var a=k*PI*.4; return C(c[0]+c[2]*.52*Math.cos(a),c[1]+c[2]*.52*Math.sin(a),c[2]*.2,"a0"); })+C(c[0],c[1],c[2]*.12,"m3"); }).join("")+R(62,106,124,86,"a3",10)+R(72,116,72,56,"a1",6)+C(164,124,7,"m3")+R(182,102,30,36,"a4",4)+L("M124 192L78 286M124 192V286M124 192L170 286","sA",7)+R(0,284,568,16,"a1"); },
einstufung:function(){ var l=["A1","A2","B1","B2","C1","C2"]; return base(236,0)+l.map(function(t,i){ var x=54+i*78,h=34+i*31; return R(x,236-h,64,h+18,i===3?"m1":"a2",4)+R(x,236-h,64,6,i===3?"m3":"a5",2)+T(x+32,236-h+30,t,20,i===3?"ml":"lt","middle","mo"); }).join("")+L("M86 176L164 146L242 114L320 82","sM",4)+[[86,176],[164,146],[242,114]].map(function(p){ return C(p[0],p[1],6,"m3"); }).join("")+R(299,52,42,36,"lt",8)+R(305,58,30,20,"dk",4)+C(313,68,3,"a5")+C(327,68,3,"a5")+L("M320 52V40","sL",3)+C(320,37,4,"m3"); },
satzbau:function(){ var w=[["The",50,"m1",56],["router",120,"a3",92],["has",226,"m1",60],["already",300,"a3",104],["restarted.",418,"a3",122]]; return R(0,0,568,300,"a0")+many(9,function(i){ return L("M"+(20+i*66)+" 0V"+(34+i%3*18)+"l16 16V"+(120-i%2*18),"sA",2,.45)+C(36+i*66,120-i%2*18,4,"a4")+L("M"+(36+i*66)+" 184V"+(222+i%3*14)+"l-14 14V300","sA",2,.45); })+R(26,112,516,80,"a1",8)+'<rect x="26" y="112" width="516" height="80" rx="8" class="ln sA" stroke-width="2"/>'+L("M0 152H26M542 152H568","sM",5)+w.map(function(q){ return many(Math.floor(q[3]/16),function(k){ return R(q[1]+7+k*16,122,6,60,"m2"); })+R(q[1],128,q[3],48,q[2],5)+T(q[1]+q[3]/2,159,q[0],20,"lt"); }).join("")+C(284,250,24,"m3")+C(284,250,40,"m3",.18)+R(274,270,20,14,"a4",3); },
pruefung:function(){ return base(232,0)+G("rotate(-5 190 150)",R(84,28,216,244,"pp",5)+R(84,28,216,38,"a3",5)+T(192,54,"EXAM",22,"lt","middle","mo")+many(5,function(i){ return T(106,96+i*36,(i+1)+"",15,"dk","middle","mo")+many(4,function(k){ return '<circle cx="'+(138+k*40)+'" cy="'+(91+i*36)+'" r="11" class="'+(k===[1,3,0,2,-1][i]?"a4":"ln sX")+'" stroke-width="2"/>'; }); }))
  +C(424,126,82,"a3")+C(424,126,72,"dk")+many(24,function(i){ return G("rotate("+i*15+" 424 126)",R(422,60,4,i%6?7:14,i<16?"m3":"a3")); })+T(424,138,"59:59",32,"ml","middle","mo")+R(410,28,28,18,"a4",4)+G("rotate(28 330 236)",R(270,228,130,14,"m3",2)+S("M400 228l22 7-22 7Z","pp")+R(258,228,14,14,"a5",3)); },
tipptrainer:function(){ var k=["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"]; return base(120,0)+R(148,14,272,106,"a3",12)+R(160,24,248,82,"dk",8)+T(176,58,"&gt; firewall",25,"a5","start","mo")+R(352,38,14,25,"m3")+R(176,80,150,8,"a2",4)+R(176,80,104,8,"m3",4)+T(392,90,"98%",15,"ml","end","mo")+S("M56 134H512L546 288H22Z","a2")+k.map(function(r,j){ return r.split("").map(function(c,i){ var s=40+j*2,x=284-(r.length*s)/2+i*s,y=146+j*40,o=c==="F"||c==="J"; return R(x+2,y,s-4,33,o?"m3":"a4",6)+R(x+5,y+2,s-10,25,o?"m1":"a1",5)+T(n(x+s/2),y+21,c,16,o?"ml":"lt","middle","mo"); }).join(""); }).join("")+R(172,264,224,14,"a4",6); },
jeopardy:function(){ return base(238,0)+R(56,20,456,210,"a4",10)+many(5,function(i){ return R(66+i*88,30,84,34,"a3",3)+T(108+i*88,53,["LAN","SQL","CPU","DNS","GIT"][i],17,"lt","middle","mo")+many(4,function(j){ var o=i===2&&j===1; return R(66+i*88,69+j*38,84,34,o?"m3":"a1",3)+T(108+i*88,93+j*38,(j+1)*100+"",20,o?"dk":"ml","middle","mo"); }); })+[150,284,418].map(function(x,i){ return S("M"+(x-40)+" 248H"+(x+40)+"L"+(x+32)+" 300H"+(x-32)+"Z",i===1?"m1":"a3")+C(x,246,11,i===1?"m3":"a5"); }).join(""); },
gamezone:function(){ return base(206,284)+many(26,function(i){ return R((i*83+19)%560,(i*47+11)%130,2.5,2.5,"lt",0,.6); })+pix(INV,56,38,8,"a5")+pix(INV2,232,30,6,"m3")+pix(INV,430,46,7,"a4")+R(155,250,10,0.1,"a5")+R(96,204,376,70,"a3",16)+R(104,212,360,54,"a1",11)+R(170,152,9,76,"lt")+C(174,146,20,"m3")+C(168,140,6,"lt",.6)+[[290,240,"a5"],[336,232,"m3"],[382,240,"a5"],[428,232,"lt"]].map(function(b){ return C(b[0],b[1]+3,16,"dk")+C(b[0],b[1],15,b[2]); }).join(""); },
quizzone:function(){ return base(210,0)+many(24,function(i){ return G("rotate("+i*15+" 284 126)",R(281,8,6,16,i%2?"m3":"a4",3)); })+C(284,126,92,"a2")+C(284,126,82,"dk")+T(284,170,"?",122,"m3")+[["A",60,60],["B",60,140],["C",446,60],["D",446,140]].map(function(b,i){ return S("M"+b[1]+" "+(b[2]+25)+"l18-25h48l18 25-18 25h-48Z",i===2?"m1":"a3")+T(b[1]+42,b[2]+33,b[0],23,i===2?"ml":"lt"); }).join("")+R(226,262,116,24,"a3",8)+S("M242 262a42 26 0 0 1 84 0Z","m3"); },
kurse:function(){ var t=["LF1","LF5","LF9"]; return base(226,0)+R(24,18,520,34,"a1",5)+T(40,41,"SELECT COURSE",18,"a5","start","mo")+R(190,24,11,22,"m3")+t.map(function(q,i){ var x=44+i*170,y=i===1?66:80,c=i===1; return (c?R(x-7,y-7,154,162,"m3",10):"")+S("M"+x+" "+(y+6)+"q0-6 6-6h118l16 16v126q0 6-6 6h-128q-6 0-6-6Z",c?"m1":"a3")+R(x+34,y,72,48,"lt",3,.85)+R(x+76,y+7,18,33,"dk",2)+R(x+16,y+68,108,72,"pp",3)+R(x+16,y+68,108,12,c?"m3":"a5")+T(x+70,y+120,q,30,"dk","middle","mo"); }).join("")+many(3,function(i){ return R(94+i*170,262,40,8,i===1?"m3":"a3",4); }); }
};
V.show=V.quizzone;
function A(p){ return mix(p); }
css+=".gwl-v .a0{fill:"+A(6)+"}.gwl-v .a1{fill:"+A(14)+"}.gwl-v .a2{fill:"+A(27)+"}.gwl-v .a3{fill:"+A(42)+"}.gwl-v .a4{fill:"+A(68)+"}.gwl-v .a5{fill:var(--gwa)}.gwl-v .m0{fill:color-mix(in srgb,var(--gwm) 14%,var(--gwb))}.gwl-v .m1{fill:color-mix(in srgb,var(--gwm) 50%,var(--gwb))}.gwl-v .m2{fill:color-mix(in srgb,var(--gwm) 72%,var(--gwb))}.gwl-v .m3{fill:var(--gwm)}.gwl-v .ml{fill:#FFD9A3}.gwl-v .lt{fill:#E8F4F7}.gwl-v .pp{fill:#E9E4D4}.gwl-v .dk{fill:#071016}.gwl-v .ln{fill:none;stroke-linecap:round;stroke-linejoin:round}.gwl-v .sA{stroke:var(--gwa)}.gwl-v .sM{stroke:var(--gwm)}.gwl-v .sL{stroke:#E8F4F7}.gwl-v .sX{stroke:#51666f}.gwl-v text{font-family:Outfit,system-ui,sans-serif;font-weight:700}.gwl-v .mo{font-family:'IBM Plex Mono',ui-monospace,monospace;font-weight:500}";
/* ---- parts of the Gateway that are not built like the main one ---- */
var PC={
/* Kurse: one menu is enough, heading and update label share the band with the monitor; while a course is open it stays small */
kurse:"header.top .brand{display:none}.gwl-kh>.hero{max-width:1180px;padding:36px 20px 6px}.gwl-kh>.gw-updw{max-width:1180px;padding:2px 20px 24px}.gwl-kh .hero h1{color:var(--gwa);font-size:clamp(28px,5vw,44px)}@media(min-width:1001px){.gwl-kh{min-height:306px}.gwl-kh .gwl-tv{right:max(20px,calc((100% - 1140px)/2))}.gwl-kh>.hero>*{max-width:min(560px,calc(100% - 484px))}}"
 +".gwl-kh.open{min-height:0}.gwl-kh.open .gwl-tv{display:none}.gwl-kh.open>.hero>*{max-width:none}",
/* IT-Nachrichten: the paper lies in a microfilm reader */
news:"@media(min-width:760px){.sheet{margin:40px auto 76px!important;border-radius:10px;border:0!important;box-shadow:0 0 0 2px #03070a,0 0 0 16px "+mix(12,"#0c1417")+",0 0 0 17px "+mix(46,"#26343a")+",0 26px 0 0 "+mix(12,"#0c1417")+",0 30px 60px rgba(0,0,0,.6),0 0 70px color-mix(in srgb,var(--gwa) 18%,transparent)!important}.sheet::after{content:'';position:absolute;right:26px;bottom:-15px;width:22px;height:8px;border-radius:2px;background:var(--gwm);box-shadow:0 0 10px var(--gwm)}}.sheet::before{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:repeating-linear-gradient(180deg,rgba(70,50,10,.05) 0 1px,transparent 1px 3px)}.mast h1{text-shadow:none}",
/* Spielhalle: neon sign in the two Gateway colours */
arcade:"#lobby>.top h1{color:var(--gwm)!important;text-shadow:0 0 6px color-mix(in srgb,var(--gwm) 70%,transparent),0 0 34px color-mix(in srgb,var(--gwm) 55%,transparent)!important}#lobby>.top h1 span{color:var(--gwa)!important;text-shadow:0 0 6px var(--gwa),0 0 34px color-mix(in srgb,var(--gwa) 60%,transparent)!important}#show{border:0!important;border-radius:20px/17px!important;margin:12px 12px 26px;box-shadow:0 0 0 2px #03070a,0 0 0 12px "+mix(14,"#0c1417")+",0 0 0 13px "+mix(46,"#26343a")+",0 0 60px color-mix(in srgb,var(--gwa) 26%,transparent)!important}#show::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(0,0,0,.2) 0 1px,transparent 1px 3px),radial-gradient(120% 120% at 50% 50%,transparent 60%,rgba(0,0,0,.5))}",
game:":has(>#box){box-shadow:0 0 0 5px "+mix(12,"#0c1417")+",0 0 0 6px "+mix(46,"#26343a")+",0 0 40px color-mix(in srgb,var(--gwa) 16%,transparent)}",
start:".gwl-band{position:relative;isolation:isolate;overflow:hidden;height:96px;margin:20px calc(50% - 50vw) 0;border-bottom:1px solid "+mix(42)+"}.clouds{margin-top:40px!important}",
main:".gs-page>header .top{align-items:flex-end}@media(min-width:1001px){.gs-page>header .gwl-tv{right:max(16px,calc((100% - 1468px)/2))}.gs-page>header .top{display:block}.gs-page>header .top>div{max-width:min(620px,calc(100% - 484px))!important}.gs-page>header .top>.gs-btn{margin-top:18px}}"
 +".gs-pic{position:relative}.gs-pic::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,rgba(0,0,0,.2) 0 1px,transparent 1px 3px),radial-gradient(120% 130% at 50% 45%,transparent 60%,rgba(0,0,0,.45))}"
 +"#page-edutainment .ed-top{background:linear-gradient(180deg,"+mix(9)+",var(--gwb))!important}",
gen:"body:is(.built,.solo) :is(.gwl-tv,.gwl-fl){display:none}body:is(.built,.solo) .gwl-hd{min-height:0!important}@media(min-width:1001px) and (max-width:1190px){.gt-top .gwl-tv{width:372px;top:30px;right:14px}}"
};
css+=PC[part]||"";
/* Questions with program code: first line = question, further lines = code block. Takes escaped text (30 Dec 2026). */
css+="code.gwcq{display:block;white-space:pre-wrap;overflow-wrap:anywhere;margin:.55em 0 .25em;padding:10px 12px;border-left:3px solid var(--gwm,#FFA53D);border-radius:8px;background:rgba(127,155,175,.15);color:inherit;font:500 clamp(12.5px,3.35vw,16px)/1.55 ui-monospace,SFMono-Regular,Consolas,Menlo,monospace;letter-spacing:0;text-align:left;text-transform:none}";
window.GWCQ=function(h){ h=String(h); var i=h.indexOf("\n"); return i<0||!/[(=:{;]/.test(h.slice(i))?h:h.slice(0,i)+'<code class="gwcq">'+h.slice(i+1)+"</code>"; };
var st=D.createElement("style"); st.id="gwlCss"; st.dataset.nt="1"; st.textContent=css; D.head.appendChild(st);

/* ---- put pictures into the monitor ---- */
var ORD="start pool course aufgaben selbstlernen willkommen notes zusammenfassungen praesentationen durchsagen lerntools lerntipps tests arbeitsblatt mindmap road spick prompt recherche praesentieren email pruefung kurse news prompts computergeschichte gaming tutorials sprache grammar fehler lexicon phrasal phrasen linking lernpfad techclouds tipptrainer tensetrainer satzbau vocabviz einstufung chillzone edutainment gamezone quizzone show jeopardy virtual-world arcade maze hoops penalty impressum datenschutz caption discord vorleser lesetrainer dialoge zeitentafel heute hoertrainer praxislabor prompt-generator schreibtrainer".split(" ");
function tv(svg,id){ if(!svg||svg.closest(".gwl-tv")) return; var b=D.createElement("div"),s=D.createElement("div"),i=ORD.indexOf(id)+1; b.className="gwl-tv"; s.className="gwl-s"; b.setAttribute("aria-hidden","true"); svg.parentNode.insertBefore(b,svg); s.appendChild(svg); b.appendChild(s); b.insertAdjacentHTML("beforeend",'<i class="gwl-ch">CH '+(i<10?"0":"")+(i||99)+'</i><i class="gwl-led"></i>'); var h=b.closest(".page>header,header.page"); if(h) head(h,true); return b; }
function head(h,has){ if(!h) return; h.classList.add("gwl-hd"); if(has) h.classList.add("gwl-has"); if(!h.querySelector(".gwl-fl")) h.insertAdjacentHTML("beforeend",'<div class="gwl-fl" aria-hidden="true"></div>'); }
function scene(h,id){ if(h.querySelector(".gwl-tv")) return; h.insertAdjacentHTML("afterbegin",'<svg class="gwl-v" viewBox="0 0 568 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+V[id]()+'</svg>'); tv(h.querySelector(".gwl-v"),id); }
function look(){ [].forEach.call(D.querySelectorAll(".page"),function(p){ if(p.hidden||p.id.slice(0,5)!=="page-") return; var id=p.id.slice(5),h=p.querySelector("header"); if(!h) return; if(V[id]) scene(h,id); head(h,!!h.querySelector(".gwl-tv,.pt-sc")); }); }
function start(){
  D.head.appendChild(st); /* after the page's own styles */
  if(part==="main"){ look(); var mo=new MutationObserver(look); [].forEach.call(D.querySelectorAll(".page"),function(p){ mo.observe(p,{attributes:true,attributeFilter:["hidden"]}); }); }
  else if(part==="kurse"){ var q=D.getElementById("hero"); if(q){ var a=D.createElement("div"); a.className="gwl-kh"; q.parentNode.insertBefore(a,q); var u=a.nextElementSibling&&D.querySelector(".gw-updw"); a.appendChild(q); if(u) a.appendChild(u); scene(a,"kurse"); head(a); var kk=function(){ var t=q.querySelector(".kick"); a.classList.toggle("open",!!t&&t.textContent!=="Kurse"); }; kk(); new MutationObserver(kk).observe(q,{childList:true}); } }
  else if(part==="start"){ var z=D.querySelector(".hero"); if(z) z.insertAdjacentHTML("afterend",'<div class="gwl-band" aria-hidden="true"><div class="gwl-fl"></div></div>'); }
  else if(part==="gen"){ head(D.querySelector("header.page"),true); }
}
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start); else start();
window.GWLook={tv:tv,head:head,pages:V};
})();
