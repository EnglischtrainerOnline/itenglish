/* Quizshows, Shows 45 bis 50: Lösen und Sprechen. Inhalte: qs-data.js, Baukasten: qs-kit.js */
(function(){
"use strict";
var K=window.GWKit,D=window.GWData,esc=K.esc,num=K.num;
K.css('.ks-ch{display:flex;flex-direction:column;gap:9px;padding:14px;max-height:46vh;overflow:auto}.ks-ch p{margin:0;max-width:82%;padding:10px 15px;border-radius:16px 16px 16px 4px;background:#22384A;color:#fff;font:500 16px/1.4 var(--body)}.ks-ch p.me{align-self:flex-end;border-radius:16px 16px 4px 16px;background:#0B5A6A}.ks-m{height:16px;border-radius:8px;background:linear-gradient(90deg,#E5604F,#F5B84B 50%,#3DDC97);position:relative;flex:1 1 160px}.ks-m i{position:absolute;top:-7px;font-style:normal;font-size:25px;line-height:30px;transform:translateX(-50%);transition:left .5s}'+
'.ks-d{display:flex;gap:8px;padding:12px;justify-content:center;flex-wrap:wrap}.ks-d span{display:grid;place-items:center;width:64px;height:76px;border-radius:10px;border:2px solid var(--line);background:#0B1722;font:700 34px Outfit,var(--display);color:#3B5568}.ks-d span.o{border-color:var(--ok);color:var(--ok)}.ks-d span.c{border-color:var(--k)}'+
'.ks-pl{margin:0;padding:14px;border-radius:12px;background:#040A0F;color:#5CF29A;font:500 clamp(15px,2.2vw,20px)/1.6 var(--mono,monospace);white-space:pre-wrap;overflow-wrap:anywhere}'+
'.ks-g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.ks-g button{min-height:66px;padding:6px;border-radius:12px;border:2px solid var(--line);background:var(--surface2);color:var(--text);font:600 clamp(13px,1.6vw,18px)/1.2 var(--display);cursor:pointer;overflow-wrap:anywhere}.ks-g button.s{border-color:var(--k);background:var(--k);color:#04141C}.ks-gr{padding:11px 14px;margin:0 0 8px;border-radius:12px;color:#04141C;text-align:center;font:500 16px var(--body)}.ks-gr b{display:block;font:700 18px Outfit,var(--display)}'+
'.ks-ph{display:grid;gap:8px;margin:12px 0}.ks-ph button{min-height:50px;padding:8px 16px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);font:600 18px var(--display);text-align:left;cursor:pointer}.ks-ph button.s{border-color:var(--ok);background:rgba(61,220,151,.14)}'+
'.ks-st button{font-size:30px;line-height:1;background:none;border:0;cursor:pointer;padding:6px;min-width:44px;min-height:44px;filter:grayscale(1);opacity:.45}.ks-st button.s{filter:none;opacity:1}');

/* 45 Help Desk Live */
K.def({id:"helpdesk",title:"Support-Telefon",logo:["Support-","Telefon"],color:"#3DDC97",src:"own",mc:K.MC.help,
  tag:"Das Telefon klingelt. Finde Schritt für Schritt die beste Antwort.",
  rules:["Ein Anrufer hat ein Problem. Wähle aus <b>drei Antworten</b> die beste.","Freundliche und professionelle Antworten heben die <b>Stimmung</b>, unhöfliche senken sie.","Nach jeder Antwort siehst du, warum sie gut oder schlecht war.","Im Kurs: Lest das Gespräch danach zu zweit mit verteilten Rollen."],
  o:[K.sel("c","Anruf",[[-1,"Drei zufällige Anrufe"],[-2,"Alle acht Anrufe"]].concat(D.help.map(function(h,i){return [i,h.t];})),-1)],unit:function(n){return n+" beste Antworten";},
  start:function(G){
    var L=G.opt.c===-2?D.help.slice():G.opt.c===-1?K.shuffle(D.help).slice(0,3):[D.help[G.opt.c]],i=-1,s,m,p=0,log,best=0,all=0;
    function mood(){return '<div class="ks-m" role="img" aria-label="Stimmung '+m+' von 100"><i style="left:'+Math.max(4,Math.min(96,m))+'%">'+(m<30?"😡":m<55?"😐":m<80?"🙂":"😀")+'</i></div>';}
    function call(){i++;if(i>=L.length){G.end({pts:p,lvl:best,win:best>=all*.75,text:best+" von "+all+" Antworten waren die besten."});return;}
      G.html('<div class="k-end k-shake"><h3>📞 Anruf '+(i+1)+' von '+L.length+'</h3><p><b>'+esc(L[i].c)+'</b></p><div class="k-row c">'+K.btn("Abnehmen","pick","","pri big")+'</div></div>');}
    G.acts.pick=function(){s=0;m=45;log=[];step();};
    function step(){
      var h=L[i],r=h.s[s],o=K.shuffle([[r[1],2],[r[2],1],[r[3],0]]);all++;log.push(["c",r[0]]);
      G.html('<div class="k-top"><b>'+esc(h.c)+'</b>'+mood()+'<span class="k-pts">'+num(p)+'</span></div><div class="k-duo"><div class="k-scene ks-ch">'+log.map(function(l){return '<p class="'+(l[0]==="m"?"me":"")+'">'+esc(l[1])+'</p>';}).join("")+'</div><div id="kQ"></div></div>');
      var ch=G.$(".ks-ch");ch.scrollTop=ch.scrollHeight;
      var x={q:h.t+': "'+r[0]+'"',o:o.map(function(z){return z[0];}),a:o.findIndex(function(z){return z[1]===2;}),e:r[4],noDuck:true};
      G.ask("#kQ",x,{qh:"What is the best reply?",cls:"one",quiet:true,onAns:function(a){var v=o[a.i][1],g=[0,40,100][v];a.v=v;p+=g;m=Math.max(0,Math.min(100,m+[-25,3,18][v]));if(v===2)best++;log.push(["m",r[1]]);G.sfx(v?"ok":"no");G.$(".ks-m").outerHTML=mood();G.$(".k-pts").textContent=num(p);},
        msg:function(a){return a.v===2?"+100 Punkte.":a.v===1?"Nicht falsch, aber es geht besser: +40 Punkte.":"Das war unhöflich oder riskant.";},label:s===3?"Auflegen":"Weiter",next:function(){s++;if(s<4)step();else hang();}});G.top();
    }
    function hang(){var b=m>=80?100:m>=55?50:0;p+=b;G.html('<div class="k-end k-pop"><h3>'+(m>=80?"Der Anrufer ist begeistert!":m>=55?"Der Anrufer ist zufrieden.":"Der Anrufer ist unzufrieden.")+'</h3><div class="p">'+(m>=80?"😀":m>=55?"🙂":"😡")+'</div><p>'+(b?"Bonus: +"+b+" Punkte.":"Kein Bonus.")+'</p><details class="k-rev"><summary>Das ideale Gespräch lesen</summary><ol>'+L[i].s.map(function(r){return '<li><b>'+esc(r[0])+'</b><em>'+esc(r[1])+'</em></li>';}).join("")+'</ol></details><div class="k-row c">'+K.btn(i<L.length-1?"Nächster Anruf":"Zum Ergebnis","call","","pri big")+'</div></div>');}
    G.acts.call=call;call();
  }});

/* 46 Escape the Server Room: fünf Rätsel, jedes liefert eine Ziffer; die Ziffern öffnen in Farbreihenfolge die Tür */
K.def({id:"escape",title:"Flucht aus dem Serverraum",logo:["Flucht","aus dem Serverraum"],color:"#FF5E5E",src:"own",
  tag:"Die Tür ist zu, die Kühlung fällt aus. Löse fünf Rätsel und finde den Code.",
  rules:["Vier Rätsel verraten dir je eine <b>farbige Ziffer</b>. Das fünfte ist das Türschloss.","Falsche Antworten kosten <b>20 Sekunden</b>.","Ein Tipp kostet 30 Sekunden, macht das Rätsel aber leichter.","Jedes Spiel hat neue Zahlen und Wörter. Im Kurs: Löst es gemeinsam und sprecht dabei Englisch."],
  o:[K.sel("t","Zeit",[[300,"5 Minuten"],[480,"8 Minuten"],[720,"12 Minuten"]],480)],unit:function(n){return n+" von 5 Rätseln";},
  start:function(G){
    var end=Date.now()+G.opt.t*1000,n=0,code=[],CN=K.shuffle(["red","blue","green","yellow"]),CC={red:"#FF5E5E",blue:"#4FA3FF",green:"#3DDC97",yellow:"#F5D84B"},hint=false,Z,iv;
    function bin(v){return v.toString(2).padStart(4,"0");}
    function caesar(w,k){return w.toUpperCase().replace(/[A-Z]/g,function(c){return String.fromCharCode((c.charCodeAt(0)-65+k)%26+65);});}
    var d1=K.rnd(2,9),cw=K.one([["THREE",3],["SEVEN",7],["EIGHT",8],["FOUR",4],["NINE",9],["FIVE",5]]),sh=K.rnd(1,4),
        pt=K.shuffle([["HTTPS",443],["SSH",22],["DNS",53],["HTTP",80],["RDP",3389],["SMTP",25]]).slice(0,3),d3=K.rnd(1,9),
        lost=K.one([2,3,4,5,6,7,8]),order=K.shuffle(CN);
    var ps=[
      {t:"The rack display",tx:"A small display on the rack blinks:\n\n   "+bin(d1)+"\n\nWhich decimal digit is this?",a:String(d1),h:"The places are worth 8, 4, 2 and 1. Add the places that show a 1.",d:d1},
      {t:"The secret note",tx:"A note is stuck under the keyboard:\n\n   "+caesar(cw[0],sh)+"\n\nEvery letter was moved forward by "+sh+(sh===1?" place":" places")+" in the alphabet.\nWhich number word is it?",a:cw[0],alt:String(cw[1]),h:"Go back "+sh+(sh===1?" letter":" letters")+". The first letter is "+cw[0][0]+".",d:cw[1]},
      {t:"The firewall log",tx:"The log shows three open ports. Which port belongs to "+pt[0][0]+"?\n\n   "+K.shuffle(pt).map(function(p){return p[1];}).join("     "),a:String(pt[0][1]),h:"It is not "+pt[1][1]+". That port belongs to "+pt[1][0]+".",d:d3,say:"The correct port opens a small box. Inside is the digit "+d3+"."},
      {t:"The broken network",tx:"10.0.0."+(lost-1)+"   reply from host\n10.0.0."+lost+"   request timed out\n10.0.0."+(lost+1)+"   reply from host\n\nOne server is not answering. What is the last number of its IP address?",a:String(lost),h:"\"Request timed out\" means that there was no answer.",d:lost}
    ];
    ps=K.shuffle(ps);ps.forEach(function(p,i){p.c=CN[i];});
    var fin=order.map(function(c){return ps.filter(function(p){return p.c===c;})[0].d;}).join("");
    ps.push({t:"The door lock",tx:"The keypad has four colored lamps in this order:\n\n   "+order.join("  →  ")+"\n\nEnter the four digits.",a:fin,h:"Look at the colors of the digits you have found. The first one is "+fin[0]+"."});
    function digits(){return '<div class="k-scene ks-d">'+CN.map(function(c,i){return '<span class="'+(i<n?"o":i===n?"c":"")+'" style="color:'+(i<n?CC[c]:"")+';border-color:'+CC[c]+'">'+(i<n?ps[i].d:"?")+'</span>';}).join("")+'<span class="'+(n===4?"c":"")+'">🚪</span></div>';}
    function draw(){
      Z=ps[n];hint=false;G.html('<div class="k-top"><b>Rätsel '+(n+1)+' von 5: '+Z.t+'</b><span class="k-clock"></span></div>'+digits()+'<div class="k-card"><pre class="ks-pl">'+esc(Z.tx)+'</pre>'+K.input("Your answer","Eingeben")+'<div class="k-msg" role="status"></div><div class="k-row">'+K.btn("Tipp (−30 Sekunden)","hint")+'</div></div>');
      G.$("#kIn").focus({preventScroll:true});tick();G.top();
    }
    function tick(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=G.$(".k-clock");if(c){c.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");c.classList.toggle("low",s<=60);}if(!s){G.off(iv);G.end({title:"Die Zeit ist um",pts:n*100,lvl:n,text:"Du hast "+n+" von 5 Rätseln gelöst. Die Lösung hier war: "+esc(Z.a)+"."});}}
    G.acts={hint:function(v,b){if(hint)return;hint=true;b.disabled=true;end-=30000;G.$(".k-msg").innerHTML="<b>Tipp:</b> "+esc(Z.h);tick();},nx:draw,submit:function(v){
      if(!v.trim()||!G.$(".k-in"))return;var x=K.norm(v);if(x===K.norm(Z.a)||(Z.alt&&x===Z.alt)){
        n++;G.right++;if(n===5){var s=Math.max(0,Math.ceil((end-Date.now())/1000));G.off(iv);G.end({title:"Du bist frei!",pts:500+s*2,lvl:5,win:true,text:"Alle fünf Rätsel gelöst. Übrige Zeit: "+Math.floor(s/60)+":"+String(s%60).padStart(2,"0")+" Minuten."});return;}
        G.sfx("ok");G.$(".k-scene").outerHTML=digits();G.$(".k-in").remove();G.$(".k-msg").innerHTML='<b class="ok">Richtig!</b> '+(Z.say?esc(Z.say)+" ":"")+'Your <b style="color:'+CC[Z.c]+'">'+Z.c+'</b> digit is <b style="color:'+CC[Z.c]+'">'+Z.d+'</b>.';G.$(".k-row").innerHTML=K.btn(n===4?"Zum Türschloss":"Nächstes Rätsel","nx","","pri big");G.$('[data-a="nx"]').focus({preventScroll:true});
      }else{end-=20000;G.sfx("no");G.$(".k-msg").innerHTML='<b class="no">Falsch.</b> Das kostet 20 Sekunden.';G.$("#kIn").value="";tick();}}};
    iv=G.every(250,tick);draw();
  }});

/* 47 Odd One Out */
K.def({id:"odd",title:"Was passt nicht?",logo:["Was","passt nicht?"],color:"#F5B84B",src:"own",mc:K.MC.odd,
  tag:"Ein Wort passt nicht zu den anderen. Finde es und begründe es auf Englisch.",
  rules:["Schritt 1: Welches der vier Wörter passt nicht dazu? (<b>100 Punkte</b>)","Schritt 2: Wähle die richtige <b>Begründung</b> auf Englisch. (<b>50 Punkte</b>)","Schritt 3: Sage den Satz laut oder finde eine eigene Begründung.","Hast du eine andere gute Idee? Im Kurs zählt jede Begründung, die ihr erklären könnt."],
  o:[K.players(1,4,false),K.sel("r","Aufgaben pro Team",[[5,"5"],[8,"8"],[10,"10"]],8)],
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.odd),tot=Math.min(G.opt.r,Math.floor(Q.length/T.length))*T.length,i=-1,c1=0;
    function next(){
      i++;if(i>=tot){G.end({lvl:c1,win:T.length<2&&T[0].p>=tot*115});return;}var r=Q[i],t=T[i%T.length];
      G.html('<div class="k-top"><b>Aufgabe '+(Math.floor(i/T.length)+1)+' von '+tot/T.length+'</b>'+(T.length<2?'<span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div id="kQ"></div>');
      function pt(){(G.$(".k-team.on b")||G.$(".k-pts")).textContent=num(t.p);}
      G.ask("#kQ",K.mk("Which word is the odd one out?",r.o[0],r.o.slice(1),"",{noDuck:true}),{onAns:function(a){if(a.ok){t.p+=100;c1++;t.ok++;}else a.x.q="Odd one out: "+a.x.o.join(", ");pt();},msg:function(a){return (a.ok?"+100 Punkte. ":"")+"Und warum?";},row:function(){return K.btn("Weiter: Begründung wählen","why","","pri big");}});
      G.acts.why=function(){/* falsche Gründe: klare Aussagen, die auf die drei übrigen Wörter nicht zutreffen */
        var w=K.shuffle(["The others are browsers.","The others are audio formats.","The others are mail protocols.","The others are meetings.","The others measure frequency.","The others are network topologies.","The others are printer supplies.","The others are version control systems."].filter(function(z){return r.e.indexOf(z)<0;})).slice(0,2),
            own=(K.sent(r.e)[1]||r.e);
        G.ask("#kQ",K.mk("Why is \""+r.o[0]+"\" the odd one out?",own,w,"",{noDuck:true,cls:"one"}),{next:next,label:i===tot-1?"Zum Ergebnis":"Weiter",onAns:function(a){if(a.ok)t.p+=50;pt();G.right=c1;},msg:function(a){return (a.ok?"+50 Punkte. ":"")+"<small>Jetzt laut: <b>"+esc(r.e)+"</b></small>";}});};
      G.top();
    }
    next();
  }});

/* 48 Connect Four Terms */
var GC=["#F5D84B","#7BE3A9","#7CB8FF","#D3A4FF"];
K.def({id:"connect",title:"Vierergruppen",logo:["Vierer","gruppen"],color:"#7CB8FF",src:"own",
  tag:"16 Begriffe, vier versteckte Gruppen. Welche vier gehören zusammen?",
  rules:["Wähle <b>vier Begriffe</b>, die zusammengehören, und klicke auf Prüfen.","Stimmt die Gruppe, wird ihr Name aufgedeckt.","Du darfst höchstens <b>vier Fehler</b> machen. Bei drei richtigen Begriffen bekommst du einen Hinweis.","Im Kurs: Erklärt auf Englisch, was die vier Begriffe verbindet."],
  o:[K.sel("r","Tafeln",[[1,"1"],[2,"2"],[3,"3"]],2)],unit:function(n){return n+" Gruppen gefunden";},
  start:function(G){
    var L=K.shuffle(D.conn).slice(0,G.opt.r),n=-1,b,left,sel,done,er,p=0,tot=0,tried;
    function next(){n++;if(n>=L.length){G.end({pts:p,lvl:tot,win:tot===L.length*4});return;}b=L[n];left=K.shuffle([].concat.apply([],b.map(function(g){return g.t;})));sel=[];done=[];er=0;tried=[];draw("Wähle vier Begriffe.");G.top();}
    function gr(i,x){return '<div class="ks-gr k-pop" style="background:'+GC[i]+(x?';opacity:.6':'')+'"><b>'+esc(b[i].n)+'</b>'+b[i].t.map(esc).join(", ")+'</div>';}
    function draw(m,end){
      G.html('<div class="k-top"><b>Tafel '+(n+1)+' von '+L.length+'</b><span aria-label="'+er+' Fehler">Fehler: '+"●".repeat(er)+"○".repeat(4-er)+'</span><span class="k-pts r">'+num(p)+'</span></div>'+done.map(function(i){return gr(i);}).join("")+(end?b.map(function(_,i){return done.indexOf(i)<0?gr(i,true):"";}).join(""):'<div class="ks-g">'+left.map(function(t){return '<button type="button" data-a="t" data-v="'+esc(t)+'" class="'+(sel.indexOf(t)>-1?"s":"")+'" aria-pressed="'+(sel.indexOf(t)>-1)+'">'+esc(t)+'</button>';}).join("")+'</div>')+'<div class="k-msg" role="status">'+m+'</div><div class="k-row">'+(end?K.btn(n<L.length-1?"Nächste Tafel":"Zum Ergebnis","nx","","pri big"):K.btn("Prüfen","chk","","pri big",sel.length!==4)+K.btn("Mischen","mix")+K.btn("Auswahl löschen","clr","","",!sel.length))+'</div>');
    }
    G.acts={nx:next,mix:function(){left=K.shuffle(left);draw("");},clr:function(){sel=[];draw("");},t:function(t){var i=sel.indexOf(t);if(i>-1)sel.splice(i,1);else if(sel.length<4)sel.push(t);G.sfx("pick");draw("");},chk:function(){
      var k=sel.slice().sort().join("|");if(tried.indexOf(k)>-1){draw("Diese Kombination hast du schon versucht.");return;}tried.push(k);
      var c=b.map(function(g){return g.t.filter(function(x){return sel.indexOf(x)>-1;}).length;}),h=c.indexOf(4);
      if(h>-1){var v=Math.max(50,200-er*30);p+=v;tot++;G.right++;done.push(h);left=left.filter(function(x){return sel.indexOf(x)<0;});sel=[];G.sfx("ok");draw('<b class="ok">'+esc(b[h].n)+'!</b> +'+v+' Punkte.',done.length===4);}
      else{er++;G.sfx("no");if(er>=4){sel=[];draw('<b class="no">Vier Fehler.</b> So wäre es richtig gewesen.',true);}else draw('<b class="no">Leider nicht.</b>'+(Math.max.apply(0,c)===3?" Fast: Drei davon gehören zusammen!":""));}}};
    next();
  }});

/* 49 Pitch or Pass */
K.def({id:"pitch",title:"Überzeug die Jury",logo:["Überzeug","die Jury"],color:"#FF6FB5",src:"own",
  tag:"30 Sekunden, ein Produkt, drei Redemittel: Überzeuge die Jury auf Englisch.",
  rules:["Du bekommst ein Produkt und <b>drei englische Redemittel</b>. Du hast 20 Sekunden zum Nachdenken.","Halte dann deinen <b>Pitch</b>. Klickt die Redemittel an, sobald sie vorkommen (je 50 Punkte).","Danach vergibt die Jury <b>ein bis fünf Sterne</b> (je 40 Punkte).","Einmal pro Spiel darfst du <b>Pass</b> sagen und ein anderes Produkt ziehen.","Allein: Sprich laut oder nimm dich mit dem Handy auf und bewerte dich selbst."],
  o:[K.players(1,4,false),K.sel("t","Redezeit",[[30,"30 Sekunden"],[45,"45 Sekunden"],[60,"60 Sekunden"]],30),K.sel("r","Pitches pro Team",[[1,"1"],[2,"2"],[3,"3"]],2)],
  unit:function(n){return n+" Redemittel benutzt";},
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.pitch),i=-1,tot=G.opt.r*T.length,c,t,used,ph,iv,stars,sum=0;
    function draw1(){if(!Q.length)Q=K.shuffle(D.pitch);c=Q.pop();used=[];}
    function next(){i++;if(i>=tot){G.end({lvl:sum,win:T.length<2&&T[0].p>=tot*250});return;}t=T[i%T.length];draw1();ph="ready";view();G.top();}
    function view(){
      G.html('<div class="k-top"><b>Pitch '+(Math.floor(i/T.length)+1)+' von '+G.opt.r+'</b><span class="k-clock"></span></div>'+G.board(i%T.length)+'<div class="k-scene" style="padding:20px;text-align:center"><p class="k-small" style="margin:0 0 6px">'+(T.length>1?esc(t.n)+" verkauft":"Du verkaufst")+'</p><p class="k-big">'+esc(c[0])+'</p></div><div class="k-card"><p class="k-small" style="margin:0">Benutze diese Redemittel'+(ph==="talk"?" und klicke sie an, wenn sie vorkommen":"")+':</p><div class="ks-ph">'+c[1].split(";").map(function(f,k){return '<button type="button" data-a="ph" data-v="'+k+'" class="'+(used.indexOf(k)>-1?"s":"")+'" aria-pressed="'+(used.indexOf(k)>-1)+'"'+(ph==="ready"?" disabled":"")+'>'+(used.indexOf(k)>-1?"✓ ":"")+esc(f.trim())+'</button>';}).join("")+'</div>'+
        (ph==="ready"?'<div class="k-row">'+K.btn("Vorbereiten (20 Sekunden)","prep","","big")+K.btn("🎤 Pitch starten","go","","pri big")+K.btn("Pass: anderes Produkt","pass","","",!!t.pass)+'</div>':ph==="talk"?'<div class="k-row">'+K.btn("Fertig","stop","","pri big")+'</div>':
          '<h3 class="k-q" style="margin:14px 0 4px">'+(T.length>1?"Die Jury vergibt Sterne":"Wie gut war dein Pitch?")+'</h3><div class="ks-st">'+[1,2,3,4,5].map(function(s){return '<button type="button" data-a="st" data-v="'+s+'" class="'+(s<=stars?"s":"")+'" aria-label="'+s+' Sterne">⭐</button>';}).join("")+'</div><div class="k-row">'+K.btn("Punkte vergeben","give","","pri big",!stars)+'</div>')+'</div>');
    }
    function clock(sec,f){G.off(iv);var end=Date.now()+sec*1000;function k(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),e=G.$(".k-clock");if(e){e.textContent=s;e.classList.toggle("low",s<=5);}if(!s){G.off(iv);f();}}iv=G.every(200,k);k();}
    G.acts={prep:function(v,b){b.disabled=true;G.after(0,function(){clock(20,talk);});},go:talk,pass:function(){t.pass=1;G.off(iv);draw1();view();},ph:function(k){k=+k;var j=used.indexOf(k);if(j>-1)used.splice(j,1);else{used.push(k);G.sfx("pick");}view();},stop:jury,st:function(s){stars=+s;view();},give:function(){t.p+=used.length*50+stars*40;sum+=used.length;G.right=sum;G.sfx("win");next();}};
    function talk(){ph="talk";view();clock(G.opt.t,jury);}
    function jury(){G.off(iv);G.sfx("lock");ph="jury";stars=0;view();}
    next();
  }});

