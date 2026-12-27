/* Quizshows, Shows 40 bis 44: Bluff und Wahrheit. Inhalte: qs-data.js, Begriffe: lexplus-*.json */
(function(){
"use strict";
var K=window.GWKit,D=window.GWData,esc=K.esc,num=K.num;
K.css('.kf-n{padding:22px 16px;text-align:center;font:700 clamp(26px,4.4vw,46px)/1.15 Outfit,var(--display);color:#fff;overflow-wrap:anywhere}.kf-n small{display:block;margin-top:6px;font:500 16px var(--body);color:var(--muted)}'+
'.kf-m{margin:0 0 12px;border-radius:14px;overflow:hidden;background:#F6F9FB;color:#14212B;font:400 17px/1.5 var(--body)}.kf-m div{padding:10px 18px;background:#DDE7EE;font-size:15px;overflow-wrap:anywhere}.kf-m h3{margin:0;padding:14px 18px 0;font:700 20px/1.3 var(--display);color:#14212B}.kf-m p{margin:0;padding:8px 18px 18px}'+
'.kf-c{margin:0;padding:12px;list-style:none;counter-reset:l;font:500 clamp(14px,1.9vw,18px)/1.4 var(--mono,monospace)}.kf-c li{counter-increment:l}.kf-c button{display:flex;gap:14px;width:100%;min-height:42px;align-items:center;padding:6px 12px;border:2px solid transparent;border-radius:9px;background:none;color:#DCE8F0;font:inherit;text-align:left;white-space:pre-wrap;cursor:pointer;overflow-wrap:anywhere}.kf-c button:before{content:counter(l);color:#4C6A80;min-width:1.4em}.kf-c button:hover:not(:disabled){background:#13202B;border-color:var(--k)}.kf-c .ok{border-color:var(--ok);background:rgba(61,220,151,.14)}.kf-c .no{border-color:#E5604F;background:rgba(229,96,79,.14)}'+
'.kf-s .k-ans .k-a{justify-content:center;min-height:76px;font:700 22px Outfit,var(--display)}.kf-s .k-ans .k-a b{display:none}');

/* 40 Bluff the Admin */
function bluffs(items){return items.map(function(w){var f=function(x){return K.mask(K.sent(x.en)[0],x.t).replace(/_____/g,"…");},s=f(w),o;if(s.indexOf("…")<0||/stands for|short for/.test(s))return null;
  o=K.shuffle(items.filter(function(x){return x!==w&&x.c===w.c&&f(x).indexOf("…")>-1;})).slice(0,2);if(o.length<2)o=K.shuffle(items.filter(function(x){return x!==w&&f(x).indexOf("…")>-1;})).slice(0,2);
  return o.length<2?null:K.mk('What does "'+w.t+'" mean?',s,o.map(f),w.t+" = "+w.d+". The other definitions belong to: "+o.map(function(x){return x.t;}).join(" and ")+".",{lf:w.lf,topic:w.c,tag:w.lf+" · "+w.c,task:"Welche Erklärung ist echt?",cls:"one",w:w});}).filter(Boolean);}
K.def({id:"bluff",title:"Admin-Bluff",logo:["Admin-","Bluff"],color:"#5CF29A",src:"words",need:12,mc:bluffs,bot:true,
  tag:"Drei Erklärungen, nur eine ist echt. Lässt du dich bluffen?",
  rules:["Der Admin nennt einen Fachbegriff und liest <b>drei Erklärungen</b> vor.","Nur eine gehört zu dem Begriff. Die anderen beiden gehören zu anderen Wörtern.","Wähle die echte Erklärung.","Im Kurs: Drei Personen lesen je eine Erklärung überzeugend vor, die Gruppe stimmt ab."],
  o:[K.players(1,4,true),K.sel("r","Begriffe pro Team",[[5,"5"],[8,"8"],[10,"10"]],8),K.secs(0,[0,20,30,45])],
  start:function(G){K.round(G,{items:bluffs(G.items),n:G.opt.r,sec:G.opt.sec,noDuck:true,skin:function(x){return '<div class="k-scene kf-n">'+esc(x.w.t)+'<small>🕵️ Welche Erklärung ist kein Bluff?</small></div>';},qh:function(){return "Which definition is true?";},msg:function(r){return K.duckTerm(r.x.w.t);}});}});

/* 41 Two Truths and a Bug */
K.def({id:"twotruths",title:"Zwei wahr, eins falsch",logo:["Zwei wahr,","eins falsch"],color:"#FF8A5B",src:"own",mc:K.MC.two,bot:true,
  tag:"Zwei Aussagen stimmen, eine enthält einen Fehler. Finde den Bug.",
  rules:["Lies drei Aussagen zu einem IT-Thema.","Zwei sind wahr. Klicke auf die <b>falsche</b>.","Danach siehst du, warum sie nicht stimmt.","Im Kurs: Schreibt selbst zwei Wahrheiten und einen Bug über euren Beruf."],
  o:[K.players(1,4,true),K.sel("r","Aufgaben pro Team",[[5,"5"],[7,"7"],[10,"10"]],7),K.secs(0,[0,15,20,30])],
  start:function(G){K.round(G,{items:K.MC.two(),n:G.opt.r,sec:G.opt.sec,noDuck:true,skin:function(){return '<div class="k-scene kf-n" style="padding:12px">✅ ✅ 🐛</div>';},qh:function(){return "Which statement is false?";},msg:function(r){return r.ok?"Bug gefunden!":"";}});}});

/* 42 Phish or Real? */
K.def({id:"phish",title:"Echt oder Phishing?",logo:["Echt","oder Phishing?"],color:"#4FA3FF",src:"own",mc:K.MC.phish,
  tag:"Ist diese E-Mail echt oder Phishing? Und woran erkennst du das?",
  rules:["Lies Absender, Betreff und Text genau.","Schritt 1: <b>Phishing</b> oder <b>Real</b>? Das bringt 100 Punkte.","Schritt 2: Welcher <b>Hinweis</b> verrät es? Das bringt noch einmal 100 Punkte.","Alle Firmen und Adressen sind erfunden."],
  o:[K.players(1,4,false),K.sel("r","E-Mails pro Team",[[4,"4"],[6,"6"],[8,"8"]],6)],unit:function(n){return n+" E-Mails richtig erkannt";},
  start:function(G){
    var T=G.teams,Q=K.shuffle(D.phish),tot=Math.min(G.opt.r,Math.floor(Q.length/T.length))*T.length,i=-1,ok1=0;
    function next(){
      i++;if(i>=tot){G.end({lvl:ok1,win:T.length<2&&T[0].p>=tot*160});return;}var r=Q[i],t=T[i%T.length],ph=r[3]==="1",mail='<div class="kf-m"><div><b>From:</b> '+esc(r[0])+'</div><h3>'+esc(r[1])+'</h3><p>'+esc(r[2])+'</p></div>';
      G.html('<div class="k-top"><b>E-Mail '+(Math.floor(i/T.length)+1)+' von '+tot/T.length+'</b>'+(T.length<2?'<span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-duo">'+mail+'<div id="kQ" class="kf-s"></div></div>');
      function pts(){var b=G.$(".k-team.on b")||G.$(".k-pts");b.textContent=num(t.p);}
      G.ask("#kQ",{q:r[1]+" (from "+r[0]+")",o:["🎣 Phishing","✅ Real"],a:ph?0:1,e:r[4],noDuck:true},{qh:"Phishing or real?",onAns:function(a){if(a.ok){t.p+=100;ok1++;t.ok++;}pts();},msg:function(a){return a.ok?"+100 Punkte. Weißt du auch, warum?":"Finde jetzt heraus, warum.";},fast:false,row:function(a){a.x.e2=1;return K.btn("Weiter: Welcher Hinweis?","why","","pri big");}});
      G.acts.why=function(){G.$("#kQ").className="";G.ask("#kQ",K.mk((ph?"Why is it phishing? ":"Why is it probably real? ")+r[1],r[4],r[5].split(";").map(function(z){return z.trim();}),"",{noDuck:true,cls:"one"}),{qh:ph?"Why is it phishing?":"Why does it look real?",next:next,label:i===tot-1?"Zum Ergebnis":"Nächste E-Mail",onAns:function(a){if(a.ok)t.p+=100;pts();},msg:function(a){return a.ok?"+100 Punkte.":"";}});G.right=ok1;};
      /* die Begründung erst in Schritt 2 zeigen */
      G.A.x.e="";G.top();
    }
    next();
  }});

/* 43 Fact or Fake */
K.def({id:"fact",title:"Fakt oder Mythos",logo:["Fakt","oder Mythos"],color:"#F25F8A",src:"own",mc:K.MC.fact,bot:true,
  tag:"Technik-Mythen auf dem Prüfstand: Stimmt das wirklich?",
  rules:["Lies die Aussage. Ist sie ein <b>Fact</b> oder ein <b>Fake</b>?","Nach der Antwort kommt eine kurze Erklärung.","Serien bringen Extrapunkte.","Im Kurs: Begründet eure Meinung zuerst auf Englisch, dann wird aufgelöst."],
  o:[K.players(1,4,true),K.sel("r","Aussagen pro Team",[[8,"8"],[10,"10"],[15,"15"]],10),K.secs(0,[0,10,15,20])],
  start:function(G){K.round(G,{items:K.MC.fact(),n:G.opt.r,sec:G.opt.sec,skin:function(x){return '<div class="k-scene kf-n" style="font-size:clamp(21px,3vw,34px)">'+esc(x.q)+'</div>';},qh:function(){return "Fact or fake?";},ready:function(){G.$("#kQ").className="kf-s";}});}});

/* 44 Code Impostor */
K.def({id:"code",title:"Falsche Zeile",logo:["Falsche","Zeile"],color:"#8FB3FF",src:"own",mc:K.MC.code,
  tag:"Eine Zeile gehört nicht in diesen Code. Entlarve sie.",
  rules:["Du siehst ein kurzes Stück Code oder eine Konfiguration und die Aufgabe dazu.","Klicke auf die <b>falsche Zeile</b>.","Beim ersten Versuch gibt es 150 Punkte, beim zweiten 50.","Dabei sind Python, SQL, HTML, CSS, JavaScript, Bash, Java und Netzwerkeinstellungen."],
  o:[K.players(1,4,false),K.sel("l","Bereich",[["*","Alles gemischt"],["p","Programmieren: Python, JavaScript, Java"],["d","SQL"],["w","Web: HTML, CSS, JSON"],["s","System: Bash, PowerShell, Netzwerk"]],"*"),K.sel("r","Aufgaben pro Team",[[4,"4"],[6,"6"],[8,"8"]],6)],
  start:function(G){
    var F={p:["Python","JavaScript","Java"],d:["SQL"],w:["HTML","CSS","JSON"],s:["Bash","PowerShell","Network settings"]},T=G.teams,Q=K.shuffle(D.code.filter(function(c){return G.opt.l==="*"||F[G.opt.l].indexOf(c.l)>-1;})),i=-1,x,tr,tot;
    tot=Math.max(1,Math.min(G.opt.r,Math.floor(Q.length/T.length)))*T.length;
    function next(){
      i++;if(i>=tot){G.end({win:T.length<2&&G.right>=tot*.7});return;}x=Q[i%Q.length];tr=0;var t=T[i%T.length];
      G.html('<div class="k-top"><b>Aufgabe '+(Math.floor(i/T.length)+1)+' von '+tot/T.length+'</b><span>'+esc(x.l)+'</span>'+(T.length<2?'<span class="k-pts r">'+num(t.p)+'</span>':'')+'</div>'+G.board(i%T.length)+G.who(t)+'<div class="k-card" style="margin:0 0 12px"><h3 class="k-q" style="margin:0">'+esc(x.q)+'. Which line is wrong?</h3></div><div class="k-scene"><ol class="kf-c">'+x.c.map(function(l,k){return '<li><button type="button" data-a="ln" data-v="'+k+'"><span>'+esc(l)+'</span></button></li>';}).join("")+'</ol></div><div class="k-msg" role="status"></div><div class="k-row"></div>');G.top();
    }
    G.acts={nx:next,ln:function(k,b){
      k=+k;tr++;var ok=k===x.a,t=T[i%T.length];if(!ok){b.classList.add("no");b.disabled=true;G.sfx("no");if(tr<2){G.$(".k-msg").innerHTML='<b class="no">Diese Zeile ist in Ordnung.</b> Du hast noch einen Versuch.';return;}}
      var p=ok?(tr<2?150:50):0;t.p+=p;if(ok){G.sfx("ok");if(tr<2)G.right++;}else G.miss({q:x.l+": "+x.q,o:[x.c[x.a].trim()],a:0,e:x.e,noDuck:true});
      G.C.stage.querySelectorAll(".kf-c button").forEach(function(q,j){q.disabled=true;if(j===x.a)q.classList.add("ok");});var bd=G.$(".k-team.on b")||G.$(".k-pts");bd.textContent=num(t.p);
      G.$(".k-msg").innerHTML='<b class="'+(ok?"ok":"no")+'">'+(ok?"Entlarvt! +"+p+" Punkte.":"Es war Zeile "+(x.a+1)+".")+'</b><small>'+esc(x.e)+'</small>'+K.duckP('Erkläre kurz und einfach auf Englisch und danach auf Deutsch (A2–B1), was in diesem '+x.l+'-Beispiel falsch ist und wie es richtig heißt: '+x.c.join(" / "));
      G.$(".k-row").innerHTML=K.btn(i===tot-1?"Zum Ergebnis":"Weiter","nx","","pri big");G.see(G.$(".k-row"));}};
    next();
  }});
})();
