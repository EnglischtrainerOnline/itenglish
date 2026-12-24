/* Quiz Zone, Shows 27 bis 33: Wörter und Buchstaben. Begriffe: lexicon.json und lexplus-*.json (über quizshows.js), eigene Inhalte: qs-data.js */
(function(){
"use strict";
var K=window.GWKit,esc=K.esc,num=K.num;
K.css('.kw-p{display:flex;flex-wrap:wrap;gap:8px 26px;justify-content:center;padding:18px 12px}.kw-p span{display:flex;gap:5px;flex-wrap:nowrap}.kw-p i{display:grid;place-items:center;width:clamp(22px,3.6vw,44px);height:clamp(32px,5vw,58px);border-radius:7px;background:#F2F7FA;color:#04141C;font:700 clamp(18px,3vw,34px)/1 Outfit,var(--display);font-style:normal;text-transform:uppercase}.kw-p i.h{background:#12506A;color:transparent}.kw-p i.n{animation:kPop .4s}'+
'.kw-w{position:relative;width:min(250px,60vw);aspect-ratio:1;margin:12px auto}.kw-w svg{transition:transform 3s cubic-bezier(.15,.7,.15,1)}.kw-w:after{content:"";position:absolute;left:50%;top:-6px;margin-left:-12px;border:12px solid transparent;border-top:22px solid #fff}'+
'.kw-k{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.kw-k button{width:42px;height:44px;border-radius:9px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:700 18px Outfit,var(--display);cursor:pointer}.kw-k button:disabled{opacity:.25;cursor:default}.kw-k button:hover:not(:disabled){border-color:var(--k)}'+
'.kw-r{padding:8px}.kw-c{font:500 18px/1.45 var(--body);color:var(--text);margin:0 0 6px}'+
'.kw-n{padding:26px 16px;text-align:center;font:700 clamp(28px,5vw,54px)/1.15 Outfit,var(--display);color:#fff;overflow-wrap:anywhere}.kw-n em{font-style:normal;color:var(--k)}.kw-n small{display:block;font:500 clamp(16px,2.2vw,22px)/1.3 var(--body);color:var(--muted);margin-top:8px}'+
'.kw-sp{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;font:700 26px var(--mono,monospace)}.kw-sp i{font-style:normal;padding:2px 7px;border-radius:6px;background:rgba(61,220,151,.18);color:var(--ok)}.kw-sp i.x{background:rgba(229,96,79,.2);color:#FF8A7A}'+
'@media (max-width:600px){.kw-k button{width:36px;height:42px}.kw-p{gap:8px 14px}.kw-p span{gap:3px}}');
function tiles(w,shown,fresh){return w.split(" ").map(function(p){return '<span>'+p.split("").map(function(c){var o=!/[a-z]/i.test(c)||shown.indexOf(c.toLowerCase())>-1;return '<i class="'+(o?(fresh&&c.toLowerCase()===fresh?"n":""):"h")+'">'+(o?esc(c):"")+'</i>';}).join("")+'</span>';}).join("");}
function expl(w){return '<small><b>'+esc(w.t)+'</b> = '+esc(w.d)+'. '+esc(w.en)+'</small>'+K.duckTerm(w.t);}
function asMiss(w){return {q:K.mask(K.sent(w.en)[0],w.t),o:[w.t+" = "+w.d],a:0,noDuck:true};}

/* 27 Spin the Server */
var SEG=[["100","#12958F"],["300","#3C86C9"],["200","#8A5BE0"],["CRASH","#C73A3A"],["500","#E3A72E"],["150","#12958F"],["400","#3C86C9"],["LAG","#4C6A86"],["250","#8A5BE0"],["350","#D9487D"],["800","#E3A72E"],["200","#1F9D6B"]];
function wheel(){var s="",n=SEG.length,i;for(i=0;i<n;i++){var a=(i-.5)*2*Math.PI/n,b=(i+.5)*2*Math.PI/n,p=function(z){return (120+116*Math.sin(z)).toFixed(1)+" "+(120-116*Math.cos(z)).toFixed(1);};s+='<path d="M120 120L'+p(a)+'A116 116 0 0 1 '+p(b)+'Z" fill="'+SEG[i][1]+'" stroke="#04141C" stroke-width="2"/><text x="120" y="32" text-anchor="middle" font-size="'+(SEG[i][0].length>3?13:20)+'" font-weight="700" fill="#fff" transform="rotate('+i*360/n+' 120 120)">'+SEG[i][0]+'</text>';}
  return '<div class="kw-w"><svg viewBox="0 0 240 240" style="font-family:Outfit,sans-serif">'+s+'<circle cx="120" cy="120" r="22" fill="#04141C" stroke="#fff" stroke-width="3"/><text x="120" y="128" text-anchor="middle" font-size="22">🖥️</text></svg></div>';}
K.def({id:"spin",title:"Spin the Server",logo:["Spin the","Server"],color:"#F5B84B",src:"words",need:8,mc:K.defMC,
  tag:"Dreh am Rad, rate Buchstaben und löse den IT-Begriff.",
  rules:["<b>Drehen</b>, dann einen Buchstaben wählen. Jeder Treffer bringt die Punkte vom Rad.","<b>CRASH</b>: Deine Punkte dieser Runde sind weg. <b>LAG</b>: Der Zug ist verloren.","Weißt du den Begriff? Dann <b>lösen</b>: Das bringt 500 Extrapunkte und sichert deine Runde.","Allein hast du zehn Drehungen pro Begriff. Drei Begriffe pro Spiel."],
  o:[K.players(1,4,false)],unit:function(n){return n+" von 3 gelöst";},
  start:function(G){
    var T=G.teams,P=G.items.filter(function(w){return w.t.length>=9&&w.t.length<=26&&/ /.test(w.t)&&w.t.split(" ").every(function(p){return p.length<13;});}),n=0,w,sh,on=-1,rot=0,left,st,val,won=0;
    if(P.length<3)P=G.items.filter(function(x){return x.t.length>=6;});P=K.shuffle(P);
    function round(){n++;if(n>3){G.end({lvl:won,win:T.length<2&&won===3});return;}w=P[n-1];sh=[];left=10;T.forEach(function(t){t.r=0;});on=(n-1)%T.length;draw("Dreh das Rad.");st="spin";ctl();}
    function draw(m){
      G.html('<div class="k-top"><b>Begriff '+n+' von 3</b><span>'+esc(w.c)+'</span>'+(T.length<2?'<span>Noch '+left+' Drehungen</span><span class="r">Runde: <span class="k-pts">'+num(T[0].r)+'</span></span>':'')+'</div>'+G.board(on,function(t){return num(t.p)+(t.r?" <small>+"+num(t.r)+"</small>":"");})+'<div class="k-scene kw-p" id="kP" role="img" aria-label="Verdeckter Begriff">'+tiles(w.t,sh)+'</div><div class="k-duo"><div class="k-scene">'+wheel()+'</div><div class="k-card">'+G.who(T[on])+'<div class="k-msg" style="margin:0" role="status">'+m+'</div><div id="kC" style="margin-top:12px"></div></div></div>');
      var s=G.$(".kw-w svg");s.style.transition="none";s.style.transform="rotate("+rot+"deg)";
    }
    function ctl(){
      var c=G.$("#kC");
      if(st==="spin")c.innerHTML='<div class="k-row">'+K.btn("Drehen","spin","","pri big")+K.btn("Lösen","solve","","big")+K.btn("Deutsch zeigen (−100)","de","","",!!w.sd)+'</div>'+(w.sd?'<p class="kw-c" style="margin-top:12px">Deutsch: '+esc(w.d)+'</p>':'');
      else if(st==="let")c.innerHTML='<div class="kw-k">'+"abcdefghijklmnopqrstuvwxyz".split("").map(function(l){return '<button type="button" data-a="let" data-v="'+l+'"'+(sh.indexOf(l)>-1?" disabled":"")+'>'+l.toUpperCase()+'</button>';}).join("")+'</div>';
      else if(st==="solve"){c.innerHTML=K.input("Type the whole term","Lösen");G.$("#kIn").focus({preventScroll:true});}
      else c.innerHTML="";
    }
    function pass(m){if(T.length>1)on=(on+1)%T.length;else if(left<1){lost();return;}st="spin";draw(m);ctl();}
    function spin(){
      left--;st="wait";ctl();G.sfx("joker");var k=K.rnd(0,SEG.length-1),step=360/SEG.length;rot=Math.ceil(rot/360)*360+1080+(360-k*step)+K.rnd(-10,10);var s=G.$(".kw-w svg");s.getBoundingClientRect();s.style.transition="";s.style.transform="rotate("+rot+"deg)";
      G.after(G.C.reduced()?300:3100,function(){var v=SEG[k][0],t=T[on];if(v==="CRASH"){t.r=0;G.sfx("no");pass('<b class="no">CRASH!</b> '+(T.length>1?esc(t.n)+" verliert die Rundenpunkte.":"Deine Rundenpunkte sind weg."));}else if(v==="LAG"){G.sfx("no");pass('<b class="no">LAG!</b> Dieser Zug ist verloren.');}else{val=+v;st="let";G.$(".k-msg").innerHTML='<b class="ok">'+v+' Punkte</b> pro Treffer. Wähle einen Buchstaben.';ctl();}});
    }
    function letter(l){
      if(st!=="let"||sh.indexOf(l)>-1)return;sh.push(l);var c=w.t.toLowerCase().split(l).length-1,t=T[on];
      if(c){t.r+=c*val;G.sfx("ok");var open=w.t.toLowerCase().replace(/[^a-z]/g,"").split("").every(function(x){return sh.indexOf(x)>-1;});if(open){solved("");return;}st="spin";if(T.length<2&&left<1){st="solve";draw(c+" × "+l.toUpperCase()+". Keine Drehungen mehr: Jetzt musst du lösen.");G.$("#kP").innerHTML=tiles(w.t,sh,l);ctl();return;}draw('<b class="ok">'+c+" × "+l.toUpperCase()+'</b>: +'+num(c*val)+' Punkte.');G.$("#kP").innerHTML=tiles(w.t,sh,l);ctl();}
      else{G.sfx("no");pass('<b class="no">Kein '+l.toUpperCase()+'.</b>');}
    }
    function solved(){var t=T[on],b=500;t.p+=t.r+b;t.ok++;won++;G.right++;G.sfx("win");show('<b class="ok">Gelöst!</b> '+(T.length>1?esc(t.n)+": ":"")+num(t.r)+' + '+b+' Punkte.');}
    function lost(){G.sfx("no");G.miss(asMiss(w));show('<b class="no">Nicht gelöst.</b>');}
    function show(m){T.forEach(function(t){t.r=0;});G.html('<div class="k-top"><b>Begriff '+n+' von 3</b>'+(T.length<2?'<span class="k-pts r">'+num(T[0].p)+'</span>':'')+'</div>'+G.board(-1)+'<div class="k-scene kw-p">'+tiles(w.t,w.t.toLowerCase().split(""))+'</div><div class="k-card"><div class="k-msg" style="margin:0" role="status">'+m+expl(w)+'</div><div class="k-row">'+K.btn(n<3?"Nächster Begriff":"Zum Ergebnis","nx","","pri big")+'</div></div>');}
    G.acts={spin:spin,solve:function(){st="solve";ctl();},let:letter,nx:round,de:function(){w.sd=1;T[on].r=Math.max(0,T[on].r-100);ctl();},submit:function(v){if(st!=="solve"||!v.trim())return;if(K.same(v,w.t))solved();else if(T.length<2&&left<1)lost();else{G.sfx("no");pass('<b class="no">„'+esc(v)+'“ ist falsch.</b>');}}};
    G.key=function(k){if(st==="let"&&/^[a-z]$/.test(k)){letter(k);return true;}};
    round();
  }});

/* 28 Letter by Letter */
K.def({id:"letters",title:"Letter by Letter",logo:["Letter","by Letter"],color:"#4FE3D6",src:"words",need:8,mc:K.defMC,
  tag:"Der Begriff erscheint Buchstabe für Buchstabe, und die Punkte schmelzen.",
  rules:["Du liest eine Erklärung, der Begriff fehlt. Alle paar Sekunden erscheint ein <b>Buchstabe</b>.","Tippe den Begriff ein, sobald du ihn erkennst. Je früher, desto mehr Punkte.","Ein falscher Versuch kostet 100 Punkte.","Acht Begriffe pro Spiel."],
  o:[K.sel("sp","Tempo",[[3500,"langsam"],[2200,"normal"],[1400,"schnell"]],2200)],
  start:function(G){
    var P=K.shuffle(G.items.filter(function(w){return w.t.length>=5&&w.t.length<=20&&K.mask(w.en,w.t).indexOf("_____")>-1;})),n=0,p=0,w,ps,v,iv,R=Math.min(8,P.length),step;
    function show(){var k=-1;return w.t.split(" ").map(function(q){var h='<span>'+q.split("").map(function(c){k++;var o=ps.indexOf(k)<0;return '<i class="'+(o?"":"h")+'">'+(o?esc(c):"")+'</i>';}).join("")+'</span>';k++;return h;}).join("");}
    function next(){
      if(n>=R){G.end({pts:p,win:G.right>=R*.75,text:G.right+" von "+R+" Begriffen erkannt."});return;}
      w=P[n++];ps=K.shuffle(w.t.split("").map(function(c,i){return /[a-z]/i.test(c)?i:-1;}).filter(function(i){return i>-1;}));v=1000;step=Math.floor(900/ps.length);
      G.html('<div class="k-top"><b>Begriff '+n+' von '+R+'</b><span>Dieser Begriff: <span class="k-pts" id="kV">1.000</span></span><span class="r">Gesamt: <span class="k-pts">'+num(p)+'</span></span></div><div class="k-scene kw-p" id="kP">'+show()+'</div><div class="k-card"><div class="k-meta">'+esc(w.lf+" · "+w.c)+'</div><p class="kw-c">'+esc(K.sent(K.mask(w.en,w.t)).slice(0,2).join(" "))+'</p>'+K.input("Type the term","Prüfen")+'<div class="k-msg" role="status"></div><div class="k-row"></div></div>');
      G.$("#kIn").focus({preventScroll:true});
      iv=G.every(G.opt.sp,function(){ps.pop();v=Math.max(50,v-step);G.$("#kP").innerHTML=show();G.$("#kV").textContent=num(v);if(!ps.length)done(false);});G.top();
    }
    function done(ok){G.off(iv);ps=[];if(ok){p+=v;G.right++;}else G.miss(asMiss(w));G.sfx(ok?"ok":"no");G.$("#kP").innerHTML=show();G.$(".k-in").remove();G.$(".k-msg").innerHTML='<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig!":"Der Begriff ist komplett aufgedeckt.")+'</b>'+(ok?" +"+num(v)+" Punkte.":"")+expl(w);G.$(".k-row").innerHTML=K.btn(n>=R?"Zum Ergebnis":"Nächster Begriff","nx","","pri big");G.$('[data-a="nx"]').focus({preventScroll:true});}
    G.acts={nx:next,submit:function(x,f){if(!x.trim())return;if(K.same(x,w.t))done(true);else{v=Math.max(50,v-100);G.sfx("no");G.$("#kV").textContent=num(v);G.$(".k-msg").innerHTML='<b class="no">„'+esc(x)+'“ ist es nicht.</b>';f.querySelector("input").value="";}}};
    next();
  }});

/* 29 A to Z */
K.def({id:"atoz",title:"A to Z",logo:["A","to Z"],color:"#8FB3FF",src:"words",need:30,mc:K.defMC,
  tag:"Ein Fachbegriff für jeden Buchstaben des Alphabets.",
  rules:["Zu jedem Buchstaben gibt es eine Erklärung. Der gesuchte Begriff <b>beginnt</b> mit diesem Buchstaben.","Tippe ihn ein oder drücke <b>Später</b>. Übersprungene Buchstaben kommen in der nächsten Runde wieder.","Richtig bringt 100 Punkte, mit deutscher Hilfe 60.","Buchstaben ohne passenden Begriff in deinem Lernfeld fallen weg."],
  o:[K.sel("t","Zeit",[[0,"Ohne Zeitlimit"],[180,"3 Minuten"],[300,"5 Minuten"],[480,"8 Minuten"]],300)],unit:function(n){return n+" Buchstaben gelöst";},
  start:function(G){
    var by={},A,i=0,p=0,end=Date.now()+G.opt.t*1000,iv,wait=false;
    K.shuffle(G.items).forEach(function(w){var l=w.t[0].toUpperCase();if(w.t.length<=18&&K.mask(w.en,w.t).indexOf("_____")>-1&&(!by[l]||(by[l].t.indexOf(" ")>-1&&w.t.indexOf(" ")<0)))by[l]=w;});
    A=Object.keys(by).sort().map(function(l){return {l:l,w:by[l],s:""};});
    function ring(){var n=A.length;return '<svg viewBox="0 0 300 300" style="max-height:300px">'+A.map(function(a,k){var z=k*2*Math.PI/n,x=150+128*Math.sin(z),y=150-128*Math.cos(z);return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="14.5" fill="'+(a.s==="ok"?"#3DDC97":a.s==="no"?"#E5604F":k===i?"#F5B84B":"#1D4A66")+'"/><text x="'+x.toFixed(1)+'" y="'+(y+5.5).toFixed(1)+'" text-anchor="middle" font-size="16" font-weight="700" fill="'+(a.s==="ok"||k===i&&!a.s?"#04141C":"#fff")+'">'+a.l+'</text>';}).join("")+'<text x="150" y="146" text-anchor="middle" font-size="62" font-weight="700" fill="#fff">'+A[i].l+'</text><text x="150" y="182" text-anchor="middle" font-size="22" fill="#8FB3FF" id="kCl"></text></svg>';}
    function open(){return A.filter(function(a){return !a.s;}).length;}
    function fin(){G.off(iv);A.forEach(function(a){if(!a.s)G.miss(asMiss(a.w));});G.end({pts:p,win:G.right>=A.length*.7,text:G.right+" von "+A.length+" Buchstaben gelöst."});}
    function go(d){if(!open()){fin();return;}if(d)do{i=(i+1)%A.length;}while(A[i].s);wait=false;draw();}
    function draw(){
      var w=A[i].w;G.html('<div class="k-top"><b>'+open()+' Buchstaben offen</b><span class="k-pts r">'+num(p)+'</span></div><div class="k-duo"><div class="k-scene kw-r">'+ring()+'</div><div class="k-card"><div class="k-meta">'+esc(w.lf+" · "+w.c)+'</div><h3 class="k-q">It starts with '+A[i].l+'. '+w.t.length+' characters.</h3><p class="kw-c">'+esc(K.mask(w.en,w.t))+'</p>'+(A[i].de?'<p class="kw-c">Deutsch: <b>'+esc(w.d)+'</b></p>':'')+K.input("Begins with "+A[i].l,"Prüfen")+'<div class="k-msg" role="status"></div><div class="k-row">'+K.btn("Später","skip","","big")+K.btn("Deutsch zeigen","de","","",!!A[i].de)+K.btn("Lösung zeigen","sol")+'</div></div></div>');
      G.$("#kIn").focus({preventScroll:true});clock();
    }
    function clock(){if(!G.opt.t)return;var s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=G.$("#kCl");if(c)c.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");if(!s)fin();}
    function done(ok){var a=A[i],v=a.de?60:100;wait=true;a.s=ok?"ok":"no";if(ok){p+=v;G.right++;}else G.miss(asMiss(a.w));G.sfx(ok?"ok":"no");G.$(".k-scene").innerHTML=ring();clock();G.$(".k-pts").textContent=num(p);G.$(".k-in").remove();G.$(".k-msg").innerHTML='<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig! +"+v+" Punkte.":"Die Lösung:")+'</b> <b>'+esc(a.w.t)+'</b> = '+esc(a.w.d);G.$(".k-row").innerHTML=K.btn(open()?"Weiter":"Zum Ergebnis","nx","","pri big");G.$('[data-a="nx"]').focus({preventScroll:true});}
    G.acts={skip:function(){go(1);},nx:function(){go(1);},de:function(){A[i].de=1;draw();},sol:function(){done(false);},submit:function(v){if(wait||!v.trim())return;if(K.same(v,A[i].w.t))done(true);else{G.sfx("no");G.$(".k-msg").innerHTML='<b class="no">„'+esc(v)+'“ ist es nicht.</b> Versuch es noch einmal oder drücke Später.';G.$("#kIn").value="";}}};
    if(G.opt.t)iv=G.every(500,clock);draw();
  }});

/* 30 Acronym Arena */
K.def({id:"acronym",title:"Acronym Arena",logo:["Acronym","Arena"],color:"#FF8A5B",src:"own",mc:K.MC.acro,bot:true,
  tag:"Echte Bedeutung oder frei erfunden? Entscheide schnell.",
  rules:["Du siehst eine Abkürzung mit einer Bedeutung. Ist sie <b>real</b> oder <b>invented</b>?","Manche Erfindungen klingen sehr echt.","Serien bringen Extrapunkte."],
  o:[K.players(1,4,true),K.sel("r","Aufgaben pro Team",[[8,"8"],[12,"12"],[16,"16"]],12),K.secs(0,[0,8,12,20])],
  start:function(G){
    var it=window.GWData.acro.map(function(r){var f=Math.random()<.5;return {q:r[0]+": "+(f?r[2]:r[1]),o:["Real","Invented"],a:f?1:0,e:r[0]+" = "+r[1]+". "+r[3],ac:r[0],m:f?r[2]:r[1]};});
    K.round(G,{items:it,n:G.opt.r,sec:G.opt.sec,skin:function(x){return '<div class="k-scene kw-n k-pop"><em>'+esc(x.ac)+'</em><small>“'+esc(x.m)+'”</small></div>';},qh:function(){return "Real or invented?";}});
  }});

/* 31 Collocation Clash */
K.def({id:"colloc",title:"Collocation Clash",logo:["Collocation","Clash"],color:"#D9487D",src:"own",mc:K.MC.colloc,bot:true,
  tag:"Welches Verb gehört zum Nomen? Do, make, run oder doch take?",
  rules:["Zu jedem Nomen passt nur <b>eines</b> der vier Verben.","Die falschen Verben sind oft wörtliche Übersetzungen aus dem Deutschen.","Nach der Antwort siehst du einen Beispielsatz und die deutsche Übersetzung.","Im Kurs: Bildet einen eigenen Satz mit der Kombination."],
  o:[K.players(1,4,true),K.sel("r","Aufgaben pro Team",[[6,"6"],[10,"10"],[12,"12"]],10),K.secs(0)],
  start:function(G){K.round(G,{items:K.MC.colloc(),n:G.opt.r,sec:G.opt.sec,skin:function(x){return '<div class="k-scene kw-n"><em id="kGap">＿＿＿</em> '+esc(x.q.replace(/^___ /,""))+'</div>';},qh:function(){return "Which verb fits?";},done:function(r){var g=document.getElementById("kGap");if(g){g.textContent=r.x.o[r.x.a];g.className="k-pop";}}});}});

/* 32 False Friend Alarm */
K.def({id:"falsefriend",title:"False Friend Alarm",logo:["False Friend","Alarm"],color:"#FF5E5E",src:"own",mc:K.MC.ff,bot:true,
  tag:"Steckt in diesem Satz eine deutsch-englische Falle?",
  rules:["Lies den englischen Satz. Klingt er richtig, oder steckt eine <b>Falle</b> darin?","Drücke <b>Alarm</b>, wenn ein falscher Freund oder ein typischer Fehler vorkommt.","Danach siehst du den richtigen Satz und eine kurze Erklärung."],
  o:[K.players(1,4,true),K.sel("r","Sätze pro Team",[[8,"8"],[10,"10"],[15,"15"]],10),K.secs(0,[0,10,15,20])],
  start:function(G){K.round(G,{items:K.MC.ff(),n:G.opt.r,sec:G.opt.sec,noDuck:false,skin:function(x){return '<div class="k-scene kw-n" style="font-size:clamp(22px,3.2vw,36px)">“'+esc(x.q)+'”</div>';},qh:function(){return "Alarm oder alles in Ordnung?";}});}});

/* 33 Spelling Server */
K.def({id:"spelling",title:"Spelling Server",logo:["Spelling","Server"],color:"#5FD4E4",src:"words",need:10,mc:K.defMC,
  tag:"Hör den Fachbegriff und schreibe ihn richtig.",
  rules:["Klicke auf <b>Anhören</b>. Eine Computerstimme spricht den Begriff auf amerikanischem Englisch.","Schreibe ihn richtig. Du kannst ihn so oft hören, wie du willst, auch langsam.","Beim ersten Versuch gibt es 100 Punkte, beim zweiten 50.","Du brauchst Lautsprecher oder Kopfhörer."],
  o:[K.sel("lv","Länge der Begriffe",[[1,"Kurz"],[2,"Mittel"],[3,"Lang"]],2),K.sel("r","Begriffe",[[8,"8"],[10,"10"],[15,"15"]],10)],
  start:function(G){
    var can=("speechSynthesis" in window)&&typeof window.SpeechSynthesisUtterance==="function",lim=[[3,8],[7,13],[12,26]][G.opt.lv-1],P=K.shuffle(G.items.filter(function(w){return w.t.length>=lim[0]&&w.t.length<=lim[1]&&!/[A-Z]{2}/.test(w.t);})),n=0,p=0,w,tr;
    if(P.length<5)P=K.shuffle(G.items);var R=Math.min(G.opt.r,P.length);G.onKill=function(){if(can)speechSynthesis.cancel();};
    function say(rate){if(!can)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(w.t);u.lang="en-US";u.rate=rate;var v=speechSynthesis.getVoices().filter(function(x){return /^en[-_]US/i.test(x.lang);})[0];if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
    function next(){
      if(n>=R){G.end({pts:p,win:G.right>=R*.8,text:G.right+" von "+R+" beim ersten Versuch richtig."});return;}w=P[n++];tr=0;
      G.html('<div class="k-top"><b>Begriff '+n+' von '+R+'</b><span class="k-pts r">'+num(p)+'</span></div><div class="k-scene kw-n">'+(can?'<div class="k-row c" style="margin:0">'+K.btn("🔊 Anhören","say",.9,"pri big")+K.btn("🐢 Langsam","say",.55,"big")+'</div>':'<small>Dein Browser hat keine Sprachausgabe. Nutze die Erklärung und die gemischten Buchstaben:</small>'+esc(K.shuffle(w.t.split("")).join(" ")))+'<small>'+w.t.length+' Zeichen'+(/ /.test(w.t)?", "+w.t.split(" ").length+" Wörter":"")+'</small></div><div class="k-card"><p class="kw-c">'+esc(K.sent(K.mask(w.en,w.t))[0])+'</p>'+K.input("Write what you hear","Prüfen")+'<div class="k-msg" role="status"></div><div class="k-row"></div></div>');
      G.$("#kIn").focus({preventScroll:true});G.after(350,function(){say(.9);});G.top();
    }
    function diff(v){return '<div class="kw-sp" style="margin:10px 0">'+w.t.split("").map(function(c,i){return '<i class="'+((v[i]||"").toLowerCase()===c.toLowerCase()?"":"x")+'">'+(c===" "?"␣":esc(c))+'</i>';}).join("")+'</div>';}
    G.acts={say:function(r){say(+r);},nx:next,submit:function(v){
      v=v.trim().replace(/\s+/g," ");if(!v)return;tr++;var ok=v.toLowerCase()===w.t.toLowerCase();
      if(!ok&&tr<2){G.sfx("no");G.$(".k-msg").innerHTML='<b class="no">Noch nicht richtig.</b> Hör noch einmal genau hin. Du hast einen zweiten Versuch.';return;}
      var g=ok?(tr<2?100:50):0;p+=g;if(ok&&tr<2)G.right++;if(!ok)G.miss(asMiss(w));G.sfx(ok?"ok":"no");G.$(".k-in").remove();G.$(".k-pts").textContent=num(p);
      G.$(".k-msg").innerHTML='<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig geschrieben! +"+g+" Punkte.":"So wird es geschrieben:")+'</b>'+(ok?"":diff(v))+expl(w);G.$(".k-row").innerHTML=K.btn(n>=R?"Zum Ergebnis":"Nächster Begriff","nx","","pri big");G.$('[data-a="nx"]').focus({preventScroll:true});}};
    next();
  }});
})();
