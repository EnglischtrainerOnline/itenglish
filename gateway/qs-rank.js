/* Quizshows, Shows 21 bis 26: Schätzen und Ordnen. Inhalte: qs-data.js, Baukasten: qs-kit.js */
(function(){
"use strict";
var K=window.GWKit,D=window.GWData,esc=K.esc,num=K.num;
K.css('.ko-b{display:grid;gap:6px;padding:12px}.ko-b div{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 14px;border-radius:10px;background:#0E2A44;border:2px solid #1F4E78;font:600 18px var(--display);color:#fff}.ko-b div.h{background:repeating-linear-gradient(90deg,#0B1D2C 0 10px,#0E2334 10px 20px);color:#4C6A80}.ko-b div.x{border-color:#E5604F}.ko-b b{margin-left:auto;font:700 20px Outfit,var(--display);color:#F5B84B}'+
'.ko-x{font:700 40px/1 Outfit,var(--display);color:#FF5E5E;letter-spacing:.2em}'+
'.ko-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}.ko-l li{display:flex;align-items:center;gap:12px;min-height:50px;padding:8px 14px;border-radius:12px;border:2px dashed var(--line);font:500 17px var(--body)}.ko-l li.f{border-style:solid;border-color:var(--k);background:var(--bg)}.ko-l li.ok{border-color:var(--ok);background:rgba(61,220,151,.14)}.ko-l li.no{border-color:#E5604F;background:rgba(229,96,79,.14)}.ko-l b{font:700 20px Outfit,var(--display);color:var(--k)}'+
'.ko-hl{display:grid;grid-template-columns:1fr 1fr}.ko-hl>div{padding:22px 14px;text-align:center;min-height:190px;display:flex;flex-direction:column;justify-content:center;gap:8px}.ko-hl>div:first-child{background:#0E2A44}.ko-hl>div:last-child{background:#3A1F5C}.ko-hl p{margin:0;font:600 clamp(18px,2.6vw,28px)/1.2 var(--display);color:#fff;overflow-wrap:anywhere}.ko-hl b{font:700 clamp(24px,4vw,44px)/1.1 Outfit,var(--display);color:#F5B84B}.ko-hl .k-row{justify-content:center}'+
'.ko-tl{display:flex;flex-direction:column;gap:4px;padding:12px}.ko-tl .e{display:flex;gap:12px;align-items:center;padding:7px 14px;border-radius:10px;background:var(--surface);font:500 16px var(--body)}.ko-tl .e b{font:700 19px Outfit,var(--display);color:var(--k);min-width:52px}.ko-tl .e.n{outline:2px solid var(--ok)}.ko-tl .e.w{outline:2px solid #E5604F}.ko-tl button{min-height:36px;border:2px dashed var(--line);border-radius:9px;background:none;color:var(--muted);font:500 14px var(--body);cursor:pointer}.ko-tl button:hover{border-color:var(--k);color:#fff}'+
'.ko-t{width:100%;border-collapse:collapse;font:500 17px var(--body)}.ko-t td,.ko-t th{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left}.ko-t td:last-child,.ko-t th:last-child{text-align:right}'+
'.ko-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:0 0 12px}.ko-g label{font:600 15px var(--body);color:var(--c)}.ko-g input{display:block;width:100%;min-height:50px;margin-top:4px;padding:6px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);font:600 20px var(--display)}');

/* 21 Top 5 Tickets */
K.def({id:"top5",title:"Top-5-Tickets",logo:["Top-5-","Tickets"],color:"#F5B84B",src:"own",
  tag:"Fünf Antworten sind auf der Tafel versteckt. Welche fallen dir ein?",
  rules:["Zu jeder Frage gibt es <b>fünf versteckte Antworten</b>. Tippe auf Englisch, was dir einfällt.","Die Antwort ganz oben bringt <b>100 Punkte</b>, die letzte 20.","Nach <b>drei Fehlversuchen</b> wird die Tafel aufgedeckt.","Die Reihenfolge ist eine Auswahl der Redaktion, keine echte Umfrage. Andere gute Antworten könnt ihr im Kurs besprechen."],
  o:[K.players(1,4,false),K.sel("r","Tafeln",[[3,"3"],[4,"4"],[6,"6"]],4)],unit:function(n){return n+" Antworten gefunden";},
  start:function(G){
    var T=G.teams,B=K.shuffle(D.top5).slice(0,G.opt.r),n=-1,on=-1,b,op,x,V=[100,80,60,40,20],found=0;
    function board(all){return '<div class="k-scene ko-b">'+b.a.map(function(a,i){var o=op.indexOf(i)>-1;return '<div class="'+(o?"k-pop":all?"x":"h")+'"><span>'+(i+1)+'</span><span>'+(o||all?esc(a.t):"• • • • •")+'</span><b>'+(o||all?V[i]:"")+'</b></div>';}).join("")+'</div>';}
    function next(){n++;if(n>=B.length){G.end({lvl:found,win:T.length<2&&found>=B.length*3.5});return;}b=B[n];op=[];x=0;if(T.length>1)on=n%T.length;else on=0;draw("");}
    function draw(m,done){
      G.html('<div class="k-top"><b>Tafel '+(n+1)+' von '+B.length+'</b><span class="ko-x" aria-label="'+x+' Fehlversuche">'+"✕".repeat(x)+'</span>'+(T.length<2?'<span class="k-pts r">'+num(T[0].p)+'</span>':'')+'</div>'+G.board(done?-1:on)+'<div class="k-duo"><div><div class="k-card"><h3 class="k-q">'+esc(b.q)+'</h3>'+(done?'':G.who(T[on])+K.input("Your answer in English","Prüfen"))+'<div class="k-msg" role="status">'+m+'</div><div class="k-row">'+(done?K.btn(n===B.length-1?"Zum Ergebnis":"Nächste Tafel","nx","","pri big"):K.btn("Aufdecken","open"))+'</div></div></div>'+board(done)+'</div>');
      var i=G.$("#kIn");if(i)i.focus({preventScroll:true});
    }
    function pass(){if(T.length>1)on=(on+1)%T.length;}
    G.acts.submit=function(v){
      if(!v.trim())return;var s=" "+v.toLowerCase()+" ",hit=-1,again=false;
      b.a.forEach(function(a,i){if(a.k.some(function(k){return k.length<4?new RegExp("(^|[^a-z])"+k.replace(/[+]/g,"\\+")+"($|[^a-z])").test(s):s.indexOf(k)>-1;})){if(op.indexOf(i)>-1)again=true;else if(hit<0)hit=i;}});
      if(hit>-1){op.push(hit);found++;T[on].p+=V[hit];G.sfx("ok");var m='<b class="ok">'+esc(b.a[hit].t)+'</b> steht auf Platz '+(hit+1)+': +'+V[hit]+' Punkte.';pass();draw(m,op.length===5);}
      else if(again)draw("Diese Antwort ist schon aufgedeckt.");
      else{x++;G.sfx("no");pass();draw('<b class="no">„'+esc(v)+'“ steht nicht auf der Tafel.</b>',x>=3);}
    };
    G.acts.open=function(){x=3;draw("Die Tafel ist aufgedeckt.",true);};G.acts.nx=next;next();
  }});

/* 22 Rank the Stack */
K.def({id:"rank",title:"Rangfolge",logo:["Rang","folge"],color:"#5FD4E4",src:"own",mc:K.MC.rank,
  tag:"Bringe vier Begriffe in die richtige Reihenfolge.",
  rules:["Tippe die vier Begriffe <b>in der richtigen Reihenfolge</b> an.","Mit einem Klick auf einen Platz nimmst du den Begriff wieder heraus.","Alle vier richtig bringen <b>200 Punkte</b>, sonst gibt es 25 pro richtigem Platz.","Im Kurs: Erklärt die Reihenfolge auf Englisch, bevor ihr prüft."],
  o:[K.players(1,4,false),K.sel("r","Aufgaben pro Team",[[4,"4"],[6,"6"],[8,"8"]],6)],
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.rank),i=-1,tot=Math.min(Math.floor(Q.length/T.length),G.opt.r)*T.length,x,pool,put;
    function next(){i++;if(i>=tot){G.end({win:T.length<2&&G.right>=tot*.7});return;}x=Q[i];do{pool=K.shuffle(x.o);}while(pool.join()===x.o.join());put=[];draw();G.top();}
    function draw(done){
      var t=T[i%T.length];
      G.html('<div class="k-top"><b>Aufgabe '+(Math.floor(i/T.length)+1)+' von '+tot/T.length+'</b>'+(T.length<2?'<span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-card"><h3 class="k-q">'+(window.GWCQ||String)(esc(x.q))+'</h3><ol class="ko-l">'+[0,1,2,3].map(function(k){var v=put[k];return '<li class="'+(v?"f":"")+(done?(v===x.o[k]?" ok":" no"):"")+'"'+(v&&!done?' data-a="out" data-v="'+k+'" style="cursor:pointer"':'')+'><b>'+(k+1)+'</b><span>'+(v?esc(v):"")+(done&&v!==x.o[k]?' <span class="k-small">richtig: '+esc(x.o[k])+'</span>':'')+'</span></li>';}).join("")+'</ol>'+
        (done?'<div class="k-msg" role="status">'+done+'<small>'+esc(x.e)+'</small></div><div class="k-row">'+K.btn(i===tot-1?"Zum Ergebnis":"Weiter","nx","","pri big")+'</div>':'<div class="k-row">'+pool.filter(function(p){return put.indexOf(p)<0;}).map(function(p){return K.btn(esc(p),"in",p,"big");}).join("")+(put.length===4?K.btn("Reihenfolge prüfen","chk","","pri big"):"")+'</div>')+'</div>');
    }
    G.acts={in:function(v){if(put.length<4)put.push(v);G.sfx("pick");draw();},out:function(k){put.splice(+k,1);draw();},nx:next,chk:function(){
      var ok=put.filter(function(v,k){return v===x.o[k];}).length,p=ok===4?200:ok*25,t=T[i%T.length];t.p+=p;if(ok===4){G.right++;t.ok++;}else G.miss({q:x.q,o:[x.o.join(" → ")],a:0,e:x.e,noDuck:true});G.sfx(ok===4?"ok":"no");
      draw('<b class="'+(ok===4?"ok":"no")+'">'+(ok===4?"Perfekt!":ok+" von 4 an der richtigen Stelle.")+'</b> +'+p+' Punkte.');G.see(G.$(".k-row"));}};
    next();
  }});

/* 23 Higher or Lower */
K.def({id:"hilo",title:"Höher oder tiefer",logo:["Höher","oder tiefer"],color:"#B48CFF",src:"own",mc:K.MC.hilo,
  tag:"Ist der nächste Wert höher oder niedriger? Halte die Kette am Leben.",
  rules:["Links siehst du einen Wert, zum Beispiel eine Portnummer oder ein Jahr.","Ist der Wert rechts <b>higher</b> oder <b>lower</b>?","Jede richtige Antwort in Folge bringt mehr Punkte. Du hast <b>drei Leben</b>.","Fünf Stapel: Ports, Jahre, Datenraten, Bitlängen und Zahlensysteme."],
  o:[K.sel("d","Stapel",[[-1,"Zufällig"]].concat(D.hilo.map(function(h,i){return [i,h.t];})),-1)],unit:function(n){return "längste Kette: "+n;},
  start:function(G){
    var H=D.hilo[G.opt.d<0?K.rnd(0,D.hilo.length-1):G.opt.d],Q=[],life=3,p=0,st=0,best=0,n=0,A,B;
    function draw1(not){var c;do{if(!Q.length)Q=K.shuffle(H.d);c=Q.pop();}while(not&&+c[1]===+not[1]);return c;}
    function draw(m){
      G.html('<div class="k-top"><b>'+esc(H.t)+'</b><span>'+"❤️".repeat(life)+'</span><span>Kette: '+st+'</span><span class="k-pts r">'+num(p)+'</span></div><div class="k-scene ko-hl"><div><p>'+esc(A[0])+'</p><b>'+K.val(A[1],H.u)+'</b></div><div><p>'+esc(B[0])+'</p>'+(m?'<b class="k-pop">'+K.val(B[1],H.u)+'</b>':'<div class="k-row">'+K.btn("▲ Higher","g",1,"pri big")+K.btn("▼ Lower","g",-1,"pri big")+'</div>')+'</div></div>'+(m?'<div class="k-card"><div class="k-msg" style="margin:0" role="status">'+m+'</div><div class="k-row">'+K.btn(life<1||n>=20?"Zum Ergebnis":"Weiter","nx","","pri big")+'</div></div>':''));
      if(m){var b=G.$('[data-a="nx"]');b.focus({preventScroll:true});}
    }
    G.acts.g=function(v){var ok=(+B[1]>+A[1]?1:-1)===+v,g=0;n++;if(ok){st++;G.right++;best=Math.max(best,st);g=50+25*Math.min(st-1,6);p+=g;}else{st=0;life--;G.miss({q:H.t+": "+B[0],o:[K.val(B[1],H.u)],a:0,noDuck:true});}G.sfx(ok?"ok":"no");
      draw('<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig!":"Leider falsch.")+'</b> '+esc(B[0])+": "+K.val(B[1],H.u)+(ok?". +"+g+" Punkte.":"."));};
    G.acts.nx=function(){if(life<1||n>=20){G.end({pts:p,lvl:best,win:life>0,text:G.right+" von "+n+" richtig, längste Kette: "+best+"."});return;}A=B;B=draw1(A);draw();};
    G.key=function(k){var i=k==="arrowup"||k==="h"?1:k==="arrowdown"||k==="l"?-1:0;if(i&&G.$('[data-a="g"]')){G.acts.g(i);return true;}};
    A=draw1();B=draw1(A);draw();
  }});

/* 24 Closest Byte */
K.def({id:"closest",title:"Gut geschätzt",logo:["Gut","geschätzt"],color:"#3DDC97",src:"own",mc:K.MC.est,
  tag:"Schätze eine Zahl. Wer am nächsten liegt, bekommt die Punkte.",
  rules:["Alle Teams tippen eine <b>Zahl</b> ein. Rechnen ist erlaubt!","Das Team, das am nächsten liegt, bekommt <b>100 Punkte</b>. Genau getroffen bringt 200.","Allein bekommst du mehr Punkte, je näher du liegst."],
  o:[K.players(1,4,false),K.sel("r","Fragen",[[6,"6"],[8,"8"],[12,"12"]],8),K.sel("sec","Zeit pro Frage",[[0,"Ohne Zeitlimit"],[30,"30 Sekunden"],[60,"60 Sekunden"]],0)],unit:function(n){return n+" genau getroffen";},
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.est).slice(0,G.opt.r),i=-1,ex=0,x,iv;
    function next(){
      i++;if(i>=Q.length){G.end({lvl:ex,win:T.length<2&&T[0].p>=Q.length*80});return;}x=Q[i];
      G.html('<div class="k-top"><b>Frage '+(i+1)+' von '+Q.length+'</b><span class="k-clock"></span>'+(T.length<2?'<span class="k-pts">'+num(T[0].p)+'</span>':'')+'</div>'+G.board(-1)+'<form class="k-card" data-form="1"><h3 class="k-q">'+(window.GWCQ||String)(esc(x.q))+'</h3><div class="ko-g">'+T.map(function(t){return '<label style="--c:'+t.c+'">'+(T.length>1?esc(t.n):"Deine Schätzung")+' ('+esc(x.u==="number"?"Zahl":x.u)+')<input type="text" inputmode="decimal" autocomplete="off" data-t="'+t.i+'"></label>';}).join("")+'</div><div class="k-msg" role="status"></div><div class="k-row"><button type="submit" class="qs-btn pri big">Auflösen</button></div></form>');
      G.$("[data-t]").focus({preventScroll:true});G.top();
      if(G.opt.sec){var end=Date.now()+G.opt.sec*1000;iv=G.every(200,function(){var s=Math.max(0,Math.ceil((end-Date.now())/1000));G.$(".k-clock").textContent=s;if(!s)solve(true);});}
    }
    /* deutsche und englische Schreibweise: 1.000 und 1,000 sind Tausender, 161,5 und 161.5 Dezimalzahlen */
    function rd(v){v=v.replace(/[^\d.,-]/g,"");if(/^\d{1,3}([.,]\d{3})+$/.test(v))v=v.replace(/[.,]/g,"");else v=v.replace(",",".");return v===""?NaN:parseFloat(v);}
    function solve(late){
      var g=T.map(function(t){return rd(G.$('[data-t="'+t.i+'"]').value);});if(!late&&g.every(isNaN)){G.$(".k-msg").textContent="Bitte eine Zahl eingeben.";return;}
      G.off(iv);var d=g.map(function(v){return isNaN(v)?Infinity:Math.abs(v-x.n);}),m=Math.min.apply(0,d),hit=false,txt=[],yr=x.u==="year";
      T.forEach(function(t,k){var p=0,rel=d[k]/x.n;if(d[k]<1e-6){p=200;ex++;hit=true;}else if(T.length>1){if(d[k]===m&&m<Infinity)p=100;}else p=yr?(d[k]<=2?120:d[k]<=5?90:d[k]<=10?50:d[k]<=20?20:0):(rel<=.03?120:rel<=.1?90:rel<=.25?50:rel<=.5?20:0);t.p+=p;t.d=p;txt.push((T.length>1?esc(t.n)+": ":"Deine Schätzung: ")+(isNaN(g[k])?"–":g[k].toLocaleString("de-DE"))+" (+"+p+")");});
      if(!hit)G.miss({q:x.q,o:[K.val(x.n,x.u)],a:0,e:x.e,noDuck:true});G.sfx(hit||(T.length<2&&T[0].d>=50)?"ok":"no");
      G.$(".k-msg").innerHTML='Richtig ist: <b class="ok">'+(yr?x.n:x.n.toLocaleString("de-DE")+(x.u==="number"?"":" "+esc(x.u)))+'</b>. '+txt.join(" · ")+'<small>'+esc(x.e)+'</small>';
      C.stageOff();G.$(".k-row").innerHTML=K.btn(i===Q.length-1?"Zum Ergebnis":"Weiter","nx","","pri big");var b=G.$(".k-teams");if(b)b.outerHTML=G.board(-1);var s=G.$(".k-pts");if(s)s.textContent=num(T[0].p);G.$('[data-a="nx"]').focus({preventScroll:true});
    }
    var C={stageOff:function(){G.C.stage.querySelectorAll("input").forEach(function(e){e.disabled=true;});}};
    G.acts.submit=function(){if(G.$('[data-a="nx"]'))return;solve();};G.acts.nx=next;next();
  }});

/* 25 Timeline Showdown */
K.def({id:"timeline",title:"Zeitleiste",logo:["Zeit","leiste"],color:"#E3A72E",src:"own",mc:K.MC.time,
  tag:"Setze jede Erfindung an die richtige Stelle der wachsenden Zeitleiste.",
  rules:["Du bekommst ein Ereignis ohne Jahreszahl.","Klicke auf die <b>Lücke</b>, in die es gehört: davor, dazwischen oder danach.","Richtig bringt Punkte, und zwar mehr, je länger die Zeitleiste ist.","Bei einem Fehler verlierst du eines von <b>drei Leben</b>. Ziel sind zehn Ereignisse."],
  o:[K.players(1,4,false)],unit:function(n){return n+" richtig eingeordnet";},
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.time),L=[Q.pop()],cur,i=-1,last=null;T.forEach(function(t){t.l=3;t.k=0;});
    var goal=T.length>1?T.length*5:10;
    function draw(m){
      var t=T[i%T.length];
      G.html('<div class="k-top"><b>Ereignis '+(i+1)+' von '+goal+'</b>'+(T.length<2?'<span>'+"❤️".repeat(t.l)+'</span><span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-duo"><div class="k-card"><p class="k-small" style="margin:0">Wohin gehört dieses Ereignis?</p><h3 class="k-q">'+esc(cur.t)+'</h3>'+(m?'<div class="k-msg" role="status">'+m+'</div><div class="k-row">'+K.btn(fin()?"Zum Ergebnis":"Nächstes Ereignis","nx","","pri big")+'</div>':'')+'</div><div class="k-scene ko-tl">'+
        L.map(function(e,k){return (m?"":gap(k))+'<div class="e'+(e===last?" "+last.s:"")+'"><b>'+e.y+'</b>'+esc(e.t)+'</div>';}).join("")+(m?"":gap(L.length))+'</div></div>');
    }
    function gap(k){return '<button type="button" data-a="put" data-v="'+k+'">'+(k===0?"vor "+L[0].y:k===L.length?"nach "+L[k-1].y:"zwischen "+L[k-1].y+" und "+L[k].y)+'</button>';}
    function fin(){return i+1>=goal||(T.length<2&&T[0].l<1);}
    function next(){if(i>=0&&fin()){G.end({win:T.length<2&&T[0].l>0,text:T.length<2?T[0].k+(T[0].k===1?" Ereignis":" Ereignisse")+" richtig eingeordnet.":""});return;}i++;cur=Q.pop();last=null;draw();G.top();}
    G.acts={nx:next,put:function(k){k=+k;var t=T[i%T.length],ok=(k===0||L[k-1].y<cur.y)&&(k===L.length||L[k].y>cur.y),p=50+20*L.length;last=cur;cur.s=ok?"n":"w";L.push(cur);L.sort(function(a,b){return a.y-b.y;});if(ok){t.p+=p;t.k++;G.right++;}else{t.l--;G.miss({q:cur.t,o:[String(cur.y)],a:0,noDuck:true});}G.sfx(ok?"ok":"no");draw('<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig!":"Falsche Stelle.")+'</b> Das war '+cur.y+'.'+(ok?" +"+p+" Punkte.":""));G.see(G.$('[data-a="nx"]'));}};
    next();
  }});

/* 26 Price Check IT: zufällig erzeugte Angebote mit Beispielpreisen */
var ITEMS=[["laptop",699,1290,10],["monitor",149,349,10],["docking station",89,199,10],["keyboard",19,79,5],["mouse",12,49,1],["headset",39,129,5],["webcam",35,99,5],["USB stick",6,18,1],["network cable",3,12,1],["24-port switch",129,389,10],["external SSD",79,189,5],["office chair",159,420,10]],
    LIC=[["office software license",6,22],["antivirus license",2,6],["cloud storage plan",4,12],["ticket system seat",15,49],["password manager seat",3,8]];
K.def({id:"price",title:"IT-Preisfrage",logo:["IT-","Preisfrage"],color:"#5CF29A",src:"own",
  tag:"Schätze den Gesamtpreis eines Angebots, ohne darüber zu liegen.",
  rules:["Du siehst ein Angebot mit Mengen, Einzelpreisen, Rabatt und Mehrwertsteuer.","Schätze den <b>Gesamtpreis</b> im Kopf. Die Zeit ist knapp!","Wer <b>über</b> dem richtigen Preis liegt, bekommt keine Punkte.","Je näher du von unten herankommst, desto besser. Die Preise sind Beispielpreise für die Übung."],
  o:[K.players(1,4,false),K.sel("lv","Schwierigkeit",[[1,"Einfach: nur Mengen"],[2,"Mittel: mit Rabatt"],[3,"Schwer: Rabatt, 19 % MwSt. und Lizenzen pro Jahr"]],2),K.sel("sec","Zeit",[[0,"Ohne Zeitlimit"],[30,"30 Sekunden"],[45,"45 Sekunden"],[60,"60 Sekunden"]],45)],
  start:function(G){
    var T=G.teams,i=0,o,iv,R=6;
    function f(v){return "€"+v.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});}
    function make(){
      var n=G.opt.lv<2?2:3,r=K.shuffle(ITEMS).slice(0,G.opt.lv>2?2:n).map(function(x){var p=K.rnd(x[1]/x[3],x[2]/x[3])*x[3]-(x[3]>1&&Math.random()<.5?1:0),q=K.rnd(2,p>500?8:25);return {t:x[0],q:q,p:p,s:q*p,d:q+" × "+f(p)};});
      if(G.opt.lv>2){var l=K.one(LIC),q=K.rnd(5,40),p=K.rnd(l[1],l[2])-.1;r.push({t:l[0]+", 12 months",q:q,p:p,s:Math.round(q*p*12*100)/100,d:q+" × "+f(p)+" × 12"});}
      var net=r.reduce(function(a,x){return a+x.s;},0),dc=G.opt.lv>1?K.one([5,10,15,20]):0,af=Math.round(net*(100-dc))/100,vat=G.opt.lv>2?Math.round(af*19)/100:0;
      return {r:r,net:net,dc:dc,af:af,vat:vat,sum:Math.round((af+vat)*100)/100};
    }
    function table(s){return '<table class="ko-t"><thead><tr><th>Item</th><th>Quantity × unit price</th></tr></thead><tbody>'+o.r.map(function(x){return '<tr><td>'+esc(x.t)+'</td><td>'+x.d+(s?" = "+f(x.s):"")+'</td></tr>';}).join("")+(o.dc?'<tr><td>Discount</td><td>−'+o.dc+' %'+(s?" → "+f(o.af):"")+'</td></tr>':'')+(o.vat?'<tr><td>VAT</td><td>+19 %'+(s?" = "+f(o.vat):"")+'</td></tr>':'')+'<tr><td><b>Total</b></td><td><b class="k-pts">'+(s?f(o.sum):"€ ?")+'</b></td></tr></tbody></table>';}
    function rd(v){v=v.replace(/[^\d.,]/g,"");if(/^\d{1,3}([.,]\d{3})+$/.test(v))v=v.replace(/[.,]/g,"");else if(/^\d{1,3}(\.\d{3})+,\d+$/.test(v))v=v.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(,\d{3})+\.\d+$/.test(v))v=v.replace(/,/g,"");else v=v.replace(",",".");return v?parseFloat(v):NaN;}
    function next(){
      if(i>=R){G.end({win:T.length<2&&T[0].p>=R*110});return;}i++;o=make();
      G.html('<div class="k-top"><b>Angebot '+i+' von '+R+'</b><span class="k-clock"></span>'+(T.length<2?'<span class="k-pts">'+num(T[0].p)+'</span>':'')+'</div>'+G.board(-1)+'<form class="k-card" data-form="1"><div id="kT">'+table()+'</div><div class="ko-g" style="margin-top:14px">'+T.map(function(t){return '<label style="--c:'+t.c+'">'+(T.length>1?esc(t.n):"Deine Schätzung")+' (€)<input type="text" inputmode="decimal" autocomplete="off" data-t="'+t.i+'"></label>';}).join("")+'</div><div class="k-msg" role="status"></div><div class="k-row"><button type="submit" class="qs-btn pri big">Preis prüfen</button></div></form>');
      G.$("[data-t]").focus({preventScroll:true});G.top();
      if(G.opt.sec){var end=Date.now()+G.opt.sec*1000;iv=G.every(200,function(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=G.$(".k-clock");c.textContent=s;c.classList.toggle("low",s<=10);if(!s)solve(true);});}
    }
    function solve(late){
      var g=T.map(function(t){return rd(G.$('[data-t="'+t.i+'"]').value);});if(!late&&g.every(isNaN)){G.$(".k-msg").textContent="Bitte einen Betrag eingeben.";return;}
      G.off(iv);var good=false,txt=T.map(function(t,k){var v=g[k],q=v/o.sum,p=isNaN(v)||v>o.sum+.005?0:q>=.98?200:q>=.95?150:q>=.9?100:q>=.75?50:10;if(p>=100)good=true;t.p+=p;if(p>=100&&T.length<2)G.right++;return (T.length>1?esc(t.n)+": ":"Deine Schätzung: ")+(isNaN(v)?"–":f(v))+(v>o.sum+.005?", zu hoch":"")+" (+"+p+")";});
      G.sfx(good?"ok":"no");G.$("#kT").innerHTML=table(true);G.$(".k-msg").innerHTML='Richtig ist: <b class="ok">'+f(o.sum)+'</b>. '+txt.join(" · ");G.C.stage.querySelectorAll("input").forEach(function(e){e.disabled=true;});
      G.$(".k-row").innerHTML=K.btn(i>=R?"Zum Ergebnis":"Nächstes Angebot","nx","","pri big");var b=G.$(".k-teams");if(b)b.outerHTML=G.board(-1);G.$('[data-a="nx"]').focus({preventScroll:true});
    }
    G.acts.submit=function(){if(!G.$('[data-a="nx"]'))solve();};G.acts.nx=next;next();
  }});
})();
