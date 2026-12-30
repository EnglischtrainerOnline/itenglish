/* Quizshows: Baukasten für die Spielshows 2 bis 50 (window.GWKit). Klassen beginnen mit "k-".
   K.def({id,title,logo,tag,color,src,need,rules,o:[Einstellungen],unit,mc,start(G)}) meldet eine Show bei quizshows.js an.
   G (laufendes Spiel): G.opt (Einstellungen), G.items (Fragen oder Begriffe), G.html(h), G.acts.<name>=function(wert,knopf) für Knöpfe mit data-a="<name>" data-v="…",
     G.after(ms,f), G.every(ms,f) (enden automatisch mit der Show), G.q() nächste Frage, G.ask(host,x,o) Frage mit Antworten, G.board(aktiv) Punktestand, G.end({...}) Ergebnis.
   K.round(G,{...}) spielt eine einfache Fragerunde (solo oder Teams) mit eigener Darstellung. */
(function(){
"use strict";
if(window.GWKit)return;
var S=window.GWShow,esc=S.esc,num=S.num,G=null,K=window.GWKit={esc:esc,num:num},L="ABCDEFGH";
var COL=["#00B2CA","#F5B84B","#B48CFF","#3DDC97"],BOT="Server-Bot";
K.COL=COL;
K.$=function(s,r){return (r||document).querySelector(s);};
K.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;};
K.rnd=function(a,b){return a+Math.floor(Math.random()*(b-a+1));};
K.one=function(a){return a[Math.floor(Math.random()*a.length)];};
K.btn=function(t,a,v,c,off){return '<button type="button" class="qs-btn '+(c||"")+'" data-a="'+a+'" data-v="'+esc(v==null?"":v)+'"'+(off?" disabled":"")+'>'+t+'</button>';};
/* Aufgabe aus richtiger und falschen Antworten */
K.mk=function(q,right,wrong,e,more){var x={q:q,o:[right].concat(wrong),a:0,e:e||""};for(var k in more||{})x[k]=more[k];return K.mix(x);};
K.mix=function(x){var ix=K.shuffle(x.o.map(function(_,i){return i;})),y={};for(var k in x)y[k]=x[k];y.o=ix.map(function(i){return x.o[i];});y.a=ix.indexOf(x.a);return y;};
/* Getippte Antworten vergleichen: Groß/klein, Leerzeichen und Bindestriche egal, ein Tippfehler ab 6 Buchstaben erlaubt */
K.norm=function(s){return String(s||"").toLowerCase().replace(/[^a-z0-9+#]/g,"");};
K.lev=function(a,b){var d=[],i,j;for(i=0;i<=a.length;i++)d[i]=[i];for(j=0;j<=b.length;j++)d[0][j]=j;for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];};
K.same=function(a,b){a=K.norm(a);b=K.norm(b);return !!a&&(a===b||a+"s"===b||b+"s"===a||(b.length>5&&K.lev(a,b)<2));};
/* Begriff in seiner Erklärung verdecken */
function rx(s){return s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
K.mask=function(txt,term){
  var out=txt.replace(new RegExp("\\b"+rx(term)+"(s|es)?\\b","gi"),"_____");
  term.split(/[ -]/).forEach(function(w){if(w.length>3)out=out.replace(new RegExp("\\b"+rx(w)+"(s|es)?\\b","gi"),"_____");});
  return out.replace(/(_____[ -]?)+/g,function(m){return "_____"+(/[ -]$/.test(m)?" ":"");}).replace(/\b([Aa])n _____/g,"$1(n) _____");
};
K.sent=function(t){return t.split(/(?<=[.!?])\s+(?=[A-Z_"„])/);};
K.duckTerm=function(t){return K.duckP('Erkläre den IT-Fachbegriff "'+t+'" kurz und verständlich, zuerst auf Englisch und danach auf Deutsch (Sprachniveau A2–B1). Gib zwei Beispielsätze aus dem IT-Berufsalltag.');};
K.duckP=function(p){return '<a class="qs-more" href="https://duck.ai/?q='+encodeURIComponent(p)+'" target="_blank" rel="noopener noreferrer" title="Öffnet Duck.ai mit einem fertigen Prompt in einem neuen Tab">Mehr Infos bei Duck.ai ↗</a>';};

var CSS='.k-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;margin:0 0 10px;color:var(--muted);font:500 15px var(--body)}.k-top b{color:var(--text);font:700 20px Outfit,var(--display)}.k-top .r{margin-left:auto}'+
'.k-pts{font:700 24px Outfit,var(--display);color:var(--k);font-variant-numeric:tabular-nums}'+
'.k-scene{position:relative;margin:0 0 12px;border-radius:16px;border:1px solid var(--line);background:#070B10;overflow:hidden}.k-scene svg{display:block;width:100%;height:auto;font-family:Outfit,var(--display)}'+
'.k-card{padding:14px 18px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(180deg,var(--surface2),var(--surface))}'+
'.k-meta{display:flex;gap:10px;margin:0 0 4px;font-size:13px;color:var(--muted)}.k-clock{margin-left:auto;font:700 20px/1 Outfit,var(--display);color:var(--text);font-variant-numeric:tabular-nums}.k-clock.low{color:#FF8A7A}'+
'.k-bar{height:6px;margin:0 0 10px;border-radius:3px;background:var(--bg);overflow:hidden}.k-bar i{display:block;height:100%;width:100%;background:var(--k)}'+
'.k-q{margin:0 0 12px;font:600 clamp(18px,2.1vw,25px)/1.3 var(--display);color:var(--text);text-wrap:balance}'+
'.k-ans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.k-ans.one{grid-template-columns:minmax(0,1fr)}'+
'.k-a{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;border-radius:14px;border:2px solid var(--line);background:var(--bg);color:var(--text);font:500 16px/1.3 var(--body);text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .1s}'+
'.k-a b{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:var(--surface2);color:var(--k);font:700 16px Outfit,var(--display)}.k-a span{overflow-wrap:anywhere}'+
'.k-a:hover:not(:disabled){border-color:var(--k)}.k-a:active:not(:disabled){transform:scale(.98)}.k-a:disabled{cursor:default}'+
'.k-a.ok{border-color:var(--ok);background:rgba(61,220,151,.16)}.k-a.ok b{background:var(--ok);color:#03251A}.k-a.no{border-color:#E5604F;background:rgba(229,96,79,.16)}.k-a.no b{background:#E5604F;color:#fff}.k-a.out{opacity:.3}'+
'.k-card.lock .k-a{opacity:.55}'+
'.k-msg{margin:10px 0 0;font-size:16px;color:var(--text)}.k-msg:empty{display:none}.k-msg b.ok{color:var(--ok)}.k-msg b.no{color:#FF8A7A}.k-msg small{display:block;margin-top:3px;font-size:15px;color:var(--muted)}'+
'.k-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:12px 0 0}.k-row:empty{display:none}.k-row.c{justify-content:center}'+
'#qsApp .qs-btn.pri{background:var(--k,var(--accent));border-color:var(--k,var(--accent));color:#04141C}'+
'.k-teams{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.k-team{flex:1 1 130px;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:12px;border:2px solid var(--line);background:var(--surface);color:var(--muted);font:500 15px var(--body)}.k-team i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--c)}.k-team span{overflow-wrap:anywhere}.k-team b{margin-left:auto;font:700 20px Outfit,var(--display);color:var(--text);font-variant-numeric:tabular-nums}.k-team.on{border-color:var(--c);color:var(--text);box-shadow:0 0 18px -6px var(--c)}'+
'.k-who{margin:0 0 8px;font:600 17px var(--display)}.k-who em{font-style:normal;color:var(--c,var(--k))}'+
'.k-in{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 0}.k-in input{flex:1 1 220px;min-width:0;min-height:52px;padding:8px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);font:500 20px var(--body)}.k-in input:focus{outline:0;border-color:var(--k)}'+
'.k-dots{display:flex;gap:5px;flex-wrap:wrap}.k-dots i{width:22px;height:8px;border-radius:4px;background:var(--surface2)}.k-dots i.ok{background:var(--ok)}.k-dots i.no{background:#E5604F}.k-dots i.cur{background:var(--text)}'+
'.k-big{margin:0;font:700 clamp(28px,5vw,56px)/1.1 Outfit,var(--display);color:#fff;text-align:center;overflow-wrap:anywhere}'+
'.k-end{text-align:center;padding:8px 0}.k-end h3{margin:0 0 4px;font:700 clamp(24px,4vw,38px)/1.1 Outfit,var(--display)}.k-end .p{margin:8px 0;font:700 clamp(34px,7vw,62px)/1 Outfit,var(--display);color:var(--k)}.k-end>p{margin:6px auto;max-width:58ch;color:var(--muted)}'+
'.k-rank{list-style:none;margin:14px auto;padding:0;max-width:460px}.k-rank li{display:flex;gap:12px;align-items:center;padding:10px 16px;margin:0 0 6px;border-radius:12px;background:var(--surface);border-left:6px solid var(--c);text-align:left;font:500 17px var(--body)}.k-rank b{margin-left:auto;font:700 20px Outfit,var(--display)}'+
'.k-rev{margin:14px auto 0;max-width:760px;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--surface)}.k-rev summary{padding:12px 16px;cursor:pointer;font:600 16px var(--display)}.k-rev ol{margin:0;padding:0 16px 12px 36px}.k-rev li{margin:0 0 10px;color:var(--muted);font-size:15px}.k-rev li b{display:block;color:var(--text)}.k-rev li em{font-style:normal;color:var(--ok)}'+
'.k-duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:14px;align-items:start}.k-duo .k-scene{margin:0}'+
'.k-pop{animation:kPop .35s ease-out}@keyframes kPop{0%{transform:scale(.85);opacity:0}70%{transform:scale(1.03)}100%{transform:none;opacity:1}}'+
'.k-shake{animation:kSh .4s}@keyframes kSh{25%{transform:translateX(-7px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}'+
'.k-team b small{font-size:15px;letter-spacing:.06em}.k-small{font-size:14px;color:var(--muted)}'+
'@media (max-width:860px){.k-duo{grid-template-columns:minmax(0,1fr)}}@media (max-width:600px){.k-ans{grid-template-columns:minmax(0,1fr);gap:8px}.k-a{min-height:50px}.k-card{padding:12px}.k-team{flex-basis:44%;padding:7px 10px}.k-team:has(small){flex-basis:100%}}';
K.css=function(s){var e=document.createElement("style");e.textContent=s;document.head.appendChild(e);};
K.css(CSS);

/* ---------- Einstellungen ---------- */
/* {k:Schlüssel, l:Beschriftung, v:[[Wert,Text]], d:Standard}; players(min,max,bot): Zahl der Teams; Namen: eine Zeile pro Team */
K.players=function(min,max,bot,def,word){var v=[],i;word=word||"Teams";if(min<2)v.push([1,bot?"1 Person gegen den "+BOT:"1 Person oder Gruppe"]);for(i=2;i<=max;i++)v.push([i,i+" "+word]);return {k:"n",l:"Wer spielt?",v:v,d:def||(min<2?1:2),names:1};};
K.sel=function(k,l,v,d){return {k:k,l:l,v:v,d:d};};
K.secs=function(d,list){return K.sel("sec","Zeit pro Frage",(list||[0,15,30,45]).map(function(s){return [s,s?s+" Sekunden":"Ohne Zeitlimit"];}),d||0);};
function saved(){try{var s=JSON.parse(localStorage.getItem("qsSet1")||"{}");return s&&typeof s==="object"?s:{};}catch(e){return {};}}
function nKey(d){return d.namesSep?"kNamesR":d.id==="chain"?"kNamesP":(d.o||[]).some(function(x){return x.names;})?"kNamesT":"kNames";}
function optHtml(d,s){
  var o=s["o_"+d.id]||{},nm=false,h=(d.o||[]).map(function(x){
    if(x.names)nm=true;
    var cur=x.v.some(function(v){return v[0]===o[x.k];})?o[x.k]:x.d;
    return '<label class="qs-f">'+x.l+'<select data-k="'+x.k+'">'+x.v.map(function(v){return '<option value="'+v[0]+'"'+(v[0]===cur?" selected":"")+'>'+v[1]+'</option>';}).join("")+'</select></label>';
  }).join("");
  return h+'<label class="qs-f">'+(nm?(d.namesLabel||"Namen (freiwillig, mit Komma getrennt)"):"Name für die Bestenliste (freiwillig)")+'<input type="text" data-k="names" maxlength="160" autocomplete="off" placeholder="'+(nm?(d.namesPh||"Team Rot, Team Blau"):"")+'" value="'+esc(typeof s[nKey(d)]==="string"?s[nKey(d)]:"")+'"></label>';
}
function optRead(d,root){
  var o={};(d.o||[]).forEach(function(x){var e=root.querySelector('[data-k="'+x.k+'"]'),v=x.d;if(e)x.v.forEach(function(p){if(String(p[0])===e.value)v=p[0];});o[x.k]=v;});
  var n=root.querySelector('[data-k="names"]');n=n?n.value.trim():"";
  try{var s=saved();s["o_"+d.id]=o;s[nKey(d)]=n;localStorage.setItem("qsSet1",JSON.stringify(s));}catch(e){}
  var r={names:n};for(var k in o)r[k]=o[k];return r;
}

/* ---------- Laufendes Spiel ---------- */
function Game(d,ctx,items,opt){
  var g=this;g.d=d;g.C=ctx;g.items=items;g.opt=opt;g.tm=[];g.iv=[];g.acts={};g.missed=[];g.right=0;g.asked=0;g.deck=[];g.key=null;g.A=null;
  var ns=opt.names?opt.names.split(d.namesSep||",").map(function(x){return x.trim().slice(0,60);}).filter(Boolean):[];
  g.names=ns;g.name=ns[0]||"";
  g.teams=[];var n=opt.n||1,i;
  for(i=0;i<n;i++)g.teams.push({n:(ns[i]||(n===1?"Du":(d.teamNames&&d.teamNames[i])||"Team "+(i+1))).slice(0,24),p:0,c:(d.teamCol||COL)[i],i:i,ok:0,all:0});
  if(n===1&&d.bot)g.teams.push({n:BOT,p:0,c:(d.teamCol||COL)[1],i:1,bot:true,ok:0,all:0});
}
var P=Game.prototype;
P.live=function(){return G===this&&this.C.alive();};
P.after=function(ms,f){var g=this,t=setTimeout(function(){if(g.live())f();},ms);g.tm.push(t);return t;};
P.every=function(ms,f){var g=this,t=setInterval(function(){if(g.live())f();},ms);g.iv.push(t);return t;};
P.off=function(t){clearTimeout(t);clearInterval(t);};
P.kill=function(){this.tm.forEach(clearTimeout);this.iv.forEach(clearInterval);if(this.onKill)try{this.onKill();}catch(e){}};
P.html=function(h){this.C.stage.innerHTML=h;};
P.$=function(s){return this.C.stage.querySelector(s);};
P.sfx=function(k){this.C.sfx(k);};
/* Fragen ohne Wiederholung ziehen; ist der Vorrat leer, wird neu gemischt */
P.q=function(){if(!this.deck.length)this.deck=K.shuffle(this.items);return K.mix(this.deck.pop());};
P.qs=function(n,sort){var a=[],i;for(i=0;i<n;i++)a.push(this.q());if(sort)a.sort(function(x,y){function z(q){return q.q.length+q.o.join("").length;}return z(x)-z(y);});return a;};
P.board=function(on,val){return this.teams.length<2?"":'<div class="k-teams">'+this.teams.map(function(t,i){return '<div class="k-team'+(i===on?" on":"")+'" style="--c:'+t.c+'"><i></i><span>'+esc(t.n)+'</span><b>'+(val?val(t,i):num(t.p))+'</b></div>';}).join("")+'</div>';};
P.who=function(t,txt){return this.teams.length<2?"":'<p class="k-who" style="--c:'+t.c+'"><em>'+esc(t.n)+'</em> '+(txt||(t.n==="Du"?"bist dran":"ist dran"))+'</p>';};
P.miss=function(x){if(x&&!this.missed.some(function(y){return y.q===x.q;}))this.missed.push(x);};
/* Frage mit Antworten.
   o: sec, bot (Bot antwortet), fast (kurz auflösen, dann weiter), next(r), label, msg(r) Zusatztext, onAns(r), row(r) eigene Knöpfe, judge(i) false = Antwort noch nicht werten,
      locked, cls, qh (HTML statt Fragetext), noDuck, show(r) Text der richtigen Antwort */
P.ask=function(host,x,o){
  o=o||{};var g=this,a={x:x,o:o,out:[],done:false,locked:!!o.locked,t0:Date.now()};
  if(typeof host==="string")host=g.$(host);a.host=host;g.A=a;g.asked++;
  host.innerHTML='<div class="k-card'+(a.locked?" lock":"")+'">'+((x.lf||x.tag||o.sec)?'<div class="k-meta"><span>'+esc(x.tag||(x.lf?x.lf+(x.topic?" · "+x.topic:""):""))+'</span>'+(o.sec?'<span class="k-clock">'+o.sec+'</span>':'')+'</div>':'')+
    (o.sec?'<div class="k-bar"><i></i></div>':'')+'<h3 class="k-q" tabindex="-1">'+(o.qh||x.h||(window.GWCQ||String)(esc(x.q)))+'</h3>'+
    '<div class="k-ans '+(o.cls||x.cls||"")+'">'+x.o.map(function(t,i){return '<button type="button" class="k-a" data-i="'+i+'"><b>'+L.charAt(i)+'</b><span>'+esc(t)+'</span></button>';}).join("")+'</div>'+
    '<div class="k-msg" role="status" aria-live="polite"></div><div class="k-row"></div></div>';
  a.bs=host.querySelectorAll(".k-a");a.msg=host.querySelector(".k-msg");a.row=host.querySelector(".k-row");
  a.lock=function(v){a.locked=v;host.querySelector(".k-card").classList.toggle("lock",v);};
  a.kick=function(i){a.out.push(i);a.bs[i].disabled=true;a.bs[i].classList.add("no","out");};
  a.start=function(sec){
    if(a.iv)g.off(a.iv);var end=Date.now()+sec*1000,cl=host.querySelector(".k-clock"),bar=host.querySelector(".k-bar i"),last=99;a.sec=sec;
    a.iv=g.every(100,function(){
      if(a.done){g.off(a.iv);return;}
      var left=Math.max(0,end-Date.now()),s=Math.ceil(left/1000);
      if(cl){cl.textContent=s;cl.classList.toggle("low",s<=5);}if(bar)bar.style.width=left/sec/10+"%";
      if(s<=5&&s>0&&s!==last)g.sfx("tick");last=s;
      if(left<=0){g.off(a.iv);if(o.onTime)o.onTime();else a.finish(-1);}
    });
  };
  a.press=function(i){
    if(a.done||a.locked||i<0||i>=x.o.length||a.out.indexOf(i)>-1)return;
    if(o.judge&&o.judge(i)===false)return;
    a.finish(i);
  };
  a.finish=function(i){
    if(a.done)return;a.done=true;if(a.iv)g.off(a.iv);
    var ok=i===x.a,r={ok:ok,i:i,ms:Date.now()-a.t0,x:x,a:a};a.r=r;
    a.bs.forEach(function(b,k){b.disabled=true;b.classList.remove("out");if(k===x.a)b.classList.add("ok");else if(k===i)b.classList.add("no");});
    if(ok)g.right++;else if(!o.bot)g.miss(x);
    if(!o.quiet)g.sfx(ok?"ok":"no");
    if(o.onAns)o.onAns(r);
    var ex=o.msg?o.msg(r):"";
    a.msg.innerHTML='<b class="'+(ok?"ok":"no")+'">'+(ok?"Richtig!":i<0?(o.lateText||"Die Zeit ist um."):"Leider falsch.")+'</b> '+(ok?"":"Richtig ist: "+esc(x.o[x.a])+". ")+(ex||"")+
      (o.fast?"":(x.e?'<small>'+esc(x.e)+'</small>':"")+(o.noDuck||x.noDuck?"":g.C.duck(x)));
    if(o.fast)g.after(ok?800:1900,function(){if(o.next)o.next(r);});
    else if(o.row)a.row.innerHTML=o.row(r);
    else if(o.next){a.row.innerHTML='<button type="button" class="qs-btn pri big" data-next>'+(typeof o.label==="function"?o.label(r):o.label||"Weiter")+'</button>';}
    var nb=a.row.querySelector("button");if(nb){try{nb.focus({preventScroll:true});}catch(e){}g.see(nb);}
  };
  if(o.bot){a.lock(true);g.after(o.botMs||K.rnd(1400,2600),function(){if(a.done)return;var w=x.o.map(function(_,i){return i;}).filter(function(i){return i!==x.a;});a.finish(Math.random()<(o.skill||.6)?x.a:K.one(w));});}
  else if(o.sec&&!a.locked)a.start(o.sec);
  return a;
};
P.see=function(el){try{var r=el.getBoundingClientRect();var d=r.bottom-(window.innerHeight-84),f=document.querySelector("#qsApp.qs-full");if(d>0)(f||window).scrollBy({top:d,behavior:this.C.reduced()?"auto":"smooth"});}catch(e){}};
P.top=function(){try{var r=this.C.stage.getBoundingClientRect();if(r.top<0&&!document.querySelector("#qsApp.qs-full"))window.scrollTo({top:window.pageYOffset+r.top-140,behavior:"auto"});}catch(e){}};
/* Ergebnis. o: title, text, pts, lvl, teams (Rangliste), win (Konfetti), html, noRec */
P.end=function(o){
  var g=this;g.kill();g.tm=[];g.iv=[];g.A=null;g.key=null;
  var hum=g.teams.filter(function(t){return !t.bot;}),best=hum.slice().sort(function(a,b){return b.p-a.p;})[0],two=o.teams!==false&&g.teams.length>1;
  var pts=o.pts!=null?o.pts:best.p,lvl=o.lvl!=null?o.lvl:g.right,rank=g.teams.slice().sort(function(a,b){return b.p-a.p;});
  if(pts>0&&hum.length<2&&window.GWRang)window.GWRang.game("qs",pts/10);   /* Rangliste: nur, wenn eine Person allein spielt */
  if(!o.noRec&&pts>0)g.C.record(Math.round(pts),lvl,two?(best.n==="Du"?"":best.n):g.name);
  var ti=o.title||(two?(rank[0].p===rank[1].p?"Unentschieden!":(rank[0].n==="Du"?"Du gewinnst!":rank[0].n+" gewinnt!")):pts>0?"Geschafft!":"Show beendet");
  g.html('<div class="k-end k-pop"><h3>'+esc(ti)+'</h3>'+(two&&!o.big?'':'<div class="p">'+(o.big||num(Math.round(pts))+' Punkte')+'</div>')+(o.text?'<p>'+o.text+'</p>':'')+(g.C.label?'<p>'+esc(g.C.label)+'</p>':'')+
    (two?'<ol class="k-rank">'+rank.map(function(t){return '<li style="--c:'+t.c+'"><span>'+esc(t.n)+'</span><b>'+(o.val?o.val(t):num(t.p))+'</b></li>';}).join("")+'</ol>':'')+(o.html||'')+
    '<div class="k-row c">'+K.btn("Nochmal spielen","_again","","pri big")+K.btn(g.d.src==="own"?"Einstellungen ändern":"Andere Themen wählen","_setup","","big")+'<a class="qs-btn big" href="#quizzone">Zu den Quizshows</a></div>'+
    (g.missed.length?'<details class="k-rev"'+(g.missed.length<6?" open":"")+'><summary>Zum Wiederholen ('+g.missed.length+')</summary><ol>'+g.missed.slice(0,25).map(function(x){return '<li><b>'+(x.h?x.h:(window.GWCQ||String)(esc(x.q)))+'</b><em>'+esc(x.o[x.a])+'</em>'+(x.e?' · '+esc(x.e):'')+(x.noDuck?'':'<br>'+g.C.duck(x))+'</li>';}).join("")+'</ol></details>':'')+'</div>');
  if(o.win||(two&&rank[0]===best&&rank[0].p>rank[1].p)){g.sfx("win");g.C.confetti();}
  g.top();
};
/* Einfache Fragerunde. o: items (Aufgaben), n (Fragen pro Team), sec, skin(x) HTML über der Frage, qh(x), cls, pts(r,streak), after(r,html), noDuck, head */
K.round=function(g,o){
  var i=-1,T=g.teams,tot=Math.min(o.n*T.length,Math.floor(o.items.length/T.length)*T.length),list=K.shuffle(o.items).slice(0,tot),st=T.map(function(){return 0;}),marks=[];
  function next(){
    i++;if(i>=tot){g.end({text:g.teams.length>1?"":g.right+" von "+tot+" richtig.",win:g.teams.length<2&&g.right>=tot*.8,lvl:g.right});return;}
    var t=T[i%T.length],x=list[i];
    g.html('<div class="k-top"><b>'+(T.length>1?"Runde "+(Math.floor(i/T.length)+1)+" von "+tot/T.length:"Aufgabe "+(i+1)+" von "+tot)+'</b>'+(T.length>1?'':'<span class="k-dots">'+list.map(function(_,k){return '<i class="'+(k===i?"cur":marks[k]||"")+'"></i>';}).join("")+'</span><span class="k-pts r">'+num(T[0].p)+'</span>')+'</div>'+g.board(i%T.length)+g.who(t)+(o.skin?o.skin(x):'')+'<div id="kQ"></div>');
    g.ask("#kQ",x,{sec:o.sec||0,bot:t.bot,cls:o.cls,qh:o.qh?o.qh(x):null,noDuck:o.noDuck,label:i===tot-1?"Zum Ergebnis":"Weiter",next:next,
      onAns:function(r){t.all++;if(r.ok){t.ok++;st[t.i]++;r.p=o.pts?o.pts(r):100+20*Math.min(5,st[t.i]-1);t.p+=r.p;}else st[t.i]=0;marks[i]=r.ok?"ok":"no";if(o.done)o.done(r);
        var b=g.$(".k-team.on b")||g.$(".k-pts");if(b)b.textContent=num(t.p);},
      msg:function(r){return (r.ok?"+"+r.p+" Punkte. ":"")+(o.msg?o.msg(r):"");}});
    if(o.ready)o.ready(x,g);g.top();
  }
  next();
};
/* Tasten in ein Formular: Eingabe mit Enter abschicken */
K.input=function(ph,label,id){return '<form class="k-in" data-form="1"><input type="text" id="'+(id||"kIn")+'" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'"><button type="submit" class="qs-btn pri big">'+(label||"Prüfen")+'</button></form>';};

document.addEventListener("click",function(e){
  if(!G||!G.live()||!e.target.closest)return;
  var n=e.target.closest("#qsStage [data-next]"),t=e.target.closest("#qsStage [data-a]"),q=e.target.closest("#qsStage .k-a");
  if(n){var a=G.A;if(a&&a.done&&!a.gone){a.gone=true;a.o.next(a.r);}return;}
  if(t){var k=t.getAttribute("data-a"),g=G;if(k==="_again"){stop();g.C.again();}else if(k==="_setup"){stop();g.C.setup();}else if(g.acts[k]&&!t.disabled)g.acts[k](t.getAttribute("data-v"),t);return;}
  if(q&&G.A&&G.A.host.contains(q))G.A.press(+q.getAttribute("data-i"));
});
document.addEventListener("submit",function(e){
  if(!e.target.getAttribute||!e.target.getAttribute("data-form"))return;e.preventDefault();
  if(G&&G.live()&&G.acts.submit)G.acts.submit(e.target.querySelector("input").value,e.target);
});
document.addEventListener("keydown",function(e){
  if(!G||!G.live()||e.ctrlKey||e.metaKey||e.altKey)return;
  var tg=e.target&&e.target.tagName;if(tg==="INPUT"||tg==="SELECT"||tg==="TEXTAREA")return;
  var k=e.key.toLowerCase();
  if(G.key&&G.key(k,e)===true){e.preventDefault();return;}
  if(k.length===1&&G.A&&!G.A.done){var i="abcdefgh".indexOf(k);if(i<0)i="12345678".indexOf(k);if(i>-1&&!G.A.locked){e.preventDefault();G.A.press(i);}}
});
function stop(){if(G){G.kill();G=null;}}
K.def=function(d){
  var u=d.unit;
  S.add({id:d.id,title:d.title,logo:d.logo,tag:d.tag,rules:d.rules,need:d.need||10,src:d.src||"q",color:d.color,mc:d.mc,
    unit:u||function(n){return n+" richtig";},
    opts:function(s){return optHtml(d,s);},read:function(root){return optRead(d,root);},
    start:function(ctx,items,opt){stop();G=new Game(d,ctx,items,opt);d.start(G);},stop:stop});
};

/* ---------- Aufgaben aus qs-data.js: für Runden, Sofa-Modus und Grand Final ---------- */
var D=window.GWData;
function pick3(all,not,n){return K.shuffle(all.filter(function(x){return x!==not;})).slice(0,n||3);}
K.MC={
  acro:function(){return D.acro.map(function(r){var o=pick3(D.acro,r,2);return K.mk('What does "'+r[0]+'" stand for?',r[1],[r[2],o[0][1],o[1][1]],r[3],{tag:"Acronym Arena"});});},
  colloc:function(){return D.colloc.map(function(r){return K.mk("___ "+r[0],r[1],r[2].split(",").map(function(x){return x.trim();}),r[4]+" (Deutsch: "+r[3]+")",{tag:"Collocation Clash",task:"Welches Verb passt?"});});},
  ff:function(){return D.ff.map(function(r){var t=r[1]==="1";return {q:r[0],o:["Alarm: Hier stimmt etwas nicht","Alles in Ordnung"],a:t?0:1,e:(t?"Richtig: "+r[2]+" ":r[2]+" ")+r[3],tag:"False Friend Alarm",task:"Falle oder richtig?",trap:t};});},
  emoji:function(){return D.emoji.map(function(r){return K.mk(r[0],r[1],r[2].split(";").map(function(x){return x.trim();}),r[3],{tag:"Emoji Decoder",task:"Welcher IT-Begriff ist gemeint?",em:r[0],noDuck:true});});},
  odd:function(){return D.odd.map(function(r){return K.mk("Which word is the odd one out?",r.o[0],r.o.slice(1),r.e,{tag:"Odd One Out",task:"Was passt nicht?",noDuck:true});});},
  fact:function(){return D.fact.map(function(r){return {q:r[0],o:["Fact","Fake"],a:r[1]==="1"?0:1,e:r[2],tag:"Fact or Fake",task:"Wahr oder erfunden?"};});},
  two:function(){return D.two.map(function(r){return K.mk("Find the bug: Which statement is false?",r[2],[r[0],r[1]],r[3],{tag:"Two Truths and a Bug",task:"Welche Aussage ist falsch?",cls:"one"});});},
  hilo:function(){var out=[];D.hilo.forEach(function(h){K.shuffle(h.d).forEach(function(r,i,l){var s=l[(i+1)%l.length];if(+r[1]===+s[1])return;var hi=+r[1]>+s[1]?r:s,lo=hi===r?s:r;out.push(K.mk(h.t+": Which value is higher?",hi[0],[lo[0]],hi[0]+": "+K.val(hi[1],h.u)+". "+lo[0]+": "+K.val(lo[1],h.u)+".",{tag:"Higher or Lower"}));});});return out;},
  rank:function(){return D.rank.map(function(r){var ok=r.o.join(" → "),w=[],n=0;while(w.length<3&&n++<60){var s=K.shuffle(r.o).join(" → ");if(s!==ok&&w.indexOf(s)<0)w.push(s);}return K.mk(r.q+":",ok,w,r.e,{tag:"Rank the Stack",task:"Welche Reihenfolge stimmt?",cls:"one"});});},
  est:function(){return D.est.map(function(r){var f=r.u==="year"?[r.n-10,r.n+7,r.n+15]:[r.n*2,r.n/2,r.n*4];return K.mk(r.q,K.val(r.n,r.u),f.map(function(v){return K.val(Math.round(v*10)/10,r.u);}),r.e,{tag:"Closest Byte"});});},
  time:function(){return D.time.map(function(r){var o=pick3(D.time.filter(function(x){return x.y>r.y;}),null,3);return o.length<3?null:K.mk("Which event came first?",r.t,o.map(function(x){return x.t;}),r.y+". The others: "+o.map(function(x){return x.y;}).sort().join(", ")+".",{tag:"Timeline Showdown",cls:"one"});}).filter(Boolean);},
  taboo:function(){return D.taboo.map(function(r){var o=pick3(D.taboo,r);return K.mk(r[2],r[0],o.map(function(x){return x[0];}),"Forbidden words: "+r[1]+".",{tag:"Forbidden Words",task:"Welcher Begriff wird beschrieben?"});});},
  help:function(){var out=[];D.help.forEach(function(h){h.s.forEach(function(s){out.push(K.mk('"'+s[0]+'"',s[1],[s[2],s[3]],s[4],{tag:"Help Desk Live · "+h.t,task:"Was ist die beste Antwort?",cls:"one",noDuck:true}));});});return out;},
  phish:function(){return D.phish.map(function(r){return {q:r[1]+" "+r[2],h:'<small>From: '+esc(r[0])+'</small><br><b>'+esc(r[1])+'</b><br>'+esc(r[2]),o:["Phishing","Real"],a:r[3]==="1"?0:1,e:r[4],tag:"Phish or Real?",task:"Phishing oder echt?",noDuck:true};});},
  code:function(){return D.code.map(function(r){return {q:r.q,o:r.c,a:r.a,e:r.e,tag:"Code Impostor · "+r.l,task:"Welche Zeile ist falsch?",cls:"one",noDuck:true};});}
};
K.val=function(n,u){n=+n;if(u==="year"||u==="")return String(n);if(u==="port")return "port "+n;return n.toLocaleString("en-US")+(u&&u!=="number"?" "+u:"");};
/* Begriffe: Erklärung gehört zu welchem Wort? */
K.defMC=function(items){return items.map(function(w){var s=K.mask(K.sent(w.en)[0],w.t);if(s.indexOf("_____")<0)return null;var o=pick3(items.filter(function(x){return x.c===w.c;}),w);if(o.length<3)o=pick3(items,w);return o.length<3?null:K.mk(s,w.t,o.map(function(x){return x.t;}),w.t+" = "+w.d+". "+K.sent(w.en).slice(1).join(" "),{lf:w.lf,topic:w.c,tag:w.lf+" · "+w.c,task:"Welcher Begriff passt?"});}).filter(Boolean);};
})();
