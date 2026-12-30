/* Durchsagen (#durchsagen): animated full-window posters the trainer shows to the group, e.g. BREAK TIME.
   One poster = one entry in POSTERS. Its id is also its direct address (#break-time). P = the chosen one.
   To add one: new entry here, its id in routeOf() in index.html, and its own picture function (art) with lvl(p,svg), p = 0 to 1 = share of the time that is over.
   em = width of the longest title word in em plus 4 percent. "quiz-poster": the address #quiz-time belongs to the quiz studio in party.js. */
(function(){
"use strict";
var root=document.getElementById("anApp"); if(!root) return;

var AGAIN={ title:["WELCOME","BACK"], em:5.15, line:"System ready. Let’s continue." }, GO={ title:["LET’S","START!"], em:3.4, line:"Everyone online? Here we go." };
var POSTERS=[
  { id:"good-morning", name:"Good Morning", title:["GOOD","MORNING!"], em:5.2, art:sun, lvl:sunLvl, mins:10, set:[5,10,15,20,30], ask:"Wann geht es los?", at:"oder Beginn um", pre:"We start at",
    lines:["Booting up …","Hello, world! Hello, everyone!","Loading coffee driver …","Checking camera and microphone …","System status: almost awake.","Nice to see you!"], back:GO },
  { id:"quiz-poster", name:"Quiz Time", title:["QUIZ","TIME!"], em:2.75, art:buzzer, lvl:glass(392,226), mins:10, set:[5,10,15,20,30], ask:"Wie lange läuft das Quiz?", at:"oder Ende um", pre:"Ends at",
    lines:["Loading questions …","Warming up the brain cells …","Read first. Then click.","No search engine. No chatbot. Just you.","Wrong answers are free lessons.","Good luck, everyone!"],
    back:{ title:["TIME’S","UP!"], em:3.25, line:"Let’s check the answers." } },
  { id:"presentation-time", name:"Presentation Time", title:["PRESENTATION","TIME!"], em:7.5, art:screen, lvl:screenLvl, mins:10, set:[5,10,15,20,30,45], ask:"Wie lange dauert die Präsentation?", at:"oder Ende um", pre:"Ends at",
    lines:["Connecting to the audience …","Microphone check: one, two, three …","Speak slowly. Breathe. Smile.","Eyes on the screen, please.","Got a question? Write it down for later.","The stage is yours!"],
    back:{ title:["THANK","YOU!"], em:3.6, line:"Big applause! Any questions?" } },
  { id:"self-study-time", name:"Self-Study Time", title:["SELF-STUDY","TIME!"], em:6.15, art:bulb, lvl:glass(380,208), mins:30, set:[10,15,20,30,45,60], ask:"Wie lange ist Selbstlernzeit?", at:"oder zurück um", pre:"Back at",
    lines:["Focus mode: on.","Downloading knowledge …","Notifications off. Brain on.","One topic at a time.","Stuck? Ask your trainer.","Small steps. Big progress."], back:AGAIN },
  { id:"break-time", name:"Break Time", title:["BREAK","TIME"], em:3.35, art:mug, lvl:glass(432,232), mins:15, set:[5,10,15,20,30,45], ask:"Wie lange ist Pause?", at:"oder zurück um", pre:"Back at",
    lines:["Recharging …","Refilling the coffee buffer …","Closing unused brain tabs …","Installing fresh energy …","Stand up. Stretch. Drink something.","Keyboard idle. Humans offline."], back:AGAIN },
  { id:"lunch-time", name:"Lunch Time", title:["LUNCH","TIME!"], em:3.45, art:pizza, lvl:pizzaLvl, mins:60, set:[20,30,45,60,90], ask:"Wie lange ist Mittagspause?", at:"oder zurück um", pre:"Back at",
    lines:["Preparing a full-stack lunch …","Hunger level: critical. Fixing it …","Adding one more topping …","Please do not feed the keyboard.","Save your work. Grab your food.","Enjoy your meal!"], back:AGAIN },
  { id:"test-time", name:"Test Time", title:["TEST","TIME!"], em:2.75, art:board, lvl:function(p,s){ on(s,"an-tick",p); }, mins:45, set:[10,15,20,30,45,60,90], ask:"Wie lange dauert der Test?", at:"oder Ende um", pre:"Ends at",
    lines:["Test mode: on.","Read every question twice.","Start with the easy questions.","Check your answers at the end.","Stay calm. You can do this.","Good luck, everyone!"],
    back:{ title:["TIME’S","UP!"], em:3.25, line:"Please hand in your test now." } },
  { id:"good-evening", name:"Good Evening", title:["GOOD","EVENING!"], em:4.8, art:moon, lvl:moonLvl, mins:10, set:[5,10,15,20,30], ask:"Wann ist Schluss?", at:"oder Ende um", pre:"We finish at",
    lines:["That’s a wrap for today.","Lessons complete. Saving your progress …","Thank you for your hard work today!","Great effort, everyone. Well done!","Closing all tabs. Logging off …","Time to relax. Enjoy your evening!"],
    back:{ title:["SEE YOU","SOON!"], em:4.15, line:"Schönen Feierabend, everyone!" } }
];
function byId(h){ for(var i=0;i<POSTERS.length;i++) if(POSTERS[i].id===h) return POSTERS[i]; return null; }
function glass(empty,full){ return function(p,s){ s.querySelector(".an-lvl").style.transform="translateY("+(empty-p*(empty-full))+"px)"; }; }   /* rising liquid */
var SITE="https://englischtraineronline.github.io/itenglish/gateway/";
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- picture: a sleepy glass mug that recharges on a circuit board ---------- */
function traces(){
  var s="",p="",n=0,FAR=2600;
  [0,90,180,270].forEach(function(rot){
    for(var k=-4;k<=4;k++){
      var a=Math.abs(k), y=k*40, run=248+(4-a)*26, sh=k*44, x2=run+Math.abs(sh);
      var d="M"+(k%3===0&&a?x2+330+a*70:FAR)+" "+(y+sh)+" H"+x2+" L"+run+" "+y+" H200";
      var g='transform="translate(300 300) rotate('+rot+')"';
      s+='<path class="an-tr" d="'+d+'" '+g+'/>';
      s+='<rect class="an-pin" x="198" y="'+(y-7)+'" width="20" height="14" rx="3" '+g+'/>';
      if(k%3===0&&a) s+='<circle class="an-via" cx="'+(x2+330+a*70)+'" cy="'+(y+sh)+'" r="11" '+g+'/>';
      else if((k+4+rot/90)%2===0){ n++; p+='<path class="an-pu" pathLength="1000" d="'+d+'" '+g+' style="animation-duration:'+(6+n%5*1.3)+'s;animation-delay:-'+(n*1.7%9)+'s"/>'; }
    }
  });
  return s+p;
}
function wave(y,amp,shift){ var d="M"+(-240+shift)+" "+y,i; for(i=0;i<8;i++) d+=" q30 "+(-amp)+" 60 0 t60 0"; return d+" V800 H-300 Z"; }
function mug(){
  var bits="",i;
  for(i=0;i<9;i++) bits+='<text class="an-bit" x="'+(205+(i*67)%165)+'" y="185" style="animation-delay:-'+(i*.83).toFixed(2)+'s;--dx:'+((i%3-1)*26)+'px">'+(i*7%3?1:0)+'</text>';
  var bub=""; for(i=0;i<6;i++) bub+='<circle class="an-bub" cx="'+(205+(i*53)%160)+'" cy="440" r="'+(3+i%3*2)+'" style="animation-delay:-'+(i*.9)+'s"/>';
  return '<svg class="an-svg" viewBox="0 0 600 600" aria-hidden="true">'+
  '<defs><linearGradient id="anLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#19CBE3"/><stop offset=".55" stop-color="#00859A"/><stop offset="1" stop-color="#04505E"/></linearGradient>'+
  '<linearGradient id="anPl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C2B39"/><stop offset="1" stop-color="#0E1720"/></linearGradient>'+
  '<clipPath id="anIn"><path d="M180 214 L189 414 Q191 440 218 440 H352 Q379 440 381 414 L390 214 Z"/></clipPath></defs>'+
  traces()+
  '<rect x="100" y="100" width="400" height="400" rx="26" fill="url(#anPl)" stroke="#2E4456" stroke-width="3"/>'+
  '<rect x="122" y="122" width="356" height="356" rx="14" fill="none" stroke="#243443" stroke-width="2"/>'+
  '<circle class="an-led" cx="146" cy="146" r="7"/><text class="an-etch" x="462" y="151">COFFEE CORE</text>'+
  '<g class="an-steam" fill="none" stroke-linecap="round"><path d="M235 178 C205 140 265 112 235 70 S255 6 232 -34"/><path d="M285 170 C315 128 255 98 287 52 S262 -20 290 -66"/><path d="M335 178 C305 140 365 112 335 70 S355 6 332 -34"/></g>'+bits+
  '<g class="an-mug"><ellipse cx="288" cy="456" rx="138" ry="10" fill="#05090D" opacity=".7"/>'+
  '<path d="M398 256 C486 238 492 388 388 384" fill="none" stroke="#A9DDE6" stroke-width="22" stroke-linecap="round"/><path d="M398 256 C486 238 492 388 388 384" fill="none" stroke="#22414E" stroke-width="13" stroke-linecap="round"/>'+
  '<path d="M165 202 L175 416 Q178 454 218 454 H352 Q392 454 395 416 L405 202 Z" fill="#13232F" stroke="#A9DDE6" stroke-width="5" stroke-linejoin="round"/>'+
  '<g clip-path="url(#anIn)"><g class="an-lvl"><path class="an-w2" d="'+wave(0,16,-40)+'" fill="#0A6B7B"/><path class="an-w1" d="'+wave(6,14,0)+'" fill="url(#anLiq)"/></g>'+bub+'</g>'+
  '<path d="M194 226 L201 392" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".28"/>'+
  '<ellipse cx="285" cy="202" rx="120" ry="13" fill="#0B141C" stroke="#A9DDE6" stroke-width="5"/>'+
  '<g class="an-shut" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M226 326 q18 16 36 0"/><path d="M312 326 q18 16 36 0"/><path d="M276 358 q11 9 22 0"/></g>'+
  '<g class="an-open"><g fill="#fff"><ellipse cx="244" cy="326" rx="13" ry="17"/><ellipse cx="330" cy="326" rx="13" ry="17"/></g><g fill="#031E24"><circle cx="246" cy="328" r="7"/><circle cx="332" cy="328" r="7"/></g><path d="M264 356 q23 26 46 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></g>'+
  '</g></svg>';
}

/* ---------- pictures of the other posters: same chip and circuit board, another character on it ---------- */
/* colours: x1 accent, x2 dark accent, x3 light line, x4 second colour, x5 third colour of the chosen design (see CSS) */
function face(x,y,k){                                       /* k: "up" awake, "joy" big smile, "calm" eyes closed */
  if(k==="calm") return '<g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M'+(x-61)+' '+y+' q18 16 36 0"/><path d="M'+(x+25)+' '+y+' q18 16 36 0"/><path d="M'+(x-11)+' '+(y+30)+' q11 9 22 0"/></g>';
  return '<g class="an-eyes"><g fill="#fff"><ellipse cx="'+(x-43)+'" cy="'+y+'" rx="13" ry="17"/><ellipse cx="'+(x+43)+'" cy="'+y+'" rx="13" ry="17"/></g><g fill="#031E24"><circle cx="'+(x-41)+'" cy="'+(y+2)+'" r="7"/><circle cx="'+(x+45)+'" cy="'+(y+2)+'" r="7"/></g></g>'+
    (k==="joy"?'<path d="M'+(x-25)+' '+(y+26)+' h50 q-4 30 -25 30 t-25 -30 Z" fill="#fff"/>':'<path d="M'+(x-16)+' '+(y+30)+' q16 15 32 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>');
}
function faces(x,y,k){ return '<g class="an-shut">'+face(x,y,k)+'</g><g class="an-open">'+face(x,y,"joy")+'</g>'; }
function chip(label,glyphs,clip,body){
  var bits="",i;
  for(i=0;i<9;i++) bits+='<text class="an-bit" x="'+(190+(i*67)%205)+'" y="185" style="animation-delay:-'+(i*.83).toFixed(2)+'s;--dx:'+((i%3-1)*26)+'px">'+glyphs[i%glyphs.length]+'</text>';
  return '<svg class="an-svg" viewBox="0 0 600 600" aria-hidden="true"><defs><linearGradient id="anLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#19CBE3"/><stop offset=".55" stop-color="#00859A"/><stop offset="1" stop-color="#04505E"/></linearGradient>'+
  '<linearGradient id="anPl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C2B39"/><stop offset="1" stop-color="#0E1720"/></linearGradient><clipPath id="anIn">'+clip+'</clipPath></defs>'+traces()+
  '<rect x="100" y="100" width="400" height="400" rx="26" fill="url(#anPl)" stroke="#2E4456" stroke-width="3"/><rect x="122" y="122" width="356" height="356" rx="14" fill="none" stroke="#243443" stroke-width="2"/>'+
  (typeof body==="string"?bits+body:body[0]+bits+body[1])+
  '<circle class="an-led" cx="146" cy="146" r="7"/><text class="an-etch" x="462" y="151">'+label+'</text></svg>';
}
var SHADOW='<ellipse cx="290" cy="458" rx="140" ry="10" fill="#05090D" opacity=".7"/>', FRAME='<rect x="123" y="123" width="354" height="354" rx="13"/>';
function liquid(x0,x1){ var b="",i; for(i=0;i<6;i++) b+='<circle class="an-bub" cx="'+(x0+(i*53)%(x1-x0))+'" cy="395" r="'+(3+i%3*2)+'" style="animation-delay:-'+(i*.9)+'s"/>'; return '<g clip-path="url(#anIn)"><g class="an-lvl"><path class="an-w2" d="'+wave(0,16,-40)+'" fill="#0A6B7B"/><path class="an-w1" d="'+wave(6,14,0)+'" fill="url(#anLiq)"/></g>'+b+'</g>'; }
function on(s,c,p){ var l=s.querySelectorAll("."+c),i; for(i=0;i<l.length;i++) l[i].classList.toggle("on",p>=(i+.6)/l.length); return l; }

/* quiz: a glass buzzer that fills up; question marks float above it */
function buzzer(){
  var q=[[205,176,60],[290,142,88],[350,184,54]].map(function(a,i){ return '<text class="an-fl an-big" x="'+a[0]+'" y="'+a[1]+'" font-size="'+a[2]+'" style="fill:var(--x'+[1,5,4][i]+');animation-delay:-'+i*1.1+'s">?</text>'; }).join("");
  var l=["A","B","C","D"].map(function(t,i){ var x=194+i*64; return '<g class="an-lamp" style="animation-delay:'+(i*.7-2.8)+'s"><circle cx="'+x+'" cy="428" r="19" style="fill:var(--x'+[1,4,3,5][i]+')"/><text class="an-big" x="'+x+'" y="436" font-size="23" fill="#031E24">'+t+'</text></g>'; }).join("");
  return chip("QUIZ CORE",["?","1","!","0"],'<path d="M192 392 V318 A98 98 0 0 1 388 318 V392 Z"/>',q+SHADOW+'<g class="an-mug"><path d="M182 398 V318 A108 108 0 0 1 398 318 V398 Z" fill="#13232F" stroke="var(--x3)" stroke-width="5"/>'+liquid(205,375)+
  '<path d="M206 330 A86 86 0 0 1 246 243" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".28"/>'+faces(290,322,"up")+'</g><rect x="156" y="398" width="268" height="60" rx="18" fill="#13232F" stroke="var(--x3)" stroke-width="5"/>'+l);
}
/* lunch: a slice of pizza; one topping after the other lands on it */
function pizza(){
  var pep=function(x,y,r){ return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#D8452E" stroke="#A92F1E" stroke-width="4"/><g fill="#F58A6E"><circle cx="'+(x-r*.35)+'" cy="'+(y-r*.3)+'" r="3"/><circle cx="'+(x+r*.35)+'" cy="'+(y+r*.05)+'" r="2.5"/><circle cx="'+(x-r*.1)+'" cy="'+(y+r*.45)+'" r="2.5"/></g>'; },
    leaf=function(x,y,a){ return '<g transform="translate('+x+' '+y+') rotate('+a+')"><path d="M-23 0 Q-6 -17 23 0 Q-6 17 -23 0 Z" fill="#2F9E55" stroke="#1C6B38" stroke-width="3" stroke-linejoin="round"/><path d="M-15 0 H13" stroke="#BDF0C8" stroke-width="2.5" stroke-linecap="round"/></g>'; },
    olive=function(x,y){ return '<circle cx="'+x+'" cy="'+y+'" r="8" fill="none" stroke="#26333B" stroke-width="7"/>'; };
  var cheese="color-mix(in srgb,var(--x5) 78%,#ffb52e)", crust="color-mix(in srgb,var(--x5) 38%,#b9622a)", edge="#8A4520";
  var top=[pep(205,267,18)+pep(290,378,20),leaf(290,250,-8),pep(375,267,18),olive(240,338)+olive(340,338),leaf(290,418,78)].map(function(t){ return '<g class="an-lay">'+t+'</g>'; }).join("");
  return chip("SLICE CORE",["1","0"],FRAME,'<g class="an-steam" fill="none" stroke-linecap="round"><path d="M235 178 C205 140 265 112 235 70 S255 6 232 -34"/><path d="M285 170 C315 128 255 98 287 52 S262 -20 290 -66"/><path d="M335 178 C305 140 365 112 335 70 S355 6 332 -34"/></g><ellipse cx="290" cy="462" rx="74" ry="8" fill="#05090D" opacity=".7"/>'+
  '<g class="an-mug"><path d="M150 240 Q290 196 430 240 L304 450 Q290 470 276 450 Z" style="fill:'+crust+'" stroke="'+edge+'" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M164 240 Q290 200 416 240 L386 290 V326 a9 9 0 0 1 -18 0 V318 L352 346 V384 a8 8 0 0 1 -16 0 V374 L299 438 Q290 450 281 438 L228 348 V370 a8 8 0 0 1 -16 0 V322 Z" style="fill:'+cheese+'"/>'+
  '<g fill="none" stroke-linecap="round"><path d="M154 230 Q290 184 426 230" stroke="'+edge+'" stroke-width="50"/><path d="M154 230 Q290 184 426 230" stroke-width="40" style="stroke:'+crust+'"/><path d="M160 219 Q222 199 276 197" stroke="#fff" stroke-width="8" opacity=".35"/></g>'+
  top+'<g class="an-dk">'+faces(290,296,"calm").replace('stroke="#fff"','stroke="#0A2630"')+'</g></g>');
}
function pizzaLvl(p,s){ var l=s.querySelectorAll(".an-lay"),n=Math.min(5,Math.floor(p*5+.4)),i; for(i=0;i<l.length;i++) l[i].classList.toggle("on",i<n); }
/* presentation: a screen with a growing chart, a microphone and speech bubbles */
function screen(){
  var b=[34,56,48,84].map(function(h,i){ return '<rect class="an-bar" data-h="1" x="'+(318+i*23)+'" y="'+(344-h)+'" width="16" height="'+h+'" rx="4" style="fill:var(--x'+[2,1,4,5][i]+')"/>'; }).join("");
  var bub=function(x,y,w,t,c,d){ return '<g class="an-fl" style="animation-delay:'+d+'s"><path d="M'+x+' '+y+' h'+w+' q14 0 14 14 v26 q0 14 -14 14 h'+(-w+34)+' l-22 20 v-20 h-12 q-14 0 -14 -14 v-26 q0 -14 14 -14 Z" fill="#13232F" style="stroke:'+c+'" stroke-width="5" stroke-linejoin="round"/><text class="an-big" x="'+(x+w/2)+'" y="'+(y+36)+'" font-size="28" style="fill:'+c+'">'+t+'</text></g>'; };
  return chip("STAGE CORE",["1","0","!","?"],FRAME,bub(182,58,62,"Hello","var(--x3)",0)+bub(322,38,74,"Q &amp; A","var(--x5)",-1.7)+'<ellipse cx="290" cy="462" rx="160" ry="10" fill="#05090D" opacity=".7"/>'+
  '<g fill="none" stroke="var(--x3)" stroke-width="8" stroke-linecap="round"><path d="M280 380 V424 L222 460 M280 424 L338 460"/></g><g class="an-mug"><rect x="146" y="190" width="274" height="188" rx="12" fill="#13232F" stroke="var(--x3)" stroke-width="5"/><rect x="134" y="176" width="298" height="20" rx="10" style="fill:var(--x2)" stroke="var(--x3)" stroke-width="5"/>'+
  '<path d="M170 224 h92 M170 242 h56" stroke="var(--x3)" stroke-width="7" stroke-linecap="round" opacity=".45"/><path d="M310 350 H414" stroke="var(--x3)" stroke-width="5" stroke-linecap="round" opacity=".6"/>'+b+faces(228,296,"up")+'</g>'+
  '<g fill="none" stroke-linecap="round"><path d="M446 352 V456 M416 460 H476" stroke="var(--x3)" stroke-width="8"/><g class="an-snd" stroke-width="6" style="stroke:var(--x1)"><path d="M478 292 q14 20 0 40"/><path d="M494 280 q22 32 0 64"/></g></g><rect x="426" y="276" width="40" height="66" rx="20" style="fill:var(--x1)" stroke="var(--x3)" stroke-width="5"/><path d="M428 300 h36 M428 316 h36" stroke="#031E24" stroke-width="4" opacity=".6"/>');
}
function screenLvl(p,s){ [].forEach.call(s.querySelectorAll(".an-bar"),function(b,i){ b.style.transform="scaleY("+Math.max(.12,Math.min(1,p*1.6-i*.2)).toFixed(3)+")"; }); }
/* self-study: a light bulb with headphones on an open book; it fills up with ideas */
function bulb(){
  var r="",i,a; for(i=0;i<7;i++){ a=(-90+(i-3)*27)*Math.PI/180; r+='<path d="M'+(290+120*Math.cos(a)).toFixed(1)+' '+(284+120*Math.sin(a)).toFixed(1)+' L'+(290+139*Math.cos(a)).toFixed(1)+' '+(284+139*Math.sin(a)).toFixed(1)+'" style="animation-delay:'+(i*.25-2)+'s"/>'; }
  return chip("FOCUS CORE",["a","{","b","}","c","?","1","=","0"],'<path d="M254 380 C254 352 208 336 208 282 A82 82 0 0 1 372 282 C372 336 326 352 326 380 Z"/>','<g class="an-ray" fill="none" stroke-width="9" stroke-linecap="round" style="stroke:var(--x5)">'+r+'</g>'+SHADOW+
  '<path d="M290 452 Q226 414 142 430 V398 Q230 384 290 420 Q350 384 438 398 V430 Q354 414 290 452 Z" style="fill:var(--x2)" stroke="var(--x3)" stroke-width="5" stroke-linejoin="round"/><path d="M290 422 V450 M170 410 q56 -6 98 12 M410 410 q-56 -6 -98 12" fill="none" stroke="var(--x3)" stroke-width="5" stroke-linecap="round" opacity=".7"/>'+
  '<g class="an-mug"><path d="M246 384 C246 356 198 340 198 282 A92 92 0 0 1 382 282 C382 340 334 356 334 384 Z" fill="#13232F" stroke="var(--x3)" stroke-width="5" stroke-linejoin="round"/>'+liquid(225,355)+'<path d="M222 292 A70 70 0 0 1 254 222" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".28"/>'+faces(290,286,"up")+
  '<rect x="248" y="384" width="84" height="30" rx="8" fill="#13232F" stroke="var(--x3)" stroke-width="5"/><path d="M252 399 h76" stroke="var(--x3)" stroke-width="5"/>'+
  '<path d="M186 284 A104 108 0 0 1 394 284" fill="none" stroke-width="13" style="stroke:var(--x4)"/><g style="fill:var(--x4)" stroke="#0E1720" stroke-width="4"><rect x="168" y="256" width="36" height="66" rx="16"/><rect x="376" y="256" width="36" height="66" rx="16"/></g></g>');
}
/* test: a clipboard; the check marks appear one after the other */
function board(){
  var r=[308,342,376,410].map(function(y,i){ return '<rect x="196" y="'+y+'" width="24" height="24" rx="6" fill="#0B141C" stroke="var(--x3)" stroke-width="4"/><path d="M238 '+(y+12)+' h'+[118,92,126,78][i]+'" stroke="var(--x3)" stroke-width="7" stroke-linecap="round" opacity=".45"/><path class="an-tick" d="M200 '+(y+10)+' l9 11 l18 -25" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--x4)"/>'; }).join("");
  return chip("TEST CORE",["A","B","C","D","1","0"],FRAME,SHADOW+'<g class="an-mug"><rect x="168" y="172" width="226" height="284" rx="20" style="fill:var(--x2)" stroke="var(--x3)" stroke-width="5"/><rect x="182" y="194" width="198" height="250" rx="10" fill="#13232F"/><path d="M234 190 q0 -18 18 -18 h8 a21 21 0 0 1 42 0 h8 q18 0 18 18 v14 h-94 Z" style="fill:var(--x1)" stroke="var(--x3)" stroke-width="5" stroke-linejoin="round"/>'+faces(281,242,"up")+r+'</g>'+
  '<g transform="translate(372 418) rotate(32)"><g class="an-pen"><path d="M0 0 L-14 -34 V-176 H14 V-34 Z" style="fill:var(--x5)" stroke="#0E1720" stroke-width="4" stroke-linejoin="round"/><path d="M0 0 L-14 -34 H14 Z" fill="#F4E3C8"/><path d="M0 0 L-5 -13 H5 Z" fill="#0A0F14"/><path d="M-14 -152 H14 V-164 H-14 Z" fill="#C9D6DE"/><path d="M-14 -164 H14 V-180 Q14 -192 0 -192 T-14 -180 Z" fill="#FF7A66"/><path d="M0 -38 V-150" stroke="#0E1720" stroke-width="3" opacity=".35"/></g></g>');
}
/* morning: the sun rises behind the hills */
function sun(){
  var r="",i; for(i=0;i<12;i++) r+='<path d="M0 -102 V-'+(i%2?124:138)+'" transform="rotate('+i*30+')"/>';
  var cl=function(x,y,s,d){ return '<path class="an-cl" style="animation-delay:'+d+'s" transform="translate('+x+' '+y+') scale('+s+')" d="M0 0 h92 a20 20 0 0 0 0 -40 a34 34 0 0 0 -62 -14 a27 27 0 0 0 -36 20 a17 17 0 0 0 6 34 Z" fill="#DFF6FA"/>'; };
  return chip("BOOT 07:59",["1","0"],FRAME,['<g clip-path="url(#anIn)"><rect class="an-sky" x="122" y="122" width="356" height="356"/><g class="an-lvl"><circle r="150" style="fill:var(--x5)" opacity=".13"/><circle r="112" style="fill:var(--x5)" opacity=".16"/><g class="an-spin" fill="none" stroke-width="12" stroke-linecap="round" style="stroke:var(--x5)">'+r+'</g><circle r="86" style="fill:color-mix(in srgb,var(--x5) 70%,#ff9a3c)" stroke="#FFF3D0" stroke-width="5"/>'+faces(0,-14,"up")+'</g></g>',
  '<g clip-path="url(#anIn)"><g opacity=".8">'+cl(132,232,.8,0)+cl(388,212,.7,-5)+'</g><path d="M100 408 Q180 352 268 400 T500 372 V500 H100 Z" style="fill:var(--x2)"/><path d="M100 440 Q220 392 330 432 T500 420 V500 H100 Z" style="fill:color-mix(in srgb,var(--x2) 45%,#0A0F14)"/><g fill="none" stroke="var(--x3)" stroke-width="4" opacity=".55"><path d="M122 462 H190 L206 446 H262 M478 456 H420 L404 440 H352"/></g><circle cx="268" cy="446" r="6" fill="none" stroke="var(--x3)" stroke-width="4"/><circle cx="346" cy="440" r="6" fill="none" stroke="var(--x3)" stroke-width="4"/></g>']);
}
function sunLvl(p,s){ s.querySelector(".an-lvl").style.transform="translate(292px,"+(384-p*106)+"px)"; }
/* evening: the moon over a city; the windows light up one after the other */
function moon(){
  var st="",i,B=[[122,372,56],[178,338,48],[226,390,54],[280,356,50],[330,398,50],[380,344,46],[426,376,52]],b="",w=[];
  for(i=0;i<16;i++) st+='<circle class="an-star" cx="'+(138+(i*97)%330)+'" cy="'+(170+(i*61)%170)+'" r="'+(2+i%3)+'" style="animation-delay:-'+(i*.7).toFixed(1)+'s"/>';
  B.forEach(function(a,k){ b+='<rect x="'+a[0]+'" y="'+a[1]+'" width="'+a[2]+'" height="140" style="fill:color-mix(in srgb,var(--x2) '+(k%2?34:22)+'%,#0A0F14)" stroke="var(--x3)" stroke-width="2.5" stroke-opacity=".45"/>'; for(var y=a[1]+14;y<462;y+=24) for(var x=a[0]+9;x<a[0]+a[2]-14;x+=17) w.push([x,y]); });
  w=w.map(function(v,k){ return [(k*37)%101,v]; }).sort(function(m,n){ return m[0]-n[0]; }).map(function(v){ return '<rect class="an-win" x="'+v[1][0]+'" y="'+v[1][1]+'" width="10" height="13" rx="2"/>'; }).join("");
  return chip("NIGHT MODE",["1","0"],FRAME,['<g clip-path="url(#anIn)"><rect class="an-sky n" x="122" y="122" width="356" height="356"/><g fill="#fff">'+st+'</g><g class="an-lvl"><circle r="124" style="fill:var(--x3)" opacity=".1"/><circle r="102" style="fill:var(--x3)" opacity=".13"/><circle r="84" style="fill:color-mix(in srgb,var(--x3) 55%,#5f7f90)"/><path d="M-30 -78 A84 84 0 1 0 78 30 A92 92 0 0 1 -30 -78 Z" style="fill:var(--x3)"/><g fill="#0A0F14" opacity=".16"><circle cx="-52" cy="34" r="11"/><circle cx="8" cy="62" r="8"/><circle cx="34" cy="-54" r="10"/><circle cx="-14" cy="-60" r="6"/></g><g class="an-dk">'+faces(0,-10,"up")+'</g></g></g>',
  '<g clip-path="url(#anIn)">'+b+w+'<path d="M203 338 V312 M403 344 V322" stroke="var(--x3)" stroke-width="4"/><circle class="an-led" cx="203" cy="310" r="5"/><circle class="an-led" cx="403" cy="320" r="5"/></g>']);
}
function moonLvl(p,s){ on(s,"an-win",p*.8); s.querySelector(".an-lvl").style.transform="translate(296px,"+(268-p*22)+"px)"; }

/* ---------- styles ---------- */
var css=document.createElement("style"); css.textContent=
'.an-gen{margin-top:24px;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:start;padding:18px;background:var(--surface);border:1px solid var(--line);border-radius:16px}'+
'.an-pick{grid-column:1/-1;margin:0!important}'+
'.an-view{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;border:1px solid var(--line);background:#0A0F14}'+
'.an-view>button{position:absolute;inset:0;width:100%;border:0;background:none;cursor:pointer;z-index:3}'+
'.an-gen>div>h2{font:600 24px/1.2 var(--display);margin:0 0 6px}.an-gen>div:not(.an-view) p{margin:0 0 14px;color:var(--muted)}'+
'.an-gen fieldset{border:0;margin:0 0 16px;padding:0;min-width:0}.an-gen legend{padding:0;margin-bottom:8px;font-weight:600}'+
'.an-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'+
'.an-b{min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 15px var(--body);cursor:pointer}'+
'.an-b:hover{border-color:var(--accent)}.an-b[aria-pressed=true]{border-color:var(--accent);background:#0d3a45}'+
'.an-b.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}.an-b.go:hover{background:#27c8de}'+
'.an-gen label{display:flex;align-items:center;gap:10px;margin-top:10px;color:var(--muted)}.an-gen input{min-height:44px;padding:8px 10px;font:500 16px var(--body);color:var(--text);background:var(--surface2);border:1px solid var(--line);border-radius:10px;color-scheme:dark}'+
'.an-link{margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}.an-link code{display:block;margin:0 0 10px;font:500 13px/1.5 var(--mono);color:var(--accent);overflow-wrap:anywhere}'+
'@media(max-width:860px){.an-gen{grid-template-columns:minmax(0,1fr)}}'+
/* poster */
'.an-full{position:fixed;inset:0;z-index:99990;background:#0A0F14}.an-full.idle{cursor:none}'+
'.an-po{position:absolute;inset:0;overflow:hidden;container-type:size;background:radial-gradient(circle at 50% 45%,#12303c 0,#0A0F14 68%);color:#E8F0F5;user-select:none}'+
'.an-in{position:absolute;inset:0;display:grid;padding:5cqh 5cqw;gap:2cqh 3cqw;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;text-align:center}'+
'.an-in:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,#0A0F14d9 0,#0A0F14b3 26%,transparent 38%,transparent 78%,#0A0F14cc 90%)}'+
'.an-h,.an-tx{position:relative;z-index:2}'+
'.an-h{margin:0;font:700 min(calc(90cqw/var(--em)),19cqh)/.88 var(--display);letter-spacing:-.02em;color:#fff}.an-h span{display:block}.an-h span+span{color:#00B2CA}'+
'.an-art{width:100%;height:100%;min-height:0;display:flex;justify-content:center}.an-svg{height:100%;max-width:100%;overflow:visible}'+
'.an-line{margin:0;min-height:1.4em;font:500 clamp(9px,min(3.6cqw,2.7cqh),40px)/1.4 var(--mono);color:#9fd9e3}.an-line:after{content:"";display:inline-block;width:.55em;height:1.05em;margin-left:.2em;vertical-align:-.16em;background:#00B2CA;animation:anBl 1.1s steps(2,jump-none) infinite}'+
'.an-time{margin:1.6cqh 0 0;font:600 min(8.5cqw,6cqh)/1.15 var(--display)}.an-time[hidden]{display:none}.an-time b{font-weight:700;color:#fff}.an-time span[hidden]{display:none!important}.an-time span{display:block;font:500 min(5.5cqw,3.9cqh)/1.3 var(--mono);color:#00B2CA;font-variant-numeric:tabular-nums}'+
'@container (min-aspect-ratio:1/1){.an-in:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,#0A0F14e0 0,#0A0F14c4 40%,transparent 54%)}.an-in{grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr);justify-items:start;text-align:left;padding:6cqh 5cqw;gap:3.5cqh 3cqw}'+
'.an-h{align-self:end;font-size:min(calc(47cqw/var(--em)),23.5cqh)}.an-tx{align-self:start}.an-art{grid-column:2;grid-row:1/3;align-items:center}.an-svg{height:auto;width:100%;max-height:78cqh;margin-top:9cqh}'+
'.an-line{font-size:clamp(8px,min(1.95cqw,3.8cqh),40px)}.an-time{font-size:min(4.6cqw,8.5cqh);margin-top:2.5cqh}.an-time span{font-size:min(3cqw,5.6cqh)}}'+
/* picture */
'.an-tr{fill:none;stroke:#17404d;stroke-width:4;stroke-linejoin:round}.an-pin{fill:#5f8593}.an-via{fill:#0A0F14;stroke:#1d5362;stroke-width:5}'+
'.an-pu{fill:none;stroke:#3fe0f5;stroke-width:5;stroke-linecap:round;stroke-dasharray:22 1200;stroke-dashoffset:22;animation:anPu 8s linear infinite}@keyframes anPu{to{stroke-dashoffset:-1000}}'+
'.an-led{fill:#3DDC97;animation:anLed 3.4s ease-in-out infinite}@keyframes anLed{50%{opacity:.2}}'+
'.an-etch{font:500 14px var(--mono);fill:#5f7f90;text-anchor:end;letter-spacing:.12em}'+
'.an-steam path{stroke:#BDEFF7;stroke-width:15;opacity:.5;stroke-dasharray:132 38;animation:anSt 5s linear infinite}.an-steam path:nth-child(2){animation-duration:6.5s;opacity:.65}.an-steam path:nth-child(3){animation-duration:5.8s}@keyframes anSt{to{stroke-dashoffset:-170}}'+
'.an-bit{font:500 24px var(--mono);fill:#3fe0f5;opacity:0;animation:anBit 7.5s linear infinite}@keyframes anBit{0%{opacity:0;transform:translate(0,0)}15%{opacity:.95}70%{opacity:.6}100%{opacity:0;transform:translate(var(--dx),-240px)}}'+
'.an-mug{transform-origin:288px 454px;animation:anBr 4.6s ease-in-out infinite}@keyframes anBr{50%{transform:scale(1.018,1.035)}}'+
'.an-lvl{transition:transform 1.2s ease}.an-w1{animation:anW 3.6s linear infinite}.an-w2{animation:anW 5.4s linear infinite reverse}@keyframes anW{to{transform:translateX(120px)}}'+
'.an-bub{fill:#BDEFF7;opacity:0;animation:anBu 5.4s ease-in infinite}@keyframes anBu{20%{opacity:.55}60%{opacity:0;transform:translateY(-110px)}100%{opacity:0}}'+
'.an-open{display:none}.an-po.back .an-open{display:inline}.an-po.back .an-shut{display:none}.an-po.back .an-mug{animation-duration:1.4s}'+
'@keyframes anBl{0%{opacity:1}100%{opacity:0}}'+
/* the other pictures; the colours follow the chosen design in the full window (--th-…, lesson-themes.js) */
'.an-po{--x1:#00B2CA;--x2:#00859A;--x3:#A9DDE6;--x4:#3DDC97;--x5:#FFC857}.an-full .an-po{--x1:var(--th-a,#00B2CA);--x2:var(--th-b,#00859A);--x3:color-mix(in srgb,var(--th-hi,#A9DDE6) 70%,#fff);--x4:var(--th-c,#3DDC97);--x5:var(--th-s,#FFC857)}'+
'.an-big{font-family:var(--display);font-weight:700;text-anchor:middle}'+
'.an-fl{animation:anFl 4.4s ease-in-out infinite}@keyframes anFl{50%{transform:translateY(-16px)}}'+
'.an-eyes{transform-box:fill-box;transform-origin:center;animation:anEy 5.2s linear infinite}@keyframes anEy{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}'+
'.an-lamp{animation:anLa 2.8s linear infinite}@keyframes anLa{0%,24%{opacity:1}30%,95%{opacity:.38}}'+
'.an-lay,.an-tick,.an-win{opacity:0;transition:opacity .6s,transform .6s cubic-bezier(.3,1.5,.6,1)}.an-lay{transform:translateY(-46px)}.an-tick{transform-box:fill-box;transform-origin:center;transform:scale(.3)}.an-lay.on,.an-tick.on{opacity:1;transform:none}.an-win{opacity:.13;fill:var(--x5)}.an-win.on{opacity:.95}'+
'.an-bar{transform-box:fill-box;transform-origin:50% 100%;transition:transform 1.2s ease}'+
'.an-snd path{animation:anSn 1.8s ease-out infinite}.an-snd path+path{animation-delay:.3s}@keyframes anSn{0%,100%{opacity:.15}35%{opacity:1}}'+
'.an-ray path{animation:anRa 2.6s ease-in-out infinite}@keyframes anRa{50%{opacity:.25}}'+
'.an-pen{animation:anPe 1.5s ease-in-out infinite}@keyframes anPe{25%{transform:translate(-7px,-5px)}50%{transform:translate(5px,-2px)}75%{transform:translate(-3px,-7px)}}'+
'.an-spin{animation:anSp 60s linear infinite}@keyframes anSp{to{transform:rotate(360deg)}}.an-cl{animation:anCl 14s ease-in-out infinite alternate}@keyframes anCl{to{translate:34px 0}}'+
'.an-star{animation:anLed 3.4s ease-in-out infinite}.an-sky{fill:color-mix(in srgb,var(--x1) 34%,#0A0F14)}.an-sky.n{fill:color-mix(in srgb,var(--x2) 22%,#080c16)}'+
'.an-dk path[fill="#fff"]{fill:#0A2630}.an-dk path[stroke="#fff"]{stroke:#0A2630}'+
/* controls on the poster */
'.an-ctl{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;width:max-content;max-width:calc(100% - 20px);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:8px;background:#0A0F14ee;border:1px solid #2E4456;border-radius:14px;transition:opacity .3s}'+
'.an-ctl .an-b{padding:8px 11px;font-size:14px}.an-full.idle .an-ctl:not(:focus-within){opacity:0;pointer-events:none}'+
'@media(prefers-reduced-motion:reduce){.an-po *,.an-po *:after{animation:none!important;transition:none!important}.an-pu{display:none}.an-bit:nth-of-type(3n){opacity:.7;transform:translateY(-120px)}}';
document.head.appendChild(css);

/* ---------- state ---------- */
var P=byId(location.hash.slice(1)), end=0, start=0, isBack=null, li=0, tick=0, typer=0, box=null, idleT=0;
try{ var o=JSON.parse(localStorage.getItem("anRun1")||"null"); if(o&&byId(o.id)&&(!P||o.id===P.id)&&o.end>Date.now()&&o.end-Date.now()<864e5){ P=byId(o.id); end=o.end; start=o.start; } }catch(e){}
P=P||byId("break-time");
var sel=P.mins, clock="";                                  /* choice on the page: minutes, or a clock time */
function keep(){ try{ if(end) localStorage.setItem("anRun1",JSON.stringify({id:P.id,start:start,end:end})); else localStorage.removeItem("anRun1"); }catch(e){} }
function two(n){ return (n<10?"0":"")+n; }
function hm(t){ var d=new Date(t); return two(d.getHours())+":"+two(d.getMinutes()); }
/* The lesson timer (lesson-timer.js) and the poster share one clock, also while the bar is hidden (it shows only for the mouse unless locked): a break length chosen here
   is set there, and every change made there (more or fewer minutes, pause) moves "Back at" and the filling of the mug. */
var LT=function(){ var t=window.LessonTimer; return t&&(t.shown()||end||touched)?t:null; }, locked=function(){ return !!(window.LessonTimer&&LessonTimer.shown()); }, touched=false, follow=true, held=false;
function toTimer(){ var t=LT(); if(t&&end>Date.now()){ follow=true; t.set(end-Date.now(),true); } }
function fromTimer(){
  var t=LT(); held=false; if(!t||!box||!follow) return;
  var s=t.state();
  if(s.running){ if(Math.abs(end-s.end)>500){ end=s.end; start=end-Math.max(s.set,s.left); keep(); } }
  else if(s.left>0&&end) held=true;
}
function setMins(m){ start=Date.now(); end=m?start+m*6e4:0; follow=!!m; keep(); toTimer(); isBack=null; draw(); }
function setClock(v){ var a=v.split(":"), d=new Date(); d.setHours(+a[0],+a[1],0,0); if(d<=new Date()) d.setDate(d.getDate()+1); start=Date.now(); end=+d; keep(); toTimer(); isBack=null; draw(); }

/* ---------- poster element (one, moved between preview and full window) ---------- */
var po=document.createElement("div"); po.className="an-po";
po.innerHTML='<div class="an-in"><h2 class="an-h"><span></span><span></span></h2><div class="an-art"></div><div class="an-tx"><p class="an-line"><i style="font-style:normal"></i></p><p class="an-time" hidden><i style="font-style:normal"></i> <b></b><span></span></p></div></div>';
var q=function(s){ return po.querySelector(s); }, H=q(".an-h"), LN=q(".an-line i"), TM=q(".an-time"), AR=q(".an-art");
function head(b){ var t=b?P.back:P; H.style.setProperty("--em",t.em); H.children[0].textContent=t.title[0]; H.children[1].textContent=t.title[1]; po.classList.toggle("back",b); say(b?P.back.line:P.lines[li=0]); }
function say(s){ clearInterval(typer); if(still){ LN.textContent=s; return; } var i=0; LN.textContent=""; typer=setInterval(function(){ LN.textContent=s.slice(0,++i); if(i>=s.length) clearInterval(typer); },45); }
function level(p){ P.lvl(p,AR.firstChild); }
function draw(){
  fromTimer();
  var now=Date.now(), b=!!end&&now>=end&&!held;
  if(b!==isBack){ isBack=b; head(b); }
  TM.hidden=!end||b||held; TM.children[2].hidden=locked()&&follow;
  if(end&&!b){ var s=Math.ceil((end-now)/1000), h=Math.floor(s/3600); TM.children[1].textContent=hm(end); TM.children[2].textContent=(h?h+":"+two(Math.floor(s/60)%60):Math.floor(s/60))+":"+two(s%60)+" left"; }
  level(b?1:held?.4:end?.08+.92*(now-start)/(end-start):.72+.12*Math.sin(now/5000));
  if(box) [].forEach.call(box.querySelectorAll("[data-m]"),function(x){ x.setAttribute("aria-pressed",String(+x.dataset.m===(end?Math.round((end-start)/6e4):0))); });
}
function run(on){ clearInterval(tick); tick=0; if(!on){ clearInterval(typer); return; } var n=0; isBack=null; draw(); tick=setInterval(function(){ draw(); if(++n%8===0&&!isBack) say(P.lines[li=(li+1)%P.lines.length]); },1000); }

/* ---------- page ---------- */
root.innerHTML='<div class="an-gen"><fieldset class="an-pick"><legend>Welche Durchsage?</legend><div class="an-row">'+POSTERS.map(function(p){ return '<button type="button" class="an-b" data-p="'+p.id+'">'+p.name+'</button>'; }).join("")+'</div></fieldset>'+
 '<div class="an-view"><button type="button" data-a="open"></button></div><div>'+
 '<h2></h2><p>Das Poster füllt das ganze Browserfenster und passt sich jeder Fensterform an.</p>'+
 '<fieldset><legend data-t="ask"></legend><div class="an-row" data-t="set"></div>'+
 '<label for="anClock"><span data-t="at"></span> <input id="anClock" type="time"></label></fieldset>'+
 '<div class="an-row"><button type="button" class="an-b go" data-a="open">Poster anzeigen</button><button type="button" class="an-b" data-a="fs">Im Vollbild</button></div>'+
 '<div class="an-link"><p style="margin-bottom:6px">Direktlink als Lesezeichen:</p><code></code><button type="button" class="an-b" data-a="copy">Link kopieren</button></div></div></div>';
var view=root.querySelector(".an-view"), clk=root.querySelector("#anClock");
view.insertBefore(po,view.firstChild);
function marks(){ [].forEach.call(root.querySelectorAll("[data-s]"),function(b){ b.setAttribute("aria-pressed",String(!clock&&+b.dataset.s===sel)); }); }
/* choose a poster: picture, texts and times on the page and in the full window */
function pick(p){
  if(p!==P){ P=p; end=0; keep(); sel=P.mins; clock=clk.value=""; }
  AR.innerHTML=P.art(); isBack=null; TM.children[0].textContent=P.pre;
  var t=function(k){ return root.querySelector("[data-t="+k+"]"); };
  root.querySelector("h2:not(.an-h)").textContent=P.name; t("ask").textContent=P.ask; t("at").textContent=P.at;
  t("set").innerHTML=P.set.map(function(m){ return '<button type="button" class="an-b" data-s="'+m+'">'+m+' Min.</button>'; }).join("")+'<button type="button" class="an-b" data-s="0">Ohne Zeit</button>';
  root.querySelector(".an-link code").textContent=SITE+"#"+P.id; view.querySelector("[data-a=open]").setAttribute("aria-label","Poster "+P.name+" öffnen");
  [].forEach.call(root.querySelectorAll("[data-p]"),function(b){ b.setAttribute("aria-pressed",String(b.dataset.p===P.id)); });
  marks();
}
pick(P);
clk.addEventListener("input",function(){ clock=clk.value; marks(); });
root.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return;
  if(b.dataset.p){ pick(byId(b.dataset.p)); run(true); return; }
  if(b.dataset.s!=null){ sel=+b.dataset.s; clock=clk.value=""; marks(); return; }
  var a=b.dataset.a;
  if(a==="copy"){ var ok=function(t){ b.textContent=t; setTimeout(function(){ b.textContent="Link kopieren"; },2000); }; try{ navigator.clipboard.writeText(SITE+"#"+P.id).then(function(){ ok("Kopiert"); },function(){ ok("Bitte von Hand kopieren"); }); }catch(x){ ok("Bitte von Hand kopieren"); } return; }
  if(clock) setClock(clock); else setMins(sel);
  open(); if(a==="fs") full();
  if(location.hash!=="#"+P.id) location.hash=P.id;
});

/* ---------- full window ---------- */
function open(){
  if(box) return; touched=false;
  box=document.createElement("div"); box.className="an-full"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-label",P.name);
  box.innerHTML='<div class="an-ctl">'+P.set.map(function(m){ return '<button type="button" class="an-b" data-m="'+m+'" aria-label="'+m+' Minuten">'+m+'</button>'; }).join("")+'<button type="button" class="an-b" data-m="0">Ohne Zeit</button><button type="button" class="an-b" data-a="lt">Timer</button><button type="button" class="an-b" data-a="fs">Vollbild</button><button type="button" class="an-b" data-a="x">Schließen</button></div>';
  box.insertBefore(po,box.firstChild); document.body.appendChild(box); document.documentElement.style.overflow="hidden"; if(window.GWThemes) GWThemes.scope("bt");
  box.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.dataset.m!=null) setMins(+b.dataset.m); else if(b.dataset.a==="lt"){ var t=window.LessonTimer; if(t) t.show(!t.shown()); } else if(b.dataset.a==="fs"){ if(fsEl()) (document.exitFullscreen||document.webkitExitFullscreen).call(document); else full(); } else close(); b.blur(); });
  ["mousemove","touchstart","keydown"].forEach(function(t){ box.addEventListener(t,wake,{passive:true}); });
  wake(); marksLT(); run(true);
}
function marksLT(){ var t=box&&box.querySelector("[data-a=lt]"); if(t) t.setAttribute("aria-pressed",String(locked())); }
function wake(){ if(!box) return; box.classList.remove("idle"); clearTimeout(idleT); idleT=setTimeout(function(){ if(box) box.classList.add("idle"); },3000); }
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement; }
function full(){ var d=document.documentElement, f=d.requestFullscreen||d.webkitRequestFullscreen; if(f) try{ var r=f.call(d); if(r&&r.catch) r.catch(function(){}); }catch(e){} }
function shut(){ if(!box) return; if(fsEl()) try{ (document.exitFullscreen||document.webkitExitFullscreen).call(document); }catch(e){} view.insertBefore(po,view.firstChild); box.remove(); box=null; clearTimeout(idleT); document.documentElement.style.overflow=""; if(window.GWThemes) GWThemes.scope("pg"); }
function close(){ end=0; keep(); shut(); location.hash="durchsagen"; run(true); }
document.addEventListener("keydown",function(e){ if(!box) return; if(e.key==="Escape"&&!fsEl()) close(); else if((e.key==="f"||e.key==="F")&&!e.ctrlKey&&!e.metaKey) full(); wake(); });
function route(){ var h=location.hash.slice(1); var p=byId(h); if(p){ if(p!==P){ shut(); pick(p); } open(); } else { shut(); run(h==="durchsagen"); } }
window.addEventListener("lt:change",function(){ if(box){ touched=true; draw(); } });
window.addEventListener("lt:show",function(){ if(!box) return; marksLT(); var t=LT(); if(t&&end>Date.now()&&!t.state().running) toTimer(); draw(); });
/* the mouse over the timer bar also wakes the controls */
document.addEventListener("mousemove",wake,{passive:true});
window.addEventListener("hashchange",route); route();
})();
