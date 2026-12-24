/* Quiz Zone, Shows 34 bis 39: Beschreiben und Raten. Inhalte: qs-data.js, Zeichnungen und Geräusche stehen hier */
(function(){
"use strict";
var K=window.GWKit,D=window.GWData,esc=K.esc,num=K.num;
K.css('.kg-c{max-width:460px;margin:0 auto 12px;border-radius:20px;overflow:hidden;border:3px solid var(--k);background:#fff;color:#04141C;text-align:center}.kg-c h3{margin:0;padding:18px 12px;background:var(--k);font:700 clamp(28px,4.6vw,46px)/1.1 Outfit,var(--display)}.kg-c ul{list-style:none;margin:0;padding:8px 0 12px;font:600 20px/1.7 var(--display)}.kg-c li:before{content:"🚫 ";font-size:15px}'+
'.kg-cl{list-style:none;margin:0;padding:12px;display:grid;gap:8px}.kg-cl li{display:flex;gap:12px;padding:10px 14px;border-radius:11px;background:var(--surface);font:500 17px/1.4 var(--body)}.kg-cl li b{flex:none;font:700 18px Outfit,var(--display);color:var(--k);min-width:44px}.kg-cl li.h{color:#4C6A80;background:#0B1722}'+
'.kg-px{display:block;margin:0 auto;width:min(480px,100%);aspect-ratio:3/2;image-rendering:pixelated}'+
'.kg-tq{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.kg-tq button{min-height:46px;padding:7px 12px;border-radius:11px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 15px/1.25 var(--body);text-align:left;cursor:pointer}.kg-tq button:hover:not(:disabled){border-color:var(--k)}.kg-tq button.y{border-color:var(--ok);background:rgba(61,220,151,.14);opacity:1}.kg-tq button.n{border-color:#E5604F;background:rgba(229,96,79,.12);opacity:1}.kg-tq button b{float:right;margin-left:8px}'+
'.kg-ch{display:flex;flex-wrap:wrap;gap:7px;padding:12px}.kg-ch button{padding:7px 13px;min-height:40px;border-radius:20px;border:1px solid var(--k);background:var(--surface);color:var(--text);font:500 15px var(--body);cursor:pointer}.kg-ch button.x{opacity:.3;text-decoration:line-through;border-color:var(--line)}'+
'.kg-em{padding:26px;text-align:center;font-size:clamp(54px,11vw,104px);line-height:1.15;letter-spacing:.08em}'+
'.kg-tx{width:100%;min-height:90px;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);font:400 17px/1.45 var(--body)}'+
'.kg-w{display:flex;gap:6px;justify-content:center;align-items:center;height:110px}.kg-w i{width:9px;height:20px;border-radius:5px;background:var(--k)}.kg-w.on i{animation:kWv .5s infinite alternate}.kg-w.on i:nth-child(2n){animation-delay:.12s}.kg-w.on i:nth-child(3n){animation-delay:.27s}@keyframes kWv{to{height:86px}}');

/* 34 Forbidden Words */
K.def({id:"forbidden",title:"Forbidden Words",logo:["Forbidden","Words"],color:"#FF6FB5",src:"own",mc:K.MC.taboo,
  tag:"Erkläre den IT-Begriff auf Englisch, aber fünf Wörter sind verboten.",
  rules:["Eine Person erklärt den Begriff auf Englisch. Das eigene Team rät.","Die fünf <b>verbotenen Wörter</b> und der Begriff selbst dürfen nicht vorkommen.","Erraten: +100 Punkte. Verbotenes Wort: −50. Weiter: 0 Punkte.","Allein? Dann <b>schreibst</b> du die Erklärung, und die Show prüft die verbotenen Wörter.","Online: Nur wer erklärt, darf die Karte sehen. Teile dafür deinen Bildschirm nicht."],
  o:[K.sel("n","Wer spielt?",[[1,"Allein: schriftlich"],[2,"2 Teams"],[3,"3 Teams"],[4,"4 Teams"]],1),K.sel("t","Zeit pro Zug (nur Teams)",[[60,"60 Sekunden"],[90,"90 Sekunden"],[120,"2 Minuten"]],90),K.sel("r","Züge pro Team oder Karten allein",[[2,"2"],[3,"3"],[5,"5"]],3)],
  unit:function(n){return n+" Begriffe erklärt";},
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.taboo),i=-1,c,end,iv,got=0,log;
    function card(){if(!Q.length)Q=K.shuffle(D.taboo);c=Q.pop();}
    function ch(){return '<div class="kg-c k-pop"><h3>'+esc(c[0])+'</h3><ul>'+c[1].split(",").map(function(w){return '<li>'+esc(w.trim())+'</li>';}).join("")+'</ul></div>';}
    function solo(){
      i++;if(i>=G.opt.r){G.end({lvl:got,win:got===G.opt.r});return;}card();
      G.html('<div class="k-top"><b>Karte '+(i+1)+' von '+G.opt.r+'</b><span class="k-pts r">'+num(T[0].p)+'</span></div><div class="k-duo">'+ch()+'<div class="k-card"><h3 class="k-q">Describe the term in English.</h3><p class="k-small">Mindestens zwei Sätze oder zwölf Wörter, ohne die verbotenen Wörter.</p><textarea class="kg-tx" id="kTx" aria-label="Deine Erklärung auf Englisch"></textarea><div class="k-msg" role="status"></div><div class="k-row">'+K.btn("Erklärung prüfen","chk","","pri big")+K.btn("Beispiel zeigen","ex")+'</div></div></div>');G.$("#kTx").focus({preventScroll:true});G.top();
    }
    G.acts.chk=function(){
      var v=G.$("#kTx").value,low=v.toLowerCase(),bad=c[1].split(",").map(function(x){return x.trim();}).concat(c[0]).filter(function(w){return new RegExp("(^|[^a-z])"+w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(s|es|ed|ing)?($|[^a-z])").test(low);}),n=v.trim().split(/\s+/).filter(Boolean).length;
      if(bad.length){G.sfx("no");T[0].p=Math.max(0,T[0].p-20);G.$(".k-pts").textContent=num(T[0].p);G.$(".k-msg").innerHTML='<b class="no">Verboten: '+bad.map(esc).join(", ")+'.</b> −20 Punkte. Formuliere es anders.';return;}
      if(n<12){G.$(".k-msg").textContent="Noch etwas kurz: "+n+" von 12 Wörtern.";return;}
      got++;T[0].p+=200;G.sfx("ok");fin('<b class="ok">Kein verbotenes Wort!</b> +200 Punkte.',v);
    };
    G.acts.ex=function(){G.sfx("pick");fin("Keine Punkte für diese Karte.","");};
    function fin(m,v){var tx=G.$("#kTx");tx.disabled=true;G.$(".k-pts").textContent=num(T[0].p);
      G.$(".k-msg").innerHTML=m+'<small><b>Example:</b> '+esc(c[2])+'</small>'+(v?K.duckP('Korrigiere meinen englischen Text und erkläre die Fehler kurz auf Deutsch (Sprachniveau A2–B1). Ich beschreibe den IT-Begriff "'+c[0]+'": '+v.slice(0,700)).replace("Mehr Infos bei Duck.ai","Text bei Duck.ai prüfen lassen"):"");G.$(".k-row").innerHTML=K.btn(i+1>=G.opt.r?"Zum Ergebnis":"Nächste Karte","nx","","pri big");}
    G.acts.nx=function(){T.length<2?solo():turn();};
    function turn(){
      i++;if(i>=G.opt.r*T.length){G.end({lvl:got});return;}var t=T[i%T.length];log=[];
      G.html('<div class="k-top"><b>Zug '+(Math.floor(i/T.length)+1)+' von '+G.opt.r+'</b></div>'+G.board(i%T.length)+'<div class="k-end"><h3>'+esc(t.n)+'</h3><p>Eine Person erklärt, das Team rät. Ein anderes Team passt auf die verbotenen Wörter auf.</p><div class="k-row c">'+K.btn("Karte aufdecken und Zeit starten","go","","pri big")+'</div></div>');
    }
    function play(){card();G.html('<div class="k-top"><b>'+esc(T[i%T.length].n)+'</b><span class="k-clock"></span></div>'+ch()+'<div class="k-row c">'+K.btn("✓ Erraten +100","r","ok","pri big")+K.btn("🚫 Verbotenes Wort −50","r","no","big")+K.btn("Weiter","r","skip","big")+'</div><p class="k-small" style="text-align:center">'+(log.length?log.map(function(l){return esc(l[0])+" "+l[1];}).join(" · "):"")+'</p>');tick();}
    function tick(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),k=G.$(".k-clock");if(k){k.textContent=s;k.classList.toggle("low",s<=10);}if(!s){G.off(iv);G.sfx("win");G.html(G.board(i%T.length)+'<div class="k-end k-pop"><h3>Zeit!</h3><ol class="k-rank">'+log.concat([[c[0],"– (offen)"]]).map(function(l){return '<li style="--c:#FF6FB5"><span>'+esc(l[0])+'</span><b>'+l[1]+'</b></li>';}).join("")+'</ol><div class="k-row c">'+K.btn("Weiter","nx","","pri big")+'</div></div>');}}
    G.acts.go=function(){end=Date.now()+G.opt.t*1000;iv=G.every(200,tick);play();};
    G.acts.r=function(v){var t=T[i%T.length];if(v==="ok"){t.p+=100;got++;log.push([c[0],"✓"]);G.sfx("ok");}else if(v==="no"){t.p-=50;log.push([c[0],"🚫"]);G.sfx("no");}else log.push([c[0],"–"]);play();};
    if(T.length<2)solo();else turn();
  }});

/* 35 Who Am I? */
K.def({id:"whoami",title:"Who Am I? IT Edition",logo:["Who","am I?"],color:"#B48CFF",src:"words",need:12,mc:K.defMC,
  tag:"Fünf Hinweise von schwer bis leicht. Wie früh erkennst du den Begriff?",
  rules:["Gesucht ist ein IT-Begriff. Du bekommst bis zu <b>fünf Hinweise</b>, erst schwer, dann leicht.","Wähle aus sechs Begriffen. Nach dem ersten Hinweis gibt es <b>500 Punkte</b>, nach dem letzten 100.","Bei einer falschen Wahl fällt der Begriff weg, und der nächste Hinweis kommt.","Mit dem Knopf <b>Nächster Hinweis</b> kannst du auch freiwillig warten."],
  o:[K.players(1,4,false),K.sel("r","Begriffe pro Team",[[4,"4"],[6,"6"],[8,"8"]],6)],
  start:function(G){
    var T=G.teams,P=K.shuffle(G.items.filter(function(w){return K.mask(K.sent(w.en)[0],w.t).indexOf("_____")>-1&&K.sent(w.en).length>=3;})),i=-1,tot=Math.min(G.opt.r,Math.floor(P.length/T.length))*T.length,w,o,h,cl,out;
    function next(){
      i++;if(i>=tot){G.end({win:T.length<2&&T[0].p>=tot*330});return;}w=P[i];var s=K.sent(K.mask(w.en,w.t)),same=P.filter(function(x){return x!==w&&x.c===w.c;}),ot=P.filter(function(x){return x!==w&&x.c!==w.c;});
      o=K.shuffle([w].concat(K.shuffle(same).slice(0,3)).concat(K.shuffle(ot)).filter(function(x,k,a){return a.indexOf(x)===k;}).slice(0,6));
      cl=[s[2]||s[1],s[1],s[0],"My name has "+w.t.length+" characters and starts with "+w.t[0].toUpperCase()+".","In German: "+w.d];h=1;out=[];draw();G.top();
    }
    function draw(m,done){
      var t=T[i%T.length];
      G.html('<div class="k-top"><b>Begriff '+(Math.floor(i/T.length)+1)+' von '+tot/T.length+'</b><span>'+esc(w.lf+" · "+w.c)+'</span>'+(T.length<2?'<span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-duo"><div class="k-scene"><ol class="kg-cl">'+cl.map(function(c,k){return k<h||done?'<li><b>'+(500-k*100)+'</b><span>'+esc(c)+'</span></li>':'<li class="h"><b>'+(500-k*100)+'</b><span>Hinweis '+(k+1)+'</span></li>';}).join("")+'</ol></div><div class="k-card"><h3 class="k-q">Who am I?</h3><div class="k-ans">'+o.map(function(x){return '<button type="button" class="k-a'+(done&&x===w?" ok":out.indexOf(x)>-1?" no":"")+'" data-a="g" data-v="'+esc(x.t)+'"'+(done||out.indexOf(x)>-1?" disabled":"")+'><span>'+esc(x.t)+'</span></button>';}).join("")+'</div><div class="k-msg" role="status">'+(m||"")+'</div><div class="k-row">'+(done?K.btn(i===tot-1?"Zum Ergebnis":"Weiter","nx","","pri big"):h<5?K.btn("Nächster Hinweis (dann "+(500-h*100)+" Punkte)","hint","","big"):"")+'</div></div></div>');
      if(done)G.see(G.$('[data-a="nx"]'));
    }
    G.acts={nx:next,hint:function(){if(h<5)h++;G.sfx("pick");draw();},g:function(v){
      var t=T[i%T.length];if(v===w.t){var p=600-h*100;t.p+=p;t.ok++;G.right++;G.sfx("ok");draw('<b class="ok">Richtig: '+esc(w.t)+'!</b> +'+p+' Punkte.<small>'+esc(w.t)+" = "+esc(w.d)+'</small>'+K.duckTerm(w.t),true);return;}
      G.sfx("no");out.push(o.filter(function(x){return x.t===v;})[0]);if(h>=5){G.miss({q:K.mask(K.sent(w.en)[0],w.t),o:[w.t+" = "+w.d],a:0,noDuck:true});draw('<b class="no">Leider nicht.</b> Gesucht war: '+esc(w.t)+'.<small>'+esc(w.t)+" = "+esc(w.d)+'</small>'+K.duckTerm(w.t),true);}else{h++;draw('<b class="no">'+esc(v)+" ist es nicht.</b> Hier kommt der nächste Hinweis.");}}};
    next();
  }});

/* 36 Pixel Reveal: Zeichnungen auf 480 x 320 */
function draw(c,k){
  function r(x,y,w,h,f,q){c.fillStyle=f;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,q||0);else c.rect(x,y,w,h);c.fill();}
  function o(x,y,q,f){c.fillStyle=f;c.beginPath();c.arc(x,y,q,0,7);c.fill();}
  function l(p,f,w){c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin="round";c.beginPath();p.forEach(function(a,i){i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);});c.stroke();}
  var i,j;c.fillStyle="#DCE8F0";c.fillRect(0,0,480,320);c.fillStyle="#C3D3DE";c.fillRect(0,258,480,62);
  var S={
   keyboard:function(){r(40,110,400,140,"#2B3440",14);for(j=0;j<4;j++)for(i=0;i<12;i++)if(j<3||i<3||i>8)r(54+i*31.5,122+j*31,26,25,"#EDF2F6",4);r(148.5,215,183,25,"#EDF2F6",4);},
   mouse:function(){c.save();c.beginPath();c.ellipse(240,185,72,105,0,0,7);c.fillStyle="#3A4654";c.fill();c.restore();l([[240,80],[240,165]],"#1C242D",4);r(232,108,16,40,"#5FD4E4",8);l([[240,80],[240,50],[290,20],[400,10]],"#1C242D",7);},
   monitor:function(){r(70,30,340,205,"#1C242D",12);r(84,44,312,170,"#2E7DBE",4);r(100,60,120,14,"#fff",3);r(100,84,180,9,"#A9D3F2",3);r(100,102,150,9,"#A9D3F2",3);r(215,235,50,35,"#3A4654");r(160,268,160,14,"#3A4654",7);},
   laptop:function(){r(110,50,260,170,"#2B3440",10);r(122,62,236,144,"#46B0C8",3);l([[80,232],[400,232]],"#AAB8C4",22);r(90,222,300,10,"#C9D4DD",3);r(200,230,80,9,"#7E8C99",4);},
   printer:function(){r(150,40,180,90,"#fff",2);r(90,115,300,125,"#4A5663",12);r(120,190,240,14,"#1C242D",4);r(140,198,200,80,"#fff",2);for(i=0;i<4;i++)r(160,214+i*14,140-i*18,6,"#8FA2B2",2);o(360,140,8,"#3DDC97");o(335,140,8,"#F5B84B");},
   router:function(){r(90,180,300,65,"#27313B",14);l([[130,180],[110,50]],"#27313B",12);l([[240,180],[240,40]],"#27313B",12);l([[350,180],[370,50]],"#27313B",12);for(i=0;i<5;i++)o(150+i*32,213,7,i<4?"#3DDC97":"#F5B84B");},
   "server rack":function(){r(140,14,200,288,"#1C242D",8);for(i=0;i<8;i++){r(154,26+i*33,172,27,"#3A4654",3);o(170,39+i*33,5,"#3DDC97");o(186,39+i*33,5,i%3?"#3DDC97":"#F5B84B");for(j=0;j<6;j++)r(214+j*17,33+i*33,11,13,"#10161C",2);}},
   "USB stick":function(){c.save();c.translate(240,165);c.rotate(-.35);r(-130,-36,175,72,"#D8503F",14);r(45,-26,78,52,"#C9D4DD",3);r(70,-15,17,12,"#4A5663");r(70,4,17,12,"#4A5663");o(-100,0,10,"#DCE8F0");c.restore();},
   "hard disk drive":function(){r(130,25,220,270,"#8C9AA6",12);o(240,130,92,"#DDE6ED");o(240,130,90,"#C3CED8");o(240,130,26,"#6D7B88");o(240,130,10,"#39434D");l([[320,260],[262,165]],"#39434D",14);o(320,260,20,"#4A5663");},
   "RAM module":function(){r(40,110,400,100,"#1F7A4D",4);for(i=0;i<8;i++)r(56+i*47,126,38,48,"#17191C",3);for(i=0;i<38;i++)if(i!==20)r(46+i*10.3,196,7,14,"#E6BF55");},
   processor:function(){r(130,55,220,220,"#1F7A4D",8);r(168,93,144,144,"#C9D4DD",10);for(i=0;i<11;i++){r(140+i*19,60,9,14,"#E6BF55");r(140+i*19,256,9,14,"#E6BF55");r(135,68+i*17.5,14,8,"#E6BF55");r(331,68+i*17.5,14,8,"#E6BF55");}r(190,140,100,10,"#8C9AA6",3);r(200,162,80,8,"#8C9AA6",3);},
   "graphics card":function(){r(50,85,380,130,"#22262B",10);[130,260].forEach(function(x){o(x+25,150,56,"#0C0E10");for(i=0;i<9;i++){c.save();c.translate(x+25,150);c.rotate(i*.7);r(8,-7,42,14,"#5A6672",7);c.restore();}o(x+25,150,14,"#D8503F");});r(30,70,20,190,"#C9D4DD",2);r(110,215,190,20,"#E6BF55");},
   headset:function(){c.strokeStyle="#2B3440";c.lineWidth=18;c.beginPath();c.arc(240,165,112,Math.PI,0);c.stroke();r(104,150,48,92,"#3C86C9",20);r(328,150,48,92,"#3C86C9",20);l([[128,240],[150,280],[205,288]],"#2B3440",8);r(200,274,46,26,"#17191C",12);},
   webcam:function(){o(240,130,92,"#2B3440");o(240,130,62,"#0C0E10");o(240,130,38,"#24548C");o(228,116,12,"#A9D3F2");o(240,56,7,"#3DDC97");r(215,215,50,34,"#4A5663");r(150,246,180,26,"#4A5663",12);},
   smartphone:function(){r(165,12,150,296,"#17191C",24);r(175,34,130,250,"#3A7BD5",10);for(j=0;j<4;j++)for(i=0;i<3;i++)r(189+i*38,52+j*44,28,28,["#F5B84B","#3DDC97","#fff","#FF8A5B"][(i+j)%4],8);r(215,20,50,7,"#39434D",4);},
   "CPU fan":function(){r(110,30,260,260,"#22262B",18);o(240,160,116,"#39434D");for(i=0;i<7;i++){c.save();c.translate(240,160);c.rotate(i*Math.PI*2/7);c.fillStyle="#9FB0BE";c.beginPath();c.ellipse(66,14,50,23,.4,0,7);c.fill();c.restore();}o(240,160,30,"#17191C");[[132,52],[348,52],[132,268],[348,268]].forEach(function(p){o(p[0],p[1],9,"#DCE8F0");});},
   projector:function(){r(110,120,280,115,"#E9EEF2",16);r(110,205,280,30,"#B8C5D0",8);o(180,172,44,"#4A5663");o(180,172,29,"#FFE28A");for(i=0;i<5;i++)r(282+i*18,148,9,48,"#8FA2B2",4);r(135,235,28,14,"#4A5663");r(335,235,28,14,"#4A5663");c.fillStyle="rgba(255,226,138,.45)";c.beginPath();c.moveTo(150,150);c.lineTo(0,40);c.lineTo(0,300);c.lineTo(150,196);c.fill();},
   "network cable":function(){l([[0,210],[90,235],[170,205],[240,165]],"#2E7DBE",26);r(225,115,75,90,"#2E7DBE",8);r(295,120,125,80,"rgba(225,238,246,.95)",6);for(i=0;i<8;i++)r(345,128+i*8.6,75,5,"#E6BF55");l([[300,112],[395,100]],"#9FB0BE",9);},
   microphone:function(){r(195,25,90,150,"#5A6672",45);for(i=0;i<6;i++)l([[202,52+i*17],[278,52+i*17]],"#2B3440",4);c.strokeStyle="#2B3440";c.lineWidth=11;c.beginPath();c.arc(240,130,76,0,Math.PI);c.stroke();r(233,204,14,58,"#2B3440");r(170,258,140,18,"#2B3440",9);},
   switch:function(){r(30,120,420,90,"#27506E",8);for(j=0;j<2;j++)for(i=0;i<12;i++){r(100+i*27,134+j*32,21,24,"#0C0E10",3);r(103+i*27,136+j*32,5,4,i%4?"#3DDC97":"#F5B84B");}o(58,150,7,"#3DDC97");o(58,175,7,"#3DDC97");},
   speaker:function(){r(150,20,180,280,"#2B3440",14);o(240,92,34,"#0C0E10");o(240,92,15,"#8C9AA6");o(240,205,70,"#0C0E10");o(240,205,52,"#39434D");o(240,205,21,"#8C9AA6");},
   scanner:function(){r(70,170,340,80,"#C9D4DD",12);r(84,162,312,16,"#46B0C8",3);c.save();c.translate(84,160);c.rotate(-.32);r(0,-20,320,20,"#8C9AA6",6);c.restore();r(120,205,90,14,"#4A5663",7);o(370,214,9,"#3DDC97");}
  };
  if(!k)return Object.keys(S);S[k]();
}
var DEV=draw(document.createElement("canvas").getContext("2d"));
K.def({id:"pixel",title:"Pixel Reveal",logo:["Pixel","Reveal"],color:"#46C8E0",src:"own",
  tag:"Aus groben Pixeln wird langsam ein Gerät. Wer erkennt es zuerst?",
  rules:["Das Bild beginnt mit wenigen großen Pixeln und wird alle paar Sekunden schärfer.","Wähle den richtigen englischen Namen. Je früher, desto mehr Punkte (<b>1.000 bis 100</b>).","Eine falsche Antwort beendet das Bild ohne Punkte.","Teams sind abwechselnd dran."],
  o:[K.players(1,4,false),K.sel("sp","Tempo",[[3000,"langsam"],[2000,"normal"],[1200,"schnell"]],2000),K.sel("r","Bilder pro Team",[[5,"5"],[8,"8"]],5)],
  start:function(G){
    var T=G.teams,i=-1,L=K.shuffle(DEV),tot=G.opt.r*T.length,W=[4,6,8,11,15,21,30,44,70,480];
    function next(){
      i++;if(i>=tot){G.end({win:T.length<2&&T[0].p>=tot*550});return;}
      var t=T[i%T.length],k=L[i%L.length],s=0,big=document.createElement("canvas"),sm=document.createElement("canvas");big.width=480;big.height=320;draw(big.getContext("2d"),k);
      G.html('<div class="k-top"><b>Bild '+(Math.floor(i/T.length)+1)+' von '+G.opt.r+'</b><span class="k-pts" id="kV">1.000</span>'+(T.length<2?'<span class="r">Gesamt: '+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-duo"><div class="k-scene"><canvas class="kg-px" width="480" height="320" role="img" aria-label="Verpixeltes Bild eines Geräts"></canvas></div><div id="kQ"></div></div>');
      var cv=G.$(".kg-px"),c=cv.getContext("2d");
      function paint(n){if(n>=480){c.imageSmoothingEnabled=true;c.drawImage(big,0,0);return;}var h=Math.max(2,Math.round(n*2/3));sm.width=n;sm.height=h;var q=sm.getContext("2d");q.imageSmoothingEnabled=true;
        /* schrittweise verkleinern, damit die Pixel echte Mittelwerte sind */
        var a=big,w=480,hh=320;while(w/2>n){var b=document.createElement("canvas");b.width=w/2;b.height=hh/2;b.getContext("2d").drawImage(a,0,0,b.width,b.height);a=b;w/=2;hh/=2;}q.drawImage(a,0,0,n,h);c.imageSmoothingEnabled=false;c.drawImage(sm,0,0,480,320);}
      function v(){return 1000-s*100;}
      paint(W[0]);
      var iv=G.every(G.opt.sp,function(){if(s<9){s++;paint(W[s]);G.$("#kV").textContent=num(v());}});
      G.ask("#kQ",K.mk("What is this?",k,K.shuffle(DEV.filter(function(d){return d!==k;})).slice(0,3),"",{noDuck:true,cls:"one"}),{next:next,label:i===tot-1?"Zum Ergebnis":"Nächstes Bild",onAns:function(r){G.off(iv);paint(480);if(r.ok){r.p=v();t.p+=r.p;t.ok++;}var b=G.$(".k-team.on b");if(b)b.textContent=num(t.p);},msg:function(r){return (r.ok?"+"+num(r.p)+" Punkte. ":"")+'<small>It is a <b>'+esc(k)+'</b>. Sag einen Satz: What do people use it for?</small>';}});G.top();
    }
    next();
  }});

/* 37 20 Questions */
K.def({id:"twenty",title:"20 Questions",logo:["20","Questions"],color:"#9BE15D",src:"own",
  tag:"Der Server denkt an etwas aus der IT. Finde es mit Ja- und Nein-Fragen.",
  rules:["Klicke auf englische <b>Ja/Nein-Fragen</b>. Der Server antwortet ehrlich.","Mit einem Klick auf einen Begriff streichst du ihn von deiner Liste. Das hilft beim Kombinieren.","Wenn du es weißt, wähle <b>Ich weiß es</b> und tippe den Begriff an.","Weniger Fragen bringen mehr Punkte. Ein falscher Tipp zählt wie drei Fragen."],
  o:[K.sel("r","Runden",[[1,"1"],[3,"3"],[5,"5"]],3)],unit:function(n){return n+" gefunden";},
  start:function(G){
    var L=K.shuffle(D.tq.i),n=0,p=0,k,used,as,x,gs,won=0;
    function next(){n++;if(n>G.opt.r){G.end({pts:p,lvl:won,win:won===G.opt.r});return;}k=L[n-1];used=0;as={};x=[];gs=false;draw("");G.top();}
    function draw(m,done){
      G.html('<div class="k-top"><b>Runde '+n+' von '+G.opt.r+'</b><span>Fragen: '+used+' von 20</span><span class="k-pts r">'+num(p)+'</span></div><div class="k-scene kg-ch">'+D.tq.i.map(function(t){return '<button type="button" data-a="t" data-v="'+esc(t)+'" class="'+(x.indexOf(t)>-1?"x":"")+'"'+(done?" disabled":"")+'>'+esc(t)+'</button>';}).join("")+'</div><div class="k-row" style="margin:0 0 12px">'+(done?K.btn(n>=G.opt.r?"Zum Ergebnis":"Nächste Runde","nx","","pri big"):K.btn(gs?"Doch noch eine Frage":"Ich weiß es!","gs","",gs?"big":"pri big"))+'<span class="k-msg" style="margin:0" role="status">'+(m||(gs?"Tippe jetzt oben auf deine Lösung.":"Streiche Begriffe, die nicht mehr passen."))+'</span></div>'+
        '<div class="kg-tq">'+D.tq.q.map(function(q,i){var a=as[i];return '<button type="button" data-a="q" data-v="'+i+'" class="'+(a==null?"":a?"y":"n")+'"'+(a!=null||done||gs?" disabled":"")+'>'+esc(q.q)+(a==null?"":'<b>'+(a?"Yes":"No")+'</b>')+'</button>';}).join("")+'</div>');
    }
    function chk(){if(used>=20){lose();return true;}}
    function lose(){G.sfx("no");draw('<b class="no">Keine Fragen mehr.</b> Gesucht war: <b>'+esc(k)+'</b>.',true);}
    G.acts={nx:next,gs:function(){gs=!gs;draw();},q:function(i){used++;as[i]=D.tq.q[i].y.indexOf(k)>-1;G.sfx("pick");if(!chk())draw("Server: <b>"+(as[i]?"Yes.":"No.")+"</b>");},
      t:function(t){if(!gs){var j=x.indexOf(t);if(j>-1)x.splice(j,1);else x.push(t);draw();return;}
        if(t===k){var v=Math.max(100,1050-used*50);p+=v;won++;G.right++;G.sfx("ok");draw('<b class="ok">Richtig: '+esc(k)+'!</b> '+used+' Fragen, +'+num(v)+' Punkte.',true);}else{used+=3;gs=false;if(x.indexOf(t)<0)x.push(t);if(!chk()){G.sfx("no");draw('<b class="no">'+esc(t)+' ist es nicht.</b> Das kostet drei Fragen.');}}}};
    next();
  }});

/* 38 Emoji Decoder */
K.def({id:"emoji",title:"Emoji Decoder",logo:["Emoji","Decoder"],color:"#FFD45C",src:"own",mc:K.MC.emoji,bot:true,
  tag:"Welcher IT-Begriff versteckt sich hinter den Symbolen?",
  rules:["Zwei oder drei Emojis stehen für einen englischen IT-Begriff.","Wähle die richtige Lösung aus vier Antworten.","Serien bringen Extrapunkte.","Im Kurs: Erfindet eigene Emoji-Rätsel und postet sie in den Chat."],
  o:[K.players(1,4,true),K.sel("r","Rätsel pro Team",[[6,"6"],[8,"8"],[12,"12"]],8),K.secs(0)],
  start:function(G){K.round(G,{items:K.MC.emoji(),n:G.opt.r,sec:G.opt.sec,noDuck:true,skin:function(x){return '<div class="k-scene kg-em k-pop">'+x.em+'</div>';},qh:function(){return "Which IT term is it?";}});}});

/* 39 Sound Check: alle Geräusche werden im Browser erzeugt (Web Audio), es gibt keine Tondateien */
var AC=null;
function noise(a,t,d,f,q,v,out,type){var n=Math.ceil(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0),i;for(i=0;i<n;i++)c[i]=Math.random()*2-1;var s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=b;fl.type=type||"bandpass";fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(out);s.start(t);return {g:g,f:fl};}
function osc(a,t,d,f,v,out,type,f2){var o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.setValueAtTime(v,t+d-.012);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);}
var DT={1:[697,1209],2:[697,1336],3:[697,1477],4:[770,1209],5:[770,1336],6:[770,1477],7:[852,1209],8:[852,1336],9:[852,1477],0:[941,1336]};
function dtmf(a,t,o,s,d){s.split("").forEach(function(k,i){DT[k].forEach(function(f){osc(a,t+i*d,d*.65,f,.12,o);});});return s.length*d;}
var SND=[
 {t:"dial-up modem",w:["fax machine paper tray","printer cartridge","alarm clock"],e:"People heard this in the 1990s when they went online over the phone line.",d:6,f:function(a,t,o){var x=dtmf(a,t,o,"0171945",.13);t+=x+.25;osc(a,t,.7,2100,.1,o);osc(a,t+.75,.35,1200,.1,o);osc(a,t+.75,.35,2250,.08,o);osc(a,t+1.15,.4,980,.1,o,"square");osc(a,t+1.6,.5,1650,.08,o,"square");noise(a,t+2.15,.6,1800,1.2,.5,o);osc(a,t+2.15,.6,1800,.06,o);var n=noise(a,t+2.8,1.9,2300,.5,.5,o);n.g.gain.cancelScheduledValues(t+2.8);n.g.gain.setValueAtTime(.3,t+2.8);n.g.gain.linearRampToValueAtTime(.001,t+4.7);}},
 {t:"ringing tone on the phone",w:["busy tone on the phone","server alarm","dial-up modem"],e:"The caller hears it while the other phone is ringing.",d:4,f:function(a,t,o){[0,2.6].forEach(function(z){osc(a,t+z,1.2,425,.16,o);});}},
 {t:"busy tone on the phone",w:["ringing tone on the phone","low battery warning","dial-up modem"],e:"The line is busy: The other person is already talking to someone.",d:4,f:function(a,t,o){for(var i=0;i<4;i++)osc(a,t+i*.96,.48,425,.16,o);}},
 {t:"typing on a keyboard",w:["clicking a mouse twice","dot-matrix printer","hard disk with a defect"],e:"Many short, irregular clicks: someone is writing a text.",d:3.5,f:function(a,t,o){var z=0;while(z<3.2){noise(a,t+z,.03,2600+Math.random()*1500,1.5,.9,o);noise(a,t+z+.05,.02,1500,1,.35,o);z+=.09+Math.random()*.15;}}},
 {t:"clicking a mouse twice",w:["typing on a keyboard","camera shutter","plugging in a cable"],e:"Two quick clicks: a double click opens a file or program.",d:2.6,f:function(a,t,o){[.2,.36,1.6,1.76].forEach(function(z){noise(a,t+z,.018,3800,2,1.2,o);noise(a,t+z+.06,.014,3000,2,.6,o);});}},
 {t:"dot-matrix printer",w:["laser printer in standby","dial-up modem","typing on a keyboard"],e:"Tiny pins hit the paper line by line. Some workshops still use them for forms.",d:4,f:function(a,t,o){for(var i=0;i<4;i++){var z=i*.95;for(var k=0;k<34;k++)noise(a,t+z+k*.02,.014,2100+(i%2)*350,3,.8,o);noise(a,t+z+.74,.13,420,2,.7,o);}}},
 {t:"computer fan speeding up",w:["hard disk with a defect","dot-matrix printer","dial-up modem"],e:"The fan turns faster because the processor is getting hot.",d:4,f:function(a,t,o){var n=noise(a,t,3.9,350,.8,.4,o);n.g.gain.cancelScheduledValues(t);n.g.gain.setValueAtTime(.12,t);n.g.gain.linearRampToValueAtTime(.7,t+3);n.g.gain.linearRampToValueAtTime(.001,t+3.9);n.f.frequency.setValueAtTime(260,t);n.f.frequency.linearRampToValueAtTime(1300,t+3);osc(a,t,3.8,90,.07,o,"sawtooth",260);}},
 {t:"hard disk with a defect",w:["typing on a keyboard","computer fan speeding up","clicking a mouse twice"],e:"Regular clicking is a bad sign. Save the data at once!",d:4,f:function(a,t,o){noise(a,t,3.9,180,.7,.25,o);for(var i=0;i<5;i++){noise(a,t+.3+i*.72,.05,900,2,1.3,o);osc(a,t+.3+i*.72,.05,160,.3,o,"triangle");noise(a,t+.44+i*.72,.03,1300,2,.7,o);}}},
 {t:"barcode scanner",w:["busy tone on the phone","new message on a phone","camera shutter"],e:"A short, high beep confirms that the code was read.",d:2.6,f:function(a,t,o){[.2,1,1.8].forEach(function(z){osc(a,t+z,.11,2730,.16,o,"square");});}},
 {t:"camera shutter",w:["clicking a mouse twice","barcode scanner","closing a laptop"],e:"Many phones play this sound when you take a photo or a screenshot.",d:2.4,f:function(a,t,o){[.2,1.4].forEach(function(z){noise(a,t+z,.05,3200,1,1.1,o);noise(a,t+z+.09,.09,1700,.8,.9,o);});}},
 {t:"new message on a phone",w:["barcode scanner","server alarm","ringing tone on the phone"],e:"A short, friendly melody: there is a new notification.",d:2.4,f:function(a,t,o){[[880,0],[1318,.13],[1760,.26]].forEach(function(n){osc(a,t+.1+n[1],.28,n[0],.16,o);osc(a,t+.1+n[1],.28,n[0]*2,.03,o);});}},
 {t:"dialing a phone number",w:["dial-up modem","busy tone on the phone","entering a PIN at a silent door"],e:"Every key has its own mix of two tones. This is called DTMF.",d:3,f:function(a,t,o){dtmf(a,t+.1,o,"04315086",.32);}},
 {t:"battery backup (UPS) alarm",w:["new message on a phone","ringing tone on the phone","barcode scanner"],e:"The UPS warns: The power is out, and the servers are running on battery.",d:4,f:function(a,t,o){for(var i=0;i<3;i++)[0,.18,.36,.54].forEach(function(z){osc(a,t+i*1.35+z,.11,2050,.13,o,"square");});}}
];
K.def({id:"sound",title:"Sound Check",logo:["Sound","Check"],color:"#FF8A5B",src:"own",need:8,bot:false,
  tag:"Erkennst du Geräte und Signale am Geräusch?",
  rules:["Klicke auf <b>Abspielen</b> und hör genau hin.","Was ist das? Wähle die richtige englische Antwort.","Du kannst jedes Geräusch mehrmals hören. Beim ersten Mal gibt es die meisten Punkte.","Du brauchst Lautsprecher oder Kopfhörer. Die Geräusche sind künstlich erzeugt."],
  o:[K.players(1,4,false),K.sel("r","Geräusche pro Team",[[4,"4"],[6,"6"],[10,"10"]],6)],
  start:function(G){
    var out=null,pl=0,ts;
    function stop(){if(out){try{out.disconnect();}catch(e){}out=null;}clearTimeout(ts);var w=G.$(".kg-w");if(w)w.classList.remove("on");}
    G.onKill=stop;
    G.acts.play=function(i){stop();try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.resume)AC.resume();out=AC.createGain();out.gain.value=.8;out.connect(AC.destination);SND[i].f(AC,AC.currentTime+.05,out);pl++;G.$(".kg-w").classList.add("on");ts=setTimeout(stop,SND[i].d*1000);}catch(e){G.$(".k-msg").textContent="Dein Browser kann das Geräusch nicht abspielen.";}};
    var it=SND.map(function(s,i){return K.mk("What is this sound?",s.t,s.w,s.e,{ix:i,noDuck:true});});
    K.round(G,{items:it,n:G.opt.r,noDuck:true,skin:function(x){pl=0;return '<div class="k-scene"><div class="kg-w">'+"<i></i>".repeat(17)+'</div><div class="k-row c" style="margin:0;padding:0 0 14px">'+K.btn("▶ Abspielen","play",x.ix,"pri big")+'</div></div>';},pts:function(){return pl<=1?150:pl===2?100:70;},done:stop});
  }});
window.GWSounds=SND;
})();
