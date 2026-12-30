/* Quizshows, Shows 2 bis 7: Punkte und Risiko. Baukasten: qs-kit.js */
(function(){
"use strict";
var K=window.GWKit,esc=K.esc,num=K.num;
K.css('.kr-pot{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:10px 18px}.kr-pot div{font:500 14px var(--body);color:var(--muted)}.kr-pot b{display:block;font:700 clamp(24px,4vw,40px)/1.05 Outfit,var(--display);color:var(--k)}.kr-pot .w b{color:#fff}'+
'.kr-locks{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:14px}.kr-locks div{padding:12px 6px;border-radius:12px;border:2px solid var(--line);text-align:center;font:700 clamp(12px,1.5vw,17px) Outfit,var(--display);color:var(--muted)}.kr-locks i{display:block;font-style:normal;font-size:24px}.kr-locks .o{border-color:var(--ok);color:var(--ok)}.kr-locks .c{border-color:var(--k);color:#fff;box-shadow:0 0 22px -6px var(--k)}.kr-locks u{display:flex;justify-content:center;gap:5px;margin-top:6px;text-decoration:none}.kr-locks u s{width:10px;height:10px;border-radius:50%;background:var(--surface2)}.kr-locks u s.f{background:var(--k)}'+
'.kv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.kv>div{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;border:2px solid var(--line);background:var(--bg);text-align:center}.kv p{flex:1;margin:0;font:500 16px/1.3 var(--body);display:grid;place-items:center}.kv b{font:700 32px/1 Outfit,var(--display);color:var(--k)}.kv .bt{display:flex;gap:6px;justify-content:center}.kv .bt .qs-btn{padding:6px 12px;font-size:20px;min-width:46px}.kv .ok{border-color:var(--ok);background:rgba(61,220,151,.14)}.kv .no{opacity:.45}.kv .st{height:70px;display:flex;align-items:flex-end}.kv .st i{display:block;width:100%;border-radius:6px 6px 0 0;background:linear-gradient(var(--k),transparent);transition:height .25s}'+
'.kr-life{display:flex;gap:6px;font-size:24px}.kr-life span.x{filter:grayscale(1);opacity:.3}'+
'@media (max-width:720px){.kv{grid-template-columns:1fr 1fr}.kv .st{height:34px}.kr-locks{gap:4px;padding:8px}.kr-locks div{padding:8px 2px}}');

/* 2 Cash Out or Crash */
function curve(n,crash){
  var W=900,H=170,p=[],i,m=10;for(i=0;i<=m;i++)p.push([40+i*(W-80)/m,H-16-(Math.pow(2,i*.62)-1)/(Math.pow(2,m*.62)-1)*(H-46)]);
  var d=p.slice(0,n+1).map(function(q,i){return (i?"L":"M")+q[0].toFixed(0)+" "+q[1].toFixed(0);}).join(""),e=p[n],c=crash?"#E5604F":"#FF8A5B";
  return '<div class="k-scene"><svg viewBox="0 0 '+W+' '+H+'" style="max-height:170px" role="img" aria-label="Kurve nach '+n+' richtigen Antworten">'+
    p.map(function(q,i){return '<path d="M'+q[0]+' 10V'+(H-16)+'" stroke="#13202B"/><text x="'+q[0]+'" y="'+(H-3)+'" font-size="13" text-anchor="middle" fill="#5D7687">'+(i?num(50*Math.pow(2,i)):"0")+'</text>';}).join("")+
    '<path d="'+d+'L'+e[0]+' '+(H-16)+'L40 '+(H-16)+'Z" fill="'+c+'" opacity=".18"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><text x="'+e[0]+'" y="'+(e[1]+(crash?10:4))+'" font-size="'+(crash?38:32)+'" text-anchor="middle">'+(crash?"💥":"🚀")+'</text></svg></div>';
}
K.def({id:"cash",title:"Sichern oder Absturz",logo:["Sichern","oder Absturz"],color:"#FF8A5B",
  tag:"Jede richtige Antwort verdoppelt deinen Einsatz. Steig rechtzeitig aus, sonst ist alles weg.",
  rules:["Eine Runde beginnt mit <b>100 Punkten</b>. Jede richtige Antwort verdoppelt sie.","Nach jeder Antwort entscheidest du: <b>Punkte sichern</b> oder <b>weiter riskieren</b>.","Eine falsche Antwort lässt die Kurve abstürzen, und die Punkte der Runde sind weg.","Gespielt werden drei Runden. Die Fragen werden länger."],
  o:[K.secs(0)],unit:function(n){return n+" richtig";},
  start:function(G){
    var run=0,bank=0,n,pot,Q,log=[];
    function top(){return '<div class="k-top"><b>Runde '+run+' von 3</b><span>'+log.map(function(x){return x?'✓ '+num(x):'💥 0';}).join(" · ")+'</span></div>';}
    function pots(){return '<div class="k-scene kr-pot"><div>Im Spiel<b>'+num(pot)+'</b></div><div class="w">Gesichert<b>'+num(bank)+'</b></div></div>';}
    function begin(){run++;n=0;pot=0;if(run>3){G.end({pts:bank,text:"Runden: "+log.map(function(x){return x?num(x)+" gesichert":"abgestürzt";}).join(", ")+".",win:bank>=3000});return;}Q=G.qs(10,true);ask();}
    function ask(){
      G.html(top()+curve(n)+pots()+'<div id="kQ"></div>');
      G.ask("#kQ",Q[n],{sec:G.opt.sec,onAns:function(r){if(r.ok){n++;pot=50*Math.pow(2,n);}},
        msg:function(r){return r.ok?"Du hast jetzt "+num(pot)+" Punkte im Spiel.":(pot?"Der Kurs stürzt ab: "+num(pot)+" Punkte sind weg.":"");},
        row:function(r){
          var sc=G.$(".k-scene"),po=G.$(".kr-pot");sc.outerHTML=curve(n,!r.ok);if(!r.ok)pot=0;po.outerHTML=pots();
          if(!r.ok)return K.btn(run<3?"Nächste Runde":"Zum Ergebnis","crash","","pri big");
          return n===10?K.btn(num(pot)+" Punkte sichern","cash","","pri big"):K.btn(num(pot)+" Punkte sichern","cash","","pri big")+K.btn("Weiter riskieren für "+num(pot*2),"go","","big");}});
      G.top();
    }
    G.acts.go=ask;G.acts.cash=function(){bank+=pot;log.push(pot);G.sfx("win");begin();};G.acts.crash=function(){log.push(0);begin();};
    begin();
  }});

/* 3 Root Access */
K.def({id:"root",title:"Root-Zugriff",logo:["Root-","Zugriff"],color:"#5CF29A",
  tag:"Schalte fünf Berechtigungsstufen frei. Jeder Fehler wirft dich eine Stufe zurück.",
  rules:["Fünf Stufen: <b>Guest, User, Power User, Admin, Root</b>.","Zwei richtige Antworten schalten die nächste Stufe frei.","Eine falsche Antwort wirft dich <b>eine Stufe zurück</b>.","Du hast höchstens 25 Fragen. Je weniger du brauchst, desto mehr Punkte bekommst du."],
  o:[K.secs(0)],unit:function(n){return n>=5?"Root erreicht":"Stufe "+n+" von 5";},
  start:function(G){
    var NM=["Guest","User","Power User","Admin","Root"],lv=0,half=0,n=0,MAX=25;
    function locks(){return '<div class="k-scene kr-locks">'+NM.map(function(x,i){var o=i<lv,c=i===lv;return '<div class="'+(o?"o":c?"c":"")+'"><i>'+(o?"🔓":"🔒")+'</i>'+x+'<u><s class="'+(o||(c&&half>0)?"f":"")+'"></s><s class="'+(o?"f":"")+'"></s></u></div>';}).join("")+'</div>';}
    function ask(){
      if(lv>=5||n>=MAX){var p=lv>=5?Math.max(500,2500-(n-10)*100):lv*100;G.end({title:lv>=5?"Root Access granted!":"Access denied",pts:p,lvl:lv,win:lv>=5,text:lv>=5?"Du hast "+n+" Fragen gebraucht. Das Minimum sind 10.":"Nach "+MAX+" Fragen hast du Stufe "+lv+" von 5 erreicht."});return;}
      n++;G.html('<div class="k-top"><b>Frage '+n+'</b><span>höchstens '+MAX+'</span></div>'+locks()+'<div id="kQ"></div>');
      G.ask("#kQ",G.q(),{sec:G.opt.sec,next:ask,label:function(){return lv>=5||n>=MAX?"Zum Ergebnis":"Weiter";},
        onAns:function(r){var was=lv;if(r.ok){if(++half>1){half=0;lv++;}}else{half=0;lv=Math.max(0,lv-1);}r.t=r.ok?(lv>was?"Stufe „"+NM[was]+"“ ist freigeschaltet.":"Noch eine richtige Antwort für „"+NM[lv]+"“."):(was>0?"Du fällst auf „"+NM[lv]+"“ zurück.":"Du bleibst am Anfang.");G.$(".k-scene").outerHTML=locks();},
        msg:function(r){return r.t;}});G.top();
    }
    ask();
  }});

/* 4 Bandwidth Bet */
K.def({id:"bet",title:"Bandbreitenwette",logo:["Bandbreiten","wette"],color:"#5FD4E4",bot:true,
  tag:"Erst wetten, dann die Antworten sehen: Wie sicher bist du dir?",
  rules:["Alle starten mit <b>1.000 Mbit</b>.","Zuerst siehst du nur die Frage. Setze einen Teil deiner Bandbreite.","Erst danach erscheinen die vier Antworten. Richtig: Du gewinnst den Einsatz. Falsch: Du verlierst ihn.","Wer nichts mehr hat, bekommt 100 Mbit Notfall-Bandbreite."],
  o:[K.players(1,4,true),K.sel("r","Fragen pro Team",[[4,"4"],[6,"6"],[8,"8"]],6)],
  start:function(G){
    var i=0,T=G.teams,tot=T.length*G.opt.r,x,t;T.forEach(function(q){q.p=1000;});
    function bet(){
      if(i>=tot){G.end({val:function(t){return num(t.p)+" Mbit";},text:"Gestartet sind alle mit 1.000 Mbit."});return;}
      t=T[i%T.length];if(t.p<=0){t.p=100;t.help=true;}x=G.q();
      G.html('<div class="k-top"><b>Runde '+(Math.floor(i/T.length)+1)+' von '+G.opt.r+'</b></div>'+G.board(i%T.length)+G.who(t,t.help?"bekommt 100 Mbit Notfall-Bandbreite und setzt":t.n==="Du"?"setzt jetzt":"setzt")+'<div id="kQ"><div class="k-card"><div class="k-meta">'+esc(x.lf+" · "+x.topic)+'</div><h3 class="k-q">'+(window.GWCQ||String)(esc(x.q))+'</h3><p class="k-small">Die vier Antworten sind noch verdeckt. Wie viel setzt du?</p><div class="k-row">'+
        [.1,.25,.5,1].map(function(f){var v=Math.max(10,Math.round(t.p*f/10)*10);return K.btn((f===1?"Alles: ":"")+num(v)+" Mbit","bet",v,"big"+(f===1?" pri":""),!!t.bot);}).join("")+'</div></div></div>');
      t.help=false;G.top();if(t.bot)G.after(1500,function(){show(Math.max(10,Math.round(t.p*K.one([.1,.25,.25,.5])/10)*10));});
    }
    function show(v){
      v=Math.min(v,t.p);G.sfx("lock");
      G.ask("#kQ",x,{bot:t.bot,next:function(){i++;bet();},label:i===tot-1?"Zum Ergebnis":"Weiter",onAns:function(r){t.p+=r.ok?v:-v;var b=G.$(".k-team.on b");if(b)b.textContent=num(t.p);},msg:function(r){return (r.ok?"+":"−")+num(v)+" Mbit.";}});
      var w=G.$(".k-who");if(w)w.innerHTML='<em>'+esc(t.n)+'</em> · Einsatz: '+num(v)+' Mbit';
    }
    G.acts.bet=function(v){show(+v);};bet();
  }});

/* 5 Data Vault */
K.def({id:"vault",title:"Datentresor",logo:["Daten","tresor"],color:"#F5B84B",need:8,
  tag:"Verteile deine 100 Credits auf vier Tresore. Nur was auf der richtigen Antwort liegt, bleibt dir.",
  rules:["Du startest mit <b>100 Credits</b>.","Verteile bei jeder Frage <b>alle</b> Credits auf die vier Antworten. Du darfst auch alles auf eine setzen.","Was auf falschen Antworten liegt, ist weg.","Acht Fragen. Wie viele Credits rettest du bis zum Schluss?"],
  o:[K.secs(0,[0,45,60,90])],unit:function(n){return "bis Frage "+n;},
  start:function(G){
    var n=0,have=100,Q=G.qs(8,true),put,x,iv;
    function left(){return have-put.reduce(function(a,b){return a+b;},0);}
    function draw(done){
      var l=left();
      G.$("#kV").innerHTML='<div class="kv">'+x.o.map(function(t,i){return '<div class="'+(done?(i===x.a?"ok":"no"):"")+'"><p>'+esc(t)+'</p><div class="st"><i style="height:'+(put[i]/have*100)+'%"></i></div><b>'+put[i]+'</b>'+(done?'':'<span class="bt">'+K.btn("−","sub",i,"",!put[i])+K.btn("+","add",i,"",!l)+'</span>'+K.btn("Rest hierhin","all",i,"",!l))+'</div>';}).join("")+'</div>'+
        (done?'':'<div class="k-row"><span class="k-pts">'+(l?"Noch "+l+" Credits verteilen":"Alles verteilt")+'</span>'+K.btn("Tresore schließen","lock","","pri big",l>0)+K.btn("Zurücksetzen","reset")+'</div>');
    }
    function ask(){
      if(n>=8||have<=0){G.end({title:have>0?"Tresor gesichert!":"Alle Tresore sind leer",pts:have*10,lvl:n,win:have>=30,big:have+" Credits",text:have>0?"So viel ist von 100 Credits übrig.":"Bei Frage "+n+" war Schluss."});return;}
      x=Q[n];n++;put=[0,0,0,0];
      G.html('<div class="k-top"><b>Frage '+n+' von 8</b><span class="k-pts r">'+have+' Credits</span></div><div class="k-card"><div class="k-meta"><span>'+esc(x.lf+" · "+x.topic)+'</span><span class="k-clock"></span></div><h3 class="k-q">'+(window.GWCQ||String)(esc(x.q))+'</h3><div id="kV"></div><div class="k-msg" role="status"></div><div class="k-row" id="kR"></div></div>');draw();G.top();
      if(G.opt.sec){var end=Date.now()+G.opt.sec*1000;iv=G.every(200,function(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=G.$(".k-clock");c.textContent=s;c.classList.toggle("low",s<=10);if(!s)lock();});}
    }
    function lock(){
      G.off(iv);var k=put[x.a],lost=have-k,ok=k>0;draw(true);have=k;if(k===0||lost>k)G.miss(x);if(ok)G.right++;G.sfx(ok?"ok":"no");
      G.$(".k-pts").textContent=have+" Credits";
      G.$(".k-msg").innerHTML='<b class="'+(ok?"ok":"no")+'">'+(lost?(ok?"Du behältst "+k+" Credits.":"Alles verloren."):"Alles gerettet!")+'</b> Richtig ist: '+esc(x.o[x.a])+'.<small>'+esc(x.e)+'</small>'+G.C.duck(x);
      G.$("#kR").innerHTML=K.btn(n>=8||have<=0?"Zum Ergebnis":"Nächste Frage","next","","pri big");G.see(G.$("#kR"));
    }
    G.acts={add:function(i){put[i]+=Math.min(5,left());draw();},sub:function(i){put[i]-=Math.min(5,put[i]);draw();},all:function(i){put[i]+=left();draw();},reset:function(){put=[0,0,0,0];draw();},lock:lock,next:ask};
    ask();
  }});

/* 6 Hot Swap */
K.def({id:"swap",title:"Fragentausch",logo:["Fragen","tausch"],color:"#FF6FB5",need:18,bot:true,
  tag:"Eine Frage pro Runde darfst du gegen eine unbekannte tauschen. Sie zählt doppelt.",
  rules:["Drei Runden mit je <b>drei Fragen</b> pro Team.","Gefällt dir eine Frage nicht? Tausche sie <b>einmal pro Runde</b> gegen eine unbekannte.","Die neue Frage zählt <b>200 statt 100 Punkte</b>, aber zurücktauschen geht nicht.","Tauschen geht nur, solange du noch nicht geantwortet hast."],
  o:[K.players(1,4,true),K.secs(0)],
  start:function(G){
    var T=G.teams,i=0,tot=T.length*9,used={};
    function ask(sw){
      if(i>=tot){G.end({});return;}
      var t=T[i%T.length],rd=Math.floor(i/T.length/3)+1,key=rd+"|"+t.i,can=!used[key]&&!sw,v=sw?200:100;
      G.html('<div class="k-top"><b>Runde '+rd+' von 3</b><span>Frage '+(Math.floor(i/T.length)%3+1)+' von 3</span></div>'+G.board(i%T.length)+G.who(t)+'<div id="kQ" class="'+(sw?"k-pop":"")+'"></div>');
      G.ask("#kQ",G.q(),{sec:G.opt.sec,bot:t.bot,next:function(){i++;ask();},label:i===tot-1?"Zum Ergebnis":"Weiter",onAns:function(r){if(r.ok)t.p+=v;var b=G.$(".k-team.on b")||G.$(".k-pts");if(b)b.textContent=num(t.p);},msg:function(r){return r.ok?"+"+v+" Punkte.":"";}});
      if(!t.bot)G.A.row.innerHTML=sw?'<span class="k-pts">Tauschfrage: 200 Punkte</span>':K.btn("🔁 Fragentausch: unbekannte Frage für 200 Punkte","swap",key,"big",!can);
      G.top();
    }
    G.acts.swap=function(k){if(G.A.done)return;used[k]=1;G.A.done=true;G.off(G.A.iv);G.sfx("joker");ask(true);};
    ask();
  }});

/* 7 The Last Backup */
K.def({id:"backup",title:"Letztes Backup",logo:["Letztes","Backup"],color:"#8FB3FF",need:20,
  tag:"Drei Leben, 20 Fragen und genau ein Backup. Wann setzt du es?",
  rules:["Du hast <b>drei Leben</b>. Jede falsche Antwort kostet eines.","Richtige Antworten in Folge bringen immer mehr Punkte.","<b>Ein einziges Backup:</b> Es speichert deine Leben und Punkte im Moment, in dem du es setzt.","Ohne Leben wird das Backup eingespielt. Gibt es keines, ist die Show zu Ende."],
  o:[K.secs(0)],unit:function(n){return "bis Frage "+n;},
  start:function(G){
    var n=0,life=3,p=0,st=0,bk=null,used=false,Q=G.qs(20,true);
    function top(){return '<div class="k-top"><b>Frage '+n+' von 20</b><span class="kr-life" aria-label="'+life+' Leben">'+[1,2,3].map(function(i){return '<span class="'+(i>life?"x":"")+'">💾</span>';}).join("")+'</span><span>'+(used?"Backup verbraucht":bk?"Backup: Frage "+bk.n+", "+bk.life+" Leben, "+num(bk.p)+" Punkte":"Noch kein Backup")+'</span><span class="k-pts r">'+num(p)+'</span></div>';}
    function ask(){
      if(n>=20){G.end({title:"System gerettet!",pts:p+life*200,lvl:20,win:true,text:"Alle 20 Fragen überstanden. Jedes übrige Leben bringt 200 Punkte extra."});return;}
      n++;G.html('<div id="kT">'+top()+'</div><div id="kQ"></div><div class="k-row">'+K.btn(bk||used?"Backup ist gesetzt":"💽 Backup jetzt setzen","bk","","",!!bk||used)+'</div>');
      G.ask("#kQ",Q[n-1],{sec:G.opt.sec,next:function(){if(life>0)ask();else if(bk&&!used){life=bk.life;p=bk.p;used=true;G.sfx("joker");restore();}else G.end({title:"System ausgefallen",pts:p,lvl:n,text:"Bei Frage "+n+" war das letzte Leben weg."});},
        onAns:function(r){if(r.ok){st++;r.g=50+50*Math.min(st,5);p+=r.g;}else{st=0;life--;}G.$("#kT").innerHTML=top();},msg:function(r){return r.ok?"+"+r.g+" Punkte.":life>0?"Noch "+life+" Leben.":bk&&!used?"Kein Leben mehr, aber du hast ein Backup.":"Kein Leben mehr.";}});G.top();
    }
    function restore(){G.html('<div class="k-end k-pop"><h3>Backup wird eingespielt</h3><div class="p">'+num(p)+' Punkte</div><p>Du hast wieder '+life+" Leben"+' und machst mit Frage '+(n+1>20?20:n+1)+' weiter.</p><div class="k-row c">'+K.btn("Weiter","go","","pri big")+'</div></div>');}
    G.acts.go=ask;G.acts.bk=function(v,b){if(bk||life<1)return;bk={n:n,life:life,p:p};b.disabled=true;b.textContent="Backup ist gesetzt";G.sfx("joker");G.$("#kT").innerHTML=top();};
    ask();
  }});
})();
