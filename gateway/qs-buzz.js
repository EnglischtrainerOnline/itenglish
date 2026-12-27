/* Quizshows, Shows 8 bis 13: Buzzer und Tempo. Baukasten: qs-kit.js */
(function(){
"use strict";
var K=window.GWKit,esc=K.esc,num=K.num;
K.css('.kb-bz{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 12px}.kb-bz button{flex:1 1 130px;min-height:84px;padding:8px;border:0;border-radius:20px;background:var(--c);color:#04141C;font:700 20px Outfit,var(--display);cursor:pointer;box-shadow:0 7px 0 color-mix(in srgb,var(--c) 55%,#000),0 14px 24px -8px #000;transition:transform .08s,box-shadow .08s}.kb-bz button small{display:block;font:500 14px var(--body)}.kb-bz button:active:not(:disabled){transform:translateY(6px);box-shadow:0 1px 0 #000}.kb-bz button:disabled{opacity:.28;cursor:default}.kb-bz button.hot{opacity:1;outline:4px solid #fff;outline-offset:3px}'+
'.kb-t{font:700 clamp(44px,8vw,86px)/1 Outfit,var(--display);color:#fff;font-variant-numeric:tabular-nums;text-align:center;padding:10px}.kb-t.low{color:#FF8A7A}.kb-line{height:10px;background:var(--surface2)}.kb-line i{display:block;height:100%;background:var(--k)}'+
'.kb-pkt{display:flex;flex-wrap:wrap;gap:8px;min-height:44px}.kb-pkt span{padding:4px 12px;border-radius:9px;background:rgba(0,178,202,.16);border:1px solid var(--k);animation:kPkt .25s ease-out}@keyframes kPkt{from{transform:translateX(60px);opacity:0}}'+
'.kb-bomb{display:grid;place-items:center;padding:12px;font-size:64px;line-height:1.1}.kb-bomb span{animation:kBeat 1s infinite}@keyframes kBeat{50%{transform:scale(1.12)}}');

/* 8 Ping! */
var KEYS=["q","p","y","m"];
K.def({id:"ping",title:"Ping!",logo:["Ping","!"],color:"#FF5E5E",bot:true,
  tag:"Wer zuerst buzzert, darf antworten. Wer falsch liegt, ist für diese Frage gesperrt.",
  rules:["Alle lesen die Frage. Wer die Antwort weiß, drückt den <b>Buzzer</b> (Bildschirm oder Taste Q, P, Y, M).","Danach hat das Team <b>10 Sekunden</b> für die Antwort.","Richtig bringt 100 Punkte. Falsch kostet 50, und die anderen dürfen weitermachen.","Online: Ihr könnt auch „Ping!“ in den Chat schreiben, und eine Person drückt den Buzzer."],
  o:[K.players(1,4,true,2),K.sel("r","Fragen",[[8,"8"],[12,"12"],[16,"16"]],12)],
  start:function(G){
    var T=G.teams,n=0,on=-1,bl,x,bt;
    function bz(){return '<div class="kb-bz">'+T.map(function(t,i){return '<button type="button" data-a="bz" data-v="'+i+'" style="--c:'+t.c+'"'+(t.bot||bl[i]||on>-1?" disabled":"")+' class="'+(on===i?"hot":"")+'">'+(t.bot?"🤖 ":"🔔 ")+esc(t.n)+'<small>'+(bl[i]?"gesperrt":t.bot?"buzzert selbst":"Taste "+KEYS[i].toUpperCase())+'</small></button>';}).join("")+'</div>';}
    function re(){G.$(".kb-bz").outerHTML=bz();}
    function botArm(){var i=T.findIndex(function(t){return t.bot;});if(i>-1&&!bl[i])bt=G.after(K.rnd(5500,13000)+x.q.length*30,function(){buzz(i);});}
    function ask(){
      if(n>=G.opt.r){G.end({});return;}
      n++;on=-1;bl=T.map(function(){return false;});x=G.q();
      G.html('<div class="k-top"><b>Frage '+n+' von '+G.opt.r+'</b></div>'+G.board(-1)+bz()+'<div id="kQ"></div>');
      G.ask("#kQ",x,{locked:true,sec:10,next:ask,label:n>=G.opt.r?"Zum Ergebnis":"Nächste Frage",judge:function(i){if(i===x.a)return true;wrong(i);return false;},onTime:function(){wrong(-1);},lateText:"Niemand hat es gewusst.",
        onAns:function(r){if(r.ok&&on>-1){T[on].p+=100;T[on].ok++;if(T[on].bot){G.right--;G.miss(x);}}score();},msg:function(r){return r.ok?esc(T[on].n)+": +100 Punkte.":"";}});
      G.A.row.innerHTML=K.btn("Niemand weiß es: auflösen","give");G.top();botArm();
    }
    function score(){G.$(".k-teams").outerHTML=G.board(on);}
    function buzz(i){
      if(on>-1||bl[i]||G.A.done)return;on=i;G.off(bt);G.sfx("lock");re();score();G.A.lock(false);G.A.row.innerHTML="";
      if(T[i].bot){G.A.lock(true);G.after(1500,function(){var w=[0,1,2,3].filter(function(k){return k!==x.a&&G.A.out.indexOf(k)<0;});var k=Math.random()<.6?x.a:K.one(w);G.A.lock(false);G.A.press(k);});}
      else G.A.start(10);
    }
    function wrong(i){
      T[on].p-=50;bl[on]=true;G.sfx("no");if(G.A.iv)G.off(G.A.iv);if(i>-1)G.A.kick(i);on=-1;score();
      if(bl.every(Boolean)||G.A.out.length>=3){G.A.finish(-1);re();return;}
      G.A.lock(true);re();G.A.row.innerHTML=K.btn("Niemand weiß es: auflösen","give");botArm();
    }
    G.acts.bz=function(i){if(!T[i].bot)buzz(+i);};G.acts.give=function(){if(on<0){G.off(bt);G.A.finish(-1);re();}};
    G.key=function(k){var i=KEYS.indexOf(k);if(k==="z")i=2;if(i>-1&&T[i]&&!T[i].bot&&on<0){buzz(i);return true;}};
    ask();
  }});

/* 9 60-Second Sprint */
K.def({id:"sprint",title:"60-Sekunden-Sprint",logo:["60 Sekunden","Sprint"],color:"#3DDC97",need:20,
  tag:"So viele richtige Antworten wie möglich, bevor die Zeit abläuft.",
  rules:["Die Uhr läuft durch. Antworte so schnell du kannst.","Jede richtige Antwort bringt <b>100 Punkte</b>, ab drei in Folge 150.","Eine falsche Antwort kostet Zeit: Die richtige Lösung bleibt kurz stehen.","Am Schluss siehst du alle Fragen, die du wiederholen solltest."],
  o:[K.players(1,4,false),K.sel("t","Dauer",[[60,"60 Sekunden"],[90,"90 Sekunden"],[120,"2 Minuten"]],60)],
  start:function(G){
    var T=G.teams,k=-1,end,st,short=G.items.slice().sort(function(a,b){return a.q.length+a.o.join("").length-b.q.length-b.o.join("").length;});
    G.items=short.slice(0,Math.max(60,Math.ceil(short.length*.7)));
    function turn(){k++;if(k>=T.length){G.end({win:T.length<2&&T[0].ok>=12,text:T.length<2?T[0].ok+" richtige Antworten in "+G.opt.t+" Sekunden.":""});return;}
      if(!k&&T.length<2)return go();
      G.html(G.board(k)+'<div class="k-end"><h3>'+esc(T[k].n)+'</h3><p>'+G.opt.t+' Sekunden. Bereit?</p><div class="k-row c">'+K.btn("Los!","go","","pri big")+'</div></div>');}
    function go(){
      st=0;end=Date.now()+G.opt.t*1000;G.html(G.board(k)+'<div class="k-scene"><div class="kb-t">'+G.opt.t+'</div><div class="kb-line"><i></i></div></div><div class="k-top"><b id="kN">0 richtig</b><span class="k-pts r">0</span></div><div id="kQ"></div>');
      var iv=G.every(100,function(){var l=Math.max(0,end-Date.now()),s=Math.ceil(l/1000),c=G.$(".kb-t");if(!c)return;c.textContent=s;c.classList.toggle("low",s<=10);G.$(".kb-line i").style.width=l/G.opt.t/10+"%";if(!l){G.off(iv);if(G.A){G.off(G.A.iv);G.A.done=true;}G.A=null;G.sfx("win");turn();}});
      ask();
    }
    function ask(){if(Date.now()>=end)return;var t=T[k];G.ask("#kQ",G.q(),{fast:true,next:ask,onAns:function(r){if(r.ok){st++;t.ok++;t.p+=st>=3?150:100;}else st=0;G.$("#kN").textContent=t.ok+" richtig"+(st>=3?" · Serie "+st:"");G.$(".k-top .k-pts").textContent=num(t.p);}});}
    G.acts.go=go;turn();
  }});

/* 10 Overclocked */
function gauge(mhz,f){var a=Math.PI*(1-f),x=200+130*Math.cos(a),y=150-130*Math.sin(a),h=f>.75?"#FF5E5E":f>.45?"#F5B84B":"#3DDC97";
  return '<div class="k-scene"><svg viewBox="0 0 400 172" style="max-height:172px"><path d="M60 150A140 140 0 0 1 340 150" fill="none" stroke="#13202B" stroke-width="20"/><path d="M60 150A140 140 0 0 1 '+(200+140*Math.cos(a)).toFixed(1)+' '+(150-140*Math.sin(a)).toFixed(1)+'" fill="none" stroke="'+h+'" stroke-width="20"/><path d="M200 150L'+x.toFixed(1)+' '+y.toFixed(1)+'" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="200" cy="150" r="10" fill="#fff"/><text x="200" y="112" text-anchor="middle" font-size="30" font-weight="700" fill="'+h+'">'+(mhz/1000).toLocaleString("de-DE",{minimumFractionDigits:1})+' GHz</text></svg></div>';}
K.def({id:"overclock",title:"Übertaktet",logo:["Über","taktet"],color:"#FF7A3C",need:20,
  tag:"Mit jeder Frage wird die Antwortzeit kürzer. Wie weit kannst du übertakten?",
  rules:["Für die erste Frage hast du <b>25 Sekunden</b>, dann wird es immer weniger.","Nach <b>drei Fehlern</b> überhitzt der Prozessor, und die Show ist zu Ende.","Je höher der Takt, desto mehr Punkte bringt eine Antwort.","Nach jeder Antwort kannst du die Erklärung in Ruhe lesen."],
  o:[],unit:function(n){return n+" Fragen geschafft";},
  start:function(G){
    var n=0,p=0,err=0;
    function ask(){
      if(err>=3){G.end({title:"Überhitzt!",pts:p,text:G.right+" richtige Antworten. Höchster Takt: "+((1+n*.2).toFixed(1)).replace(".",",")+" GHz.",win:n>=20});return;}
      n++;var sec=Math.max(5,Math.round(25*Math.pow(.93,n-1))),v=80+n*20;
      G.html('<div class="k-top"><b>Frage '+n+'</b><span>'+sec+' Sekunden · '+v+' Punkte</span><span aria-label="'+err+' Fehler">'+"🔥".repeat(err)+"❄️".repeat(3-err)+'</span><span class="k-pts r">'+num(p)+'</span></div>'+gauge(1000+n*200,Math.min(1,n/25))+'<div id="kQ"></div>');
      G.ask("#kQ",G.q(),{sec:sec,next:ask,label:function(){return err>=3?"Zum Ergebnis":"Weiter";},onAns:function(r){if(r.ok)p+=v;else err++;G.$(".k-pts").textContent=num(p);},msg:function(r){return r.ok?"+"+v+" Punkte.":err>=3?"Der Prozessor ist überhitzt.":"Noch "+(3-err)+" Fehler"+" bis zur Überhitzung.";}});G.top();
    }
    ask();
  }});

/* 11 Packet Rush */
K.def({id:"packet",title:"Paketjagd",logo:["Paket","jagd"],color:"#4FA3FF",bot:true,
  tag:"Die Frage kommt Wort für Wort an. Wer früher antwortet, bekommt mehr Punkte.",
  rules:["Die Frage kommt in <b>Paketen</b> an, Wort für Wort. Die vier Antworten siehst du von Anfang an.","Antworte, sobald du die Frage erkennst: Die Punkte sinken von <b>1.000 auf 200</b>.","Eine falsche Antwort bringt keine Punkte. Zu früh raten lohnt sich also nicht."],
  o:[K.players(1,4,true),K.sel("sp","Tempo",[[900,"langsam"],[600,"normal"],[380,"schnell"]],600),K.sel("r","Fragen pro Team",[[5,"5"],[8,"8"],[10,"10"]],8)],
  start:function(G){
    var T=G.teams,i=-1,tot=T.length*G.opt.r,lng=G.items.filter(function(x){return x.q.split(" ").length>=7;});if(lng.length>=tot)G.items=lng;
    function ask(){
      i++;if(i>=tot){G.end({win:T.length<2&&T[0].p>=G.opt.r*550});return;}
      var t=T[i%T.length],x=G.q(),w=x.q.split(" "),k=0,v=1000,full=0;
      G.html('<div class="k-top"><b>Frage '+(Math.floor(i/T.length)+1)+' von '+G.opt.r+'</b><span class="k-pts r" id="kP">1.000</span></div>'+G.board(i%T.length)+G.who(t)+(T.length<2?'<p class="k-small">Punkte bisher: '+num(t.p)+'</p>':'')+'<div id="kQ"></div>');
      G.ask("#kQ",x,{locked:true,qh:'<span class="kb-pkt" aria-live="off"></span>',bot:false,next:ask,label:i===tot-1?"Zum Ergebnis":"Weiter",onAns:function(r){G.off(iv);if(r.ok){t.p+=v;t.ok++;}if(t.bot&&r.ok)G.right--;G.A.host.querySelector(".k-q").textContent=x.q;var b=G.$(".k-team.on b");if(b)b.textContent=num(t.p);},msg:function(r){return r.ok?"+"+num(v)+" Punkte.":"";}});
      var bx=G.$(".kb-pkt"),iv=G.every(G.opt.sp,function(){
        if(k<w.length){var s=document.createElement("span");s.textContent=w[k++];bx.appendChild(s);if(k===Math.min(3,w.length)&&!t.bot)G.A.lock(false);v=Math.round((1000-500*k/w.length)/10)*10;}
        else{full++;v=Math.max(200,500-full*20);if(full>40){G.A.finish(-1);return;}}
        G.$("#kP").textContent=num(v);
      });
      if(t.bot)G.after(G.opt.sp*w.length*(.6+Math.random()*.6),function(){G.A.lock(false);G.A.press(Math.random()<.6?x.a:(x.a+K.rnd(1,3))%4);});
      G.top();
    }
    ask();
  }});

/* 12 Timeout */
K.def({id:"timeout",title:"Heißer Server",logo:["Heißer","Server"],color:"#F25F8A",bot:true,need:20,
  tag:"Ein versteckter Timer läuft. Antworte richtig und gib die Frage schnell weiter.",
  rules:["Irgendwann läuft der <b>unsichtbare Timer</b> ab. Wer dann dran ist, verliert ein Leben.","Nur mit einer <b>richtigen</b> Antwort gibst du den heißen Server weiter.","Nach einer falschen Antwort bekommst du sofort eine neue Frage.","Wer als Letztes noch Leben hat, gewinnt."],
  o:[K.players(1,4,true,2),K.sel("l","Leben",[[2,"2"],[3,"3"]],2)],
  start:function(G){
    var T=G.teams,on=0,boom,act=false;T.forEach(function(t){t.p=G.opt.l;});
    function hearts(t){return t.p?"❤️".repeat(t.p):"–";}
    function alive(){return T.filter(function(t){return t.p>0;});}
    function pass(){do{on=(on+1)%T.length;}while(T[on].p<1);}
    function round(){act=true;var ms=K.rnd(18000,50000);boom=G.after(ms,blow);ask();}
    function ask(){
      if(!act)return;var t=T[on],ti=G.$("#kTop");
      var h=G.board(on,hearts)+'<div class="k-scene kb-bomb"><span>🔥🖥️🔥</span></div>'+G.who(t,t.n==="Du"?"hast den heißen Server":"hat den heißen Server");
      if(ti)ti.innerHTML=h;else G.html('<div id="kTop">'+h+'</div><div id="kQ"></div>');
      G.ask("#kQ",G.q(),{fast:true,bot:t.bot,skill:.7,botMs:K.rnd(2200,5200),onAns:function(r){if(r.ok&&!t.bot)t.ok++;if(r.ok&&t.bot)G.right--;},next:function(r){if(r.ok)pass();ask();}});
    }
    function blow(){
      act=false;var t=T[on];if(G.A){G.off(G.A.iv);G.A.done=true;}t.p--;G.sfx("no");
      var end=alive().length<2;
      G.html(G.board(on,hearts)+'<div class="k-end k-shake"><h3>Timeout!</h3><div class="p">💥</div><p>'+esc(t.n)+(t.n==="Du"?" verlierst":" verliert")+' ein Leben'+(t.p<1?(t.n==="Du"?" und bist raus.":" und ist raus."):".")+'</p><div class="k-row c">'+K.btn(end?"Zum Ergebnis":"Nächste Runde","nx","","pri big")+'</div></div>');
      G.acts.nx=function(){if(end){var w=alive()[0];G.end({title:w.n==="Du"?"Du gewinnst!":w.n+" gewinnt!",pts:T.filter(function(q){return !q.bot;}).reduce(function(a,q){return Math.max(a,q.p*300+q.ok*50);},0),lvl:G.right,val:hearts,win:!w.bot});return;}if(T[on].p<1)pass();round();};
    }
    G.html('<div class="k-end"><h3>Bereit?</h3><p>'+esc(T[0].n)+(T[0].n==="Du"?" fängst":" fängt")+' an. Ab jetzt läuft der versteckte Timer.</p><div class="k-row c">'+K.btn("Start","st","","pri big")+'</div></div>');
    G.acts.st=function(){G.html("");round();};
  }});

/* 13 Rapid Reboot */
K.def({id:"reboot",title:"Blitzneustart",logo:["Blitz","neustart"],color:"#9BE15D",
  tag:"Zehn Fragen. Dann kommen nur die falschen zurück, diesmal gegen die Uhr.",
  rules:["Im ersten Durchgang beantwortest du <b>zehn Fragen</b> ohne Zeitdruck.","Dann startet das System neu: Jede verpasste Frage kommt noch einmal, mit nur <b>12 Sekunden</b>.","Es geht weiter, bis alle Fragen richtig sind, höchstens vier Durchgänge.","Punkte: 100 im ersten Durchgang, danach 60, 40 und 20."],
  o:[],unit:function(n){return n+(n===1?" Durchgang":" Durchgänge");},
  start:function(G){
    var ps=1,Q=G.qs(10,true),i=0,bad=[],p=0,V=[0,100,60,40,20],st={};
    function ask(){
      if(i>=Q.length){
        if(!bad.length||ps>=4){G.missed=bad.slice();G.end({title:bad.length?"Neustart nötig":"System läuft wieder!",pts:p,lvl:ps,win:!bad.length&&ps<3,text:bad.length?"Diese Fragen sind noch offen.":"Alle zehn Fragen sind gelöst, nach "+ps+(ps===1?" Durchgang.":" Durchgängen.")});return;}
        ps++;Q=K.shuffle(bad).map(function(x){return K.mix(x);});bad=[];i=0;G.sfx("joker");
        G.html('<div class="k-end k-pop"><h3>Reboot …</h3><div class="p">'+Q.length+(Q.length===1?" Frage":" Fragen")+'</div><p>Diese Fragen kommen noch einmal, mit 12 Sekunden Zeit. Hast du dir die Lösungen gemerkt?</p><div class="k-row c">'+K.btn("Neu starten","go","","pri big")+'</div></div>');return;
      }
      var x=Q[i];G.html('<div class="k-top"><b>Durchgang '+ps+'</b><span class="k-dots">'+Q.map(function(_,k){return '<i class="'+(k===i?"cur":k<i?st[k]:"")+'"></i>';}).join("")+'</span><span class="k-pts r">'+num(p)+'</span></div><div id="kQ"></div>');
      G.ask("#kQ",x,{sec:ps>1?12:0,next:function(){i++;ask();},onAns:function(r){st[i]=r.ok?"ok":"no";if(r.ok)p+=V[ps];else bad.push(x);G.$(".k-pts").textContent=num(p);},msg:function(r){return r.ok?"+"+V[ps]+" Punkte.":"Merke dir die Lösung, die Frage kommt zurück.";}});G.top();
    }
    G.acts.go=ask;ask();
  }});
})();