/* 50 Grand Final Mix */
var KIND=[["fact","Fact or Fake","🧐"],["emoji","Emoji Decoder","🧩"],["acro","Acronym Arena","🔤"],["colloc","Collocation Clash","🔗"],["ff","False Friend Alarm","🚨"],["odd","Odd One Out","🙃"],["two","Two Truths and a Bug","🐛"],["rank","Rank the Stack","📊"],["est","Closest Byte","🎯"],["time","Timeline Showdown","⏳"],["taboo","Forbidden Words","🤐"],["code","Code Impostor","👾"],["hilo","Higher or Lower","↕️"],["phish","Phish or Real?","🎣"],["help","Help Desk Live","📞"]];
K.def({id:"final",title:"Großes Finale",logo:["Großes","Finale"],color:"#FFD45C",bot:true,
  tag:"Das große Finale: zufällige Runden aus allen Shows. Wer holt den Pokal?",
  rules:["Jede Runde kommt aus einer <b>anderen Show</b>: Emojis, Mythen, Code, Phishing und mehr.","Dazwischen gibt es Fragen aus deinem gewählten <b>Lernfeld</b>.","Richtig bringt 100 Punkte, in weniger als acht Sekunden 150.","In der <b>letzten Runde</b> setzt jedes Team einen Teil seiner Punkte."],
  o:[K.players(1,4,true,2),K.sel("r","Runden",[[5,"5"],[8,"8"],[12,"12"]],8)],
  start:function(G){
    var T=G.teams,R=G.opt.r,rd=0,k=0,x,kd,L=K.shuffle(KIND),plan=[],pool,bets,i;
    for(i=0;i<R-1;i++)plan.push(i%3===2?["q","Lernfeld-Frage","💻"]:L.pop());plan.push(["q","Finalrunde","🏆"]);
    function round(){
      rd++;if(rd>R){G.end({html:'<div style="font-size:84px;line-height:1.2">🏆</div>'});return;}kd=plan[rd-1];k=0;
      pool=kd[0]==="q"?null:K.shuffle(K.MC[kd[0]]());bets=T.map(function(){return 0;});
      var last=rd===R;G.sfx("joker");
      G.html(G.board(-1)+'<div class="k-end k-pop"><p>Runde '+rd+' von '+R+'</p><div class="p" style="font-size:84px">'+kd[2]+'</div><h3>'+esc(kd[1])+'</h3>'+(last?'<p>Jedes Team setzt jetzt Punkte, bevor die Frage kommt.</p><div id="kB"></div>':'')+'<div class="k-row c">'+K.btn("Los!","go","","pri big",last)+'</div></div>');
      if(last){T.forEach(function(t){if(t.bot||t.p<=0)bets[t.i]=t.p>0?Math.round(t.p*.5/10)*10:50;});bet();}G.top();
    }
    function bet(){var op=T.filter(function(t){return !bets[t.i];});G.$("#kB").innerHTML=T.map(function(t){return '<div class="k-row c"><b style="color:'+t.c+'">'+esc(t.n)+'</b>'+(bets[t.i]?'<span>setzt '+num(bets[t.i])+'</span>':[.25,.5,1].map(function(f){var v=Math.max(10,Math.round(t.p*f/10)*10);return K.btn((f===1?"Alles: ":"")+num(v),"bet",t.i+"|"+v);}).join(""))+'</div>';}).join("");G.$('[data-a="go"]').disabled=op.length>0;}
    function ask(){
      if(k>=T.length){round();return;}var t=T[k],last=rd===R;x=pool?pool.pop():G.q();
      G.html('<div class="k-top"><b>Runde '+rd+' von '+R+'</b><span>'+kd[2]+' '+esc(kd[1])+'</span>'+(last?'<span>Einsatz: '+num(bets[k])+'</span>':'')+'</div>'+G.board(k)+G.who(t)+'<div id="kQ"></div>');
      G.ask("#kQ",x,{bot:t.bot,next:function(){k++;ask();},onAns:function(r){r.p=last?(r.ok?bets[k]:-bets[k]):r.ok?(r.ms<8000&&!t.bot?150:100):0;t.p+=r.p;if(r.ok&&t.bot)G.right--;var b=G.$(".k-team.on b");if(b)b.textContent=num(t.p);},msg:function(r){return r.p?(r.p>0?"+":"−")+num(Math.abs(r.p))+" Punkte.":"";}});
      if(x.em)G.A.host.querySelector(".k-q").style.fontSize="64px";G.top();
    }
    G.acts={go:ask,bet:function(v){v=v.split("|");bets[+v[0]]=+v[1];bet();}};
    round();
  }});
})();
