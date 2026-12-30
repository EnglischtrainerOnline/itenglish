/* Quizshows, Shows 14 bis 20: Team-Duelle. Baukasten: qs-kit.js */
(function(){
"use strict";
var K=window.GWKit,esc=K.esc,num=K.num;
K.css('.kt-net{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;padding:10px 14px}.kt-net .n{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.kt-net .n i{display:grid;place-items:center;width:54px;height:54px;border-radius:13px;border:2px solid var(--c);background:color-mix(in srgb,var(--c) 22%,#070B10);font-style:normal;font-size:26px;transition:.3s}.kt-net .n i.x{filter:grayscale(1);opacity:.25;border-style:dashed}.kt-net .n em{flex-basis:100%;text-align:center;font:600 14px var(--body);color:var(--c)}.kt-net>b{font:700 26px Outfit,var(--display);color:#fff}'+
'.kt-hex polygon{cursor:pointer;stroke:#04141C;stroke-width:3;transition:fill .2s}.kt-hex g.f:hover polygon,.kt-hex g.f:focus polygon{fill:#2B4457}.kt-hex g{outline:0}'+
'.kt-lane{display:flex;align-items:center;gap:8px;padding:6px 12px}.kt-lane em{font:600 14px var(--body);color:var(--c);width:110px;font-style:normal;overflow-wrap:anywhere}.kt-lane .t{position:relative;flex:1;height:34px;border-radius:17px;background:repeating-linear-gradient(90deg,#13202B 0 calc(12.5% - 2px),#07141C calc(12.5% - 2px) 12.5%)}.kt-lane .t span{position:absolute;top:0;font-size:25px;line-height:34px;transition:left .6s;transform:translateX(-50%)}'+
'.kt-chain{display:flex;gap:6px;padding:12px;flex-wrap:wrap;align-items:center}.kt-chain i{flex:1 1 60px;padding:9px 4px;border-radius:10px;background:var(--surface);border:2px solid var(--line);text-align:center;font:700 17px Outfit,var(--display);color:var(--muted);font-style:normal}.kt-chain i.o{background:var(--k);border-color:var(--k);color:#04141C}'+
'.kt-vote{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.kt-vote div{text-align:center;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}.kt-vote b{display:block;font:700 30px Outfit,var(--display)}'+
'.kt-ball{transition:transform .7s cubic-bezier(.2,.7,.3,1)}.kt-keep{transition:transform .55s}@media (max-width:600px){.kt-net .n i{width:38px;height:38px;font-size:19px}.kt-net .n{gap:4px}.kt-lane em{width:70px}.kt-vote{gap:5px}.kt-vote div{padding:6px 2px}}');
var RB=["#FF5E5E","#4FA3FF"];

/* 14 Red Team vs Blue Team */
K.def({id:"redblue",title:"Rot gegen Blau",logo:["Rot","gegen Blau"],color:"#FF5E5E",bot:true,teamCol:RB,teamNames:["Team Rot","Team Blau"],
  tag:"Zwei Netzwerke, zwei Teams: Greife an oder verteidige dein eigenes Netz.",
  rules:["Jedes Team hat ein Netzwerk mit <b>fünf Systemen</b>.","Nach einer richtigen Antwort wählst du: <b>Angriff</b> (ein gegnerisches System fällt aus), <b>Reparatur</b> oder <b>Firewall</b>.","Eine Firewall blockt genau einen Angriff.","Wer das gegnerische Netz komplett ausschaltet, gewinnt. Nach 24 Fragen zählt, wer mehr Systeme hat."],
  o:[K.players(1,2,true),K.secs(0)],
  start:function(G){
    var T=G.teams,IC=["🖥️","🗄️","🖨️","📡","💻"],i=0;T.forEach(function(t){t.hp=5;t.fw=0;});
    function net(){return '<div class="k-scene kt-net">'+T.map(function(t){return '<div class="n" style="--c:'+t.c+'"><em>'+esc(t.n)+(t.fw?' · 🛡️ Firewall':'')+'</em>'+IC.map(function(s,k){return '<i class="'+(k>=t.hp?"x":"")+'">'+(k>=t.hp?"💀":s)+'</i>';}).join("")+'</div>';}).join("<b>VS</b>")+'</div>';}
    function act(t,a){var e=T[1-t.i];if(a==="hit"){if(e.fw){e.fw=0;return "Der Angriff wurde von der Firewall geblockt.";}e.hp--;return "Treffer! "+esc(e.n)+(e.n==="Du"?" verlierst":" verliert")+" ein System.";}if(a==="fix"){t.hp++;return "Ein System läuft wieder.";}t.fw=1;return "Die Firewall ist aktiv.";}
    function fin(){T.forEach(function(t){t.p=t.hp*200+t.ok*20;});G.end({val:function(t){return t.hp+" Systeme";}});}
    function ask(){
      if(i>=24||T[0].hp<1||T[1].hp<1){fin();return;}
      var t=T[i%2];i++;G.html('<div class="k-top"><b>Zug '+i+'</b><span>höchstens 24</span></div>'+net()+G.who(t)+'<div id="kQ"></div>');
      G.ask("#kQ",G.q(),{sec:G.opt.sec,bot:t.bot,skill:.55,onAns:function(r){if(r.ok){t.ok++;if(t.bot)G.right--;}},
        row:function(r){
          if(!r.ok)return K.btn("Weiter","nx","","pri big");
          if(t.bot){var m=act(t,t.hp<3&&Math.random()<.5?"fix":!t.fw&&Math.random()<.25?"fw":"hit");G.after(700,function(){G.$(".k-scene").outerHTML=net();});return '<span>'+m+'</span>'+K.btn("Weiter","nx","","pri big");}
          return K.btn("⚔️ Angriff","do","hit","pri big")+K.btn("🔧 Reparatur","do","fix","big",t.hp>=5)+K.btn("🛡️ Firewall","do","fw","big",!!t.fw);}});
      G.acts.do=function(a){var m=act(t,a);G.sfx("lock");G.$(".k-scene").outerHTML=net();G.A.row.innerHTML='<span>'+m+'</span>'+K.btn("Weiter","nx","","pri big");};G.top();
    }
    G.acts.nx=ask;ask();
  }});

/* 15 Capture the Server */
K.def({id:"hex",title:"Erobere den Server",logo:["Erobere","den Server"],color:"#B48CFF",bot:true,teamCol:["#F5B84B","#4FA3FF"],teamNames:["Team Gold","Team Blau"],
  tag:"Erobere Feld für Feld und verbinde deine beiden Seiten des Netzes.",
  rules:["Gold verbindet <b>links und rechts</b>, Blau verbindet <b>oben und unten</b>.","Wähle ein freies Feld und beantworte die Frage. Richtig: Das Feld gehört dir.","Falsch: Das Feld bleibt frei, und das andere Team ist dran.","Wer zuerst eine durchgehende Verbindung hat, gewinnt."],
  o:[K.players(1,2,true),K.sel("s","Spielfeld",[[4,"4 x 4 (kurz)"],[5,"5 x 5"]],4),K.secs(0)],
  start:function(G){
    var T=G.teams,N=G.opt.s,B=[],on=0,i;for(i=0;i<N*N;i++)B.push(-1);
    function nb(k){var r=Math.floor(k/N),c=k%N;return [[0,-1],[0,1],[-1,0],[1,0],[-1,1],[1,-1]].map(function(d){return [r+d[0],c+d[1]];}).filter(function(p){return p[0]>=0&&p[0]<N&&p[1]>=0&&p[1]<N;}).map(function(p){return p[0]*N+p[1];});}
    /* kürzester Weg eines Teams: eigene Felder kosten 0, freie 1 */
    function path(t){var D=B.map(function(){return 99;}),F={},Q=[],k,best=null;for(k=0;k<N*N;k++)if((t?Math.floor(k/N):k%N)===0&&B[k]!==1-t){D[k]=B[k]===t?0:1;Q.push(k);}
      while(Q.length){Q.sort(function(a,b){return D[a]-D[b];});k=Q.shift();nb(k).forEach(function(m){if(B[m]===1-t)return;var d=D[k]+(B[m]===t?0:1);if(d<D[m]){D[m]=d;F[m]=k;Q.push(m);}});}
      for(k=0;k<N*N;k++)if((t?Math.floor(k/N):k%N)===N-1&&(best==null||D[k]<D[best]))best=k;
      var p=[],z=best;while(z!=null){p.push(z);z=F[z];}return {d:D[best],p:p};}
    function board(lock){
      var R=N>4?38:46,w=R*Math.sqrt(3),W=w*(N+(N-1)/2)+70,H=R*1.5*(N-1)+R*2+44,s="";
      for(var k=0;k<N*N;k++){var r=Math.floor(k/N),c=k%N,x=35+w/2+c*w+r*w/2,y=22+R+r*R*1.5,p=[];for(var a=0;a<6;a++)p.push((x+R*Math.sin(a*Math.PI/3)).toFixed(1)+","+(y+R*Math.cos(a*Math.PI/3)).toFixed(1));
        var f=B[k]<0&&!lock;s+='<g'+(f?' class="f" role="button" tabindex="0" aria-label="Feld '+(k+1)+'" data-a="pick" data-v="'+k+'"':'')+'><polygon points="'+p.join(" ")+'" fill="'+(B[k]<0?"#1A2B38":T[B[k]].c)+'"/><text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" font-size="20" font-weight="700" fill="'+(B[k]<0?"#7FA0B5":"#04141C")+'" pointer-events="none">'+(B[k]<0?k+1:"🖥️")+'</text></g>';}
      var sl=(N-1)*w/2,k0=w/(3*R),lx=function(x,y){return (x+(y-22-R)*k0).toFixed(1);},rx=35+N*w+13;
      return '<div class="k-scene kt-hex"><svg viewBox="0 0 '+W.toFixed(0)+' '+H.toFixed(0)+'" style="max-height:46vh"><path d="M'+lx(22,26)+' 26L'+lx(22,H-26)+' '+(H-26)+'M'+lx(rx,26)+' 26L'+lx(rx,H-26)+' '+(H-26)+'" stroke="'+T[0].c+'" stroke-width="9" stroke-linecap="round"/><path d="M42 9H'+(28+N*w).toFixed(0)+'M'+(42+sl).toFixed(0)+' '+(H-9)+'H'+(28+N*w+sl).toFixed(0)+'" stroke="'+T[1].c+'" stroke-width="9" stroke-linecap="round"/>'+s+'</svg></div>';
    }
    function turn(){
      for(var t=0;t<2;t++)if(path(t).d===0){T[t].p=1000;T[1-t].p=0;G.end({title:T[t].n==="Du"?"Du gewinnst!":T[t].n+" gewinnt!",val:function(q){return B.filter(function(b){return b===q.i;}).length+" Felder";},html:board(true),win:!T[t].bot});return;}
      var q=T[on];G.html(G.board(on,function(t){return B.filter(function(b){return b===t.i;}).length;})+G.who(q,q.n==="Du"?"wählst ein Feld":"wählt ein Feld")+board(q.bot)+'<div id="kQ"></div>');G.top();
      if(q.bot)G.after(1200,function(){var me=path(1),he=path(0),src=he.d<me.d?he.p:me.p,f=src.filter(function(k){return B[k]<0;});pick(K.one(f.length?f:me.p.filter(function(k){return B[k]<0;})));});
    }
    function pick(k){
      if(B[k]>=0)return;var q=T[on];G.$(".kt-hex").outerHTML='<p class="k-small">Feld '+(k+1)+'</p>';
      G.ask("#kQ",G.q(),{sec:G.opt.sec,bot:q.bot,skill:.55,next:function(){on=1-on;turn();},onAns:function(r){if(r.ok){B[k]=on;if(q.bot)G.right--;}},msg:function(r){return r.ok?"Feld "+(k+1)+" gehört "+(q.n==="Du"?"dir":esc(q.n))+".":"Feld "+(k+1)+" bleibt frei.";}});
    }
    G.acts.pick=function(k){pick(+k);};G.key=function(k,e){var g=e.target.closest&&e.target.closest("g.f");if(g&&(k==="enter"||k===" ")){pick(+g.getAttribute("data-v"));return true;}};
    turn();
  }});

/* 16 Tug of Wire */
K.def({id:"tug",title:"Kabelziehen",logo:["Kabel","ziehen"],color:"#3DDC97",bot:true,teamCol:["#F5B84B","#4FA3FF"],teamNames:["Team Links","Team Rechts"],
  tag:"Tauziehen mit dem Netzwerkkabel: Jede richtige Antwort zieht es auf deine Seite.",
  rules:["Die Teams antworten abwechselnd. Eine richtige Antwort zieht den Stecker <b>ein Feld</b> zu dir.","Wer in weniger als <b>10 Sekunden</b> richtig antwortet, zieht zwei Felder.","Wer den Stecker fünf Felder weit zieht, gewinnt. Nach 24 Fragen zählt die Position."],
  o:[K.players(1,2,true)],
  start:function(G){
    var T=G.teams,pos=0,i=0;
    function sc(){var x=450+pos*70,s="",k;for(k=-5;k<=5;k++)s+='<path d="M'+(450+k*70)+' 112V'+(k%5?122:132)+'" stroke="'+(k?"#2B4457":"#fff")+'" stroke-width="3"/>';
      return '<div class="k-scene"><svg viewBox="0 0 900 140" style="max-height:150px"><rect width="100" height="140" fill="'+T[0].c+'" opacity=".2"/><rect x="800" width="100" height="140" fill="'+T[1].c+'" opacity=".2"/>'+s+
      '<path d="M90 70Q'+(x-120)+' '+(pos>0?92:66)+' '+(x-34)+' 70" stroke="'+T[0].c+'" stroke-width="10" fill="none"/><path d="M'+(x+34)+' 70Q'+(x+120)+' '+(pos<0?92:66)+' 810 70" stroke="'+T[1].c+'" stroke-width="10" fill="none"/><rect x="'+(x-36)+'" y="50" width="72" height="40" rx="7" fill="#DCE8F2"/><path d="M'+(x-20)+' 56v14M'+(x-10)+' 56v14M'+x+' 56v14M'+(x+10)+' 56v14M'+(x+20)+' 56v14" stroke="#B9820E" stroke-width="4"/><text x="50" y="86" font-size="44" text-anchor="middle">'+(pos<0?"😄":pos>2?"😰":"😤")+'</text><text x="850" y="86" font-size="44" text-anchor="middle">'+(T[1].bot?"🤖":pos>0?"😄":pos<-2?"😰":"😤")+'</text></svg></div>';}
    function ask(){
      if(Math.abs(pos)>=5||i>=24){T[0].p=pos<0?500-pos*100:0;T[1].p=pos>0?500+pos*100:0;G.end({val:function(t){return t.ok+" richtig";},html:sc(),text:pos?"":"Der Stecker liegt genau in der Mitte."});return;}
      var t=T[i%2],d=t.i?1:-1;i++;G.html('<div class="k-top"><b>Frage '+i+'</b><span>höchstens 24</span></div>'+sc()+G.who(t)+'<div id="kQ"></div>');
      G.ask("#kQ",G.q(),{bot:t.bot,skill:.6,next:ask,onAns:function(r){if(r.ok){t.ok++;if(t.bot)G.right--;r.s=!t.bot&&r.ms<10000?2:1;pos=Math.max(-5,Math.min(5,pos+d*r.s));G.$(".k-scene").outerHTML=sc();}},msg:function(r){return r.ok?(r.s>1?"Schnell! Zwei Felder.":"Ein Feld."):"Das Kabel bewegt sich nicht.";}});G.top();
    }
    ask();
  }});

/* 17 One Against All */
K.def({id:"oneall",title:"Allein gegen alle",logo:["Allein","gegen alle"],color:"#F5B84B",
  tag:"Eine Person spielt gegen die Mehrheit der ganzen Gruppe.",
  rules:["Zuerst antwortet die <b>Einzelperson</b> geheim. Alle anderen schauen kurz weg.","Dann stimmt die <b>Gruppe</b> ab, zum Beispiel mit A, B, C oder D im Chat. Trage die Stimmen ein.","Es zählt die Antwort mit den meisten Stimmen. Bei Gleichstand zählt die Gruppe als falsch.","Allein? Dann stimmen 20 simulierte Mitspieler ab."],
  o:[K.sel("m","Wer ist die Gruppe?",[["g","Mein Kurs stimmt ab"],["s","20 simulierte Mitspieler"]],"g"),K.sel("r","Fragen",[[6,"6"],[8,"8"],[10,"10"]],8)],
  namesPh:"Name der Einzelperson",
  start:function(G){
    var n=0,x,mine,V,L="ABCD",t=[{n:G.names[0]||"Einzelperson",p:0,c:"#F5B84B",i:0,ok:0},{n:"Alle",p:0,c:"#4FA3FF",i:1,bot:true,ok:0}];G.teams=t;
    function head(on,w){return '<div class="k-top"><b>Frage '+n+' von '+G.opt.r+'</b></div>'+G.board(on)+'<p class="k-who" style="--c:'+t[on].c+'">'+w+'</p>';}
    function qh(){return '<div class="k-meta">'+esc(x.lf+" · "+x.topic)+'</div><h3 class="k-q">'+(window.GWCQ||String)(esc(x.q))+'</h3>';}
    function ask(){
      if(n>=G.opt.r){G.end({});return;}n++;x=G.q();V=[0,0,0,0];
      G.html(head(0,'<em>'+esc(t[0].n)+'</em> antwortet geheim')+'<div class="k-card">'+qh()+'<div class="k-ans">'+x.o.map(function(o,i){return '<button type="button" class="k-a" data-a="me" data-v="'+i+'"><b>'+L[i]+'</b><span>'+esc(o)+'</span></button>';}).join("")+'</div></div>');G.top();
    }
    function vote(){
      if(G.opt.m==="s"){for(var i=0;i<20;i++)V[Math.random()<.42?x.a:K.rnd(0,3)]++;show();return;}
      G.html(head(1,'Antwort ist eingeloggt. Jetzt stimmt die <em>Gruppe</em> ab')+'<div class="k-card">'+qh()+'<div class="kt-vote">'+x.o.map(function(o,i){return '<div><span>'+L[i]+': '+esc(o)+'</span><b id="kv'+i+'">'+V[i]+'</b>'+K.btn("−","v",i+"|-1")+" "+K.btn("+","v",i+"|1")+'</div>';}).join("")+'</div><div class="k-row">'+K.btn("Auflösen","show","","pri big")+'</div></div>');
    }
    function show(){
      var m=Math.max.apply(0,V),w=V.map(function(v,i){return v===m&&m>0?i:-1;}).filter(function(i){return i>-1;}),g=w.length===1?w[0]:-1,a=mine===x.a,b=g===x.a;
      if(a){t[0].p+=b?50:100;t[0].ok++;G.right++;}else G.miss(x);if(b){t[1].p+=a?50:100;t[1].ok++;}G.sfx(a?"ok":"no");var sum=V.reduce(function(p,q){return p+q;},0)||1;
      G.html(head(a?0:1,"Auflösung")+'<div class="k-card">'+qh()+'<div class="k-ans">'+x.o.map(function(o,i){return '<div class="k-a '+(i===x.a?"ok":i===mine||i===g?"no":"")+'"><b>'+L[i]+'</b><span>'+esc(o)+'<br><small class="k-small">'+(i===mine?"👤 "+esc(t[0].n)+" · ":"")+V[i]+" Stimmen ("+Math.round(V[i]/sum*100)+' %)</small></span></div>';}).join("")+'</div><div class="k-msg"><b class="'+(a?"ok":"no")+'">'+(a&&b?"Beide richtig: je 50 Punkte.":a?esc(t[0].n)+" schlägt die Gruppe: 100 Punkte!":b?"Die Gruppe gewinnt: 100 Punkte!":"Niemand hat recht.")+'</b><small>'+esc(x.e)+'</small>'+G.C.duck(x)+'</div><div class="k-row">'+K.btn(n>=G.opt.r?"Zum Ergebnis":"Nächste Frage","nx","","pri big")+'</div></div>');
    }
    G.acts={me:function(i){mine=+i;G.sfx("lock");vote();},v:function(v){var p=v.split("|");V[p[0]]=Math.max(0,V[p[0]]+ +p[1]);G.$("#kv"+p[0]).textContent=V[p[0]];},show:show,nx:ask};
    ask();
  }});

/* 18 Relay Race */
K.def({id:"relay",title:"Staffellauf",logo:["Staffel","lauf"],color:"#5FD4E4",bot:true,namesSep:";",namesLabel:"Teams und Mitglieder (Team: Name, Name; Team: Name, Name)",namesPh:"Rot: Ana, Ben; Blau: Cem, Dana",
  tag:"Staffellauf mit USB-Stick: Alle im Team sind der Reihe nach dran.",
  rules:["Im Team wird in <b>fester Reihenfolge</b> geantwortet. Der USB-Stick ist der Staffelstab.","Eine richtige Antwort bringt den Stick <b>ein Feld</b> weiter.","Danach ist die nächste Person im Team dran, egal ob die Antwort richtig war.","Wer zuerst acht Felder schafft, gewinnt. Alle Teams haben gleich viele Fragen."],
  o:[K.players(1,4,true,2),K.secs(0)],
  start:function(G){
    var T=G.teams,i=0;T.forEach(function(t,k){var p=(G.names[k]||"").split(":"),m=(p[1]||"").split(",").map(function(x){return x.trim().slice(0,20);}).filter(Boolean);if(!t.bot&&G.names[k])t.n=p[0].trim().slice(0,24)||t.n;t.m=m;t.r=0;});
    function lanes(){return '<div class="k-scene">'+T.map(function(t){return '<div class="kt-lane" style="--c:'+t.c+'"><em>'+esc(t.n)+'</em><div class="t"><span style="left:'+(4+t.p*11.5)+'%">'+(t.bot?"🤖":"🏃")+'💾</span></div><b>'+(t.p>=8?"🏁":t.p+"/8")+'</b></div>';}).join("")+'</div>';}
    function ask(){
      if(i%T.length===0&&(T.some(function(t){return t.p>=8;})||i>=T.length*20)){var steps=T.map(function(t){return t.p;});T.forEach(function(t){t.p=steps[t.i]*100;});G.end({val:function(t){return steps[t.i]+" Felder";},html:""});return;}
      var t=T[i%T.length],m=t.m.length?t.m[t.r%t.m.length]:"",nx=t.m.length>1?t.m[(t.r+1)%t.m.length]:"";t.r++;i++;
      G.html(lanes()+'<p class="k-who" style="--c:'+t.c+'"><em>'+esc(m||t.n)+'</em> '+(m?"("+esc(t.n)+") hat den USB-Stick":t.n==="Du"?"hast den USB-Stick":"hat den USB-Stick")+(nx?'<span class="k-small"> · danach: '+esc(nx)+'</span>':'')+'</p><div id="kQ"></div>');
      G.ask("#kQ",G.q(),{sec:G.opt.sec,bot:t.bot,next:ask,label:"Stick weitergeben",onAns:function(r){if(r.ok){t.p=Math.min(8,t.p+1);if(t.bot)G.right--;}G.$(".k-scene").outerHTML=lanes();},msg:function(r){return r.ok?"Ein Feld weiter.":"Der Stick bleibt, wo er ist.";}});G.top();
    }
    ask();
  }});

/* 19 Weakest Node */
K.def({id:"chain",title:"Schwächster Knoten",logo:["Schwächster","Knoten"],color:"#8FB3FF",need:20,namesPh:"Ana, Ben, Cem, Dana",
  tag:"Alle spielen zusammen: Eine lange Kette füllt die Bank, ein Fehler leert sie.",
  rules:["Die Gruppe spielt <b>gemeinsam</b> und reihum. Jede richtige Antwort verlängert die Kette.","Vor der nächsten Frage kann die Person <b>Bank!</b> sagen: Die Punkte sind sicher, und die Kette beginnt neu.","Ein Fehler zerstört die Kette und alles, was nicht in der Bank ist.","Drei Runden mit je 90 Sekunden. Am Schluss seht ihr, wer der stärkste Knoten war."],
  o:[K.sel("t","Dauer pro Runde",[[60,"60 Sekunden"],[90,"90 Sekunden"],[120,"2 Minuten"]],90)],namesLabel:"Mitspieler",unit:function(n){return n+" richtig";},
  start:function(G){
    var V=[0,50,100,200,300,450,600,800,1000],ch=0,bank=0,sum=0,rd=0,end,k=0,on=false,nm=G.names.length?G.names:["Du"],S=nm.map(function(){return [0,0];}),iv;
    function chain(){return V.slice(1).map(function(v,i){return '<i class="'+(i<ch?"o":"")+'">'+num(v)+'</i>';}).join("");}
    function round(){
      if(rd>=3){var b=S.map(function(s,i){return [nm[i],s[0],s[1]];}).sort(function(a,b){return b[1]/(b[2]||1)-a[1]/(a[2]||1)||b[1]-a[1];});
        G.end({pts:sum,win:sum>=2500,text:nm.length>1?"Stärkster Knoten: <b>"+esc(b[0][0])+"</b> mit "+b[0][1]+" von "+b[0][2]+" richtig.":G.right+" richtige Antworten.",html:nm.length>1?'<ol class="k-rank">'+b.map(function(r){return '<li style="--c:#8FB3FF"><span>'+esc(r[0])+'</span><b>'+r[1]+" / "+r[2]+'</b></li>';}).join("")+'</ol>':''});return;}
      rd++;ch=0;bank=0;on=true;end=Date.now()+G.opt.t*1000;
      G.html('<div class="k-top"><b>Runde '+rd+' von 3</b><span>Gesamt: '+num(sum)+'</span><span class="k-clock">'+G.opt.t+'</span></div><div class="k-scene kt-chain" id="kC"></div><div class="k-top"><span id="kW"></span><span class="r">In der Bank: <span class="k-pts" id="kB">0</span></span></div><div id="kQ"></div><div class="k-row">'+K.btn("🏦 Bank!","bank","","big")+'</div>');
      iv=G.every(200,function(){var s=Math.max(0,Math.ceil((end-Date.now())/1000)),c=G.$(".k-clock");if(c){c.textContent=s;c.classList.toggle("low",s<=10);}if(!s)stop();});ask();
    }
    function stop(){on=false;G.off(iv);if(G.A)G.A.done=true;sum+=bank;G.sfx("win");G.html('<div class="k-end k-pop"><h3>Runde '+rd+' ist vorbei</h3><div class="p">'+num(bank)+'</div><p>'+(ch?"Nicht gesichert und deshalb weg: "+num(V[ch])+" Punkte. ":"")+'Gesamt: '+num(sum)+' Punkte.</p><div class="k-row c">'+K.btn(rd<3?"Nächste Runde":"Zum Ergebnis","nx","","pri big")+'</div></div>');}
    function paint(){G.$("#kC").innerHTML=chain();G.$("#kB").textContent=num(bank);var b=G.$('[data-a="bank"]');b.disabled=!ch;b.textContent=ch?"🏦 Bank! "+num(V[ch])+" sichern":"🏦 Bank!";}
    function ask(){if(!on)return;var i=k%nm.length;G.$("#kW").innerHTML='<b>'+esc(nm[i])+'</b> '+(nm[i]==="Du"?"bist dran":"ist dran");paint();
      G.ask("#kQ",G.q(),{fast:true,next:function(){k++;ask();},onAns:function(r){S[i][1]++;if(r.ok){S[i][0]++;ch=Math.min(8,ch+1);if(ch===8){bank+=V[8];ch=0;}}else ch=0;paint();}});}
    G.acts.bank=function(){if(!ch||!on)return;bank+=V[ch];ch=0;G.sfx("joker");paint();};G.acts.nx=round;
    G.html('<div class="k-end"><h3>Bereit?</h3><p>'+(nm.length>1?"Reihenfolge: "+nm.map(esc).join(", "):"Du spielst allein. Mit Namen könnt ihr reihum spielen.")+'</p><div class="k-row c">'+K.btn("Runde 1 starten","nx","","pri big")+'</div></div>');
  }});

/* 20 Penalty Shootout */
K.def({id:"penalty",title:"Elfmeterschießen",logo:["Elfmeter","schießen"],color:"#9BE15D",bot:true,teamCol:["#F5B84B","#4FA3FF"],teamNames:["Team Gold","Team Blau"],need:24,
  tag:"Fünf Schüsse pro Team. Das andere Team sucht das Thema aus.",
  rules:["Jedes Team hat <b>fünf Schüsse</b>. Eine richtige Antwort ist ein Tor.","Das <b>gegnerische Team</b> wählt das Thema der Frage aus drei Vorschlägen.","Steht es danach unentschieden, geht es in die Verlängerung, bis ein Team vorne liegt."],
  o:[K.players(1,2,true),K.secs(20)],
  start:function(G){
    var T=G.teams,i=0,h=[[],[]],by={},tp;G.items.forEach(function(x){(by[x.topic]=by[x.topic]||[]).push(x);});tp=Object.keys(by);
    if(tp.length<3){by={};var s=G.items.slice().sort(function(a,b){return a.q.length-b.q.length;}),c=Math.ceil(s.length/3);by={"Kurze Fragen":s.slice(0,c),"Mittlere Fragen":s.slice(c,2*c),"Lange Fragen":s.slice(2*c)};tp=Object.keys(by);}
    function goal(st){var a=K.one([-1,1]),kx=st==="goal"?-a*110:st==="save"?a*120:0,bx=st?a*(st==="goal"?165:130):0,by=st?-108:0;
      setTimeout(function(){var b=G.$(".kt-ball"),k=G.$(".kt-keep");if(b){b.style.transform="translate("+bx+"px,"+by+"px) scale("+(st?.7:1)+")";k.style.transform="translate("+kx+"px,0) rotate("+(kx/9)+"deg)";}},60);
      return '<div class="k-scene"><svg viewBox="0 0 900 210" style="max-height:200px"><rect width="900" height="210" fill="#0B3B22"/><path d="M0 150H900V210H0Z" fill="#0F5230"/><path d="M225 150V24H675V150" fill="none" stroke="#fff" stroke-width="8"/><path d="'+Array.from({length:14},function(_,k){return "M"+(255+k*30)+" 28V150";}).join("")+'M229 60H671M229 95H671M229 130H671" stroke="#fff" opacity=".18"/><g class="kt-keep" style="transform-origin:450px 130px"><circle cx="450" cy="78" r="15" fill="#FFD9B0"/><path d="M428 96H472L466 150H434Z" fill="#FF5E5E"/><path d="M430 100L400 76M470 100L500 76" stroke="#FF5E5E" stroke-width="11" stroke-linecap="round"/></g><g class="kt-ball" style="transform-origin:450px 186px"><circle cx="450" cy="186" r="16" fill="#fff"/><path d="M450 177l8 6l-3 10h-10l-3-10z" fill="#04141C"/></g></svg></div>';}
    function marks(){return G.board(i%2,function(t){var g=h[t.i];return Array.from({length:Math.max(5,g.length)},function(_,k){return g[k]==null?"○":g[k]?"⚽":"✕";}).join(" ").replace(/^.*$/,"<small>$&</small>")+" "+g.filter(Boolean).length;});}
    function n(k){return h[k].filter(Boolean).length;}
    function choose(){
      if(i>=30||(i%2===0&&i>=10&&n(0)!==n(1))){T[0].p=n(0)*200;T[1].p=n(1)*200;G.end({val:function(t){return n(t.i)+" Tore";}});return;}
      var t=T[i%2],o=T[1-i%2],c=K.shuffle(tp).slice(0,3);
      G.html('<div class="k-top"><b>'+(i>=10?"Verlängerung":"Schuss "+(Math.floor(i/2)+1)+" von 5")+'</b></div>'+marks()+goal()+'<p class="k-who" style="--c:'+o.c+'"><em>'+esc(o.n)+'</em> '+(o.n==="Du"?"wählst":"wählt")+' das Thema für '+esc(t.n==="Du"?"dich":t.n)+'</p><div id="kQ"><div class="k-row">'+c.map(function(x){return K.btn(esc(x),"tp",x,"big",o.bot);}).join("")+'</div></div>');G.top();
      if(o.bot)G.after(1500,function(){shoot(K.one(c));});
    }
    function shoot(c){var t=T[i%2],x=K.mix(K.one(by[c]));by[c]=by[c].filter(function(y){return y.q!==x.q;});if(!by[c].length){delete by[c];tp=Object.keys(by);}
      G.ask("#kQ",x,{sec:G.opt.sec,bot:t.bot,next:function(){i++;choose();},onAns:function(r){h[t.i].push(r.ok);if(r.ok&&t.bot)G.right--;G.$(".k-teams").outerHTML=marks();G.$(".k-scene").outerHTML=goal(r.ok?"goal":"save");},msg:function(r){return r.ok?"Tor!":"Gehalten.";}});
      var w=G.$(".k-who");w.style.setProperty("--c",t.c);w.innerHTML='<em>'+esc(t.n)+'</em> '+"schießt";}
    G.acts.tp=shoot;choose();
  }});
})();
