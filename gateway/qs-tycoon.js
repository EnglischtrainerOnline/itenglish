/* Quizshows: IT-Tycoon (Seite #qs-tycoon). Alle Klassen beginnen mit "ty-".
   Prinzip: Richtige Antworten bringen Credits, im Shop werden daraus Ausbaustufen, die jede weitere Antwort wertvoller machen.
   Die Fragen des gewählten Themas kommen immer wieder, bis das Spielziel erreicht ist (Zeit, Zielbetrag oder gemeinsames Ziel).
   Drei Spielarten:
     solo   allein auf einem Gerät
     host   Live-Spiel eröffnen: Dieses Gerät zeigt Spielcode und Rangliste, sammelt die Ergebnisse und endet mit einem Bericht (CSV)
     join   mit Spielcode beitreten (Link: #qs-tycoon?code=XXXXX)
   Live-Verbindung: ../tech-term-cards/net.js (TCNet, derselbe Weg wie bei den IT-Karten: verschlüsselt über öffentliche Vermittlungsserver,
   kein eigener Server). Jedes Gerät rechnet seinen Kontostand selbst und meldet ihn; die Spielleitung verteilt Rangliste und Restzeit.
   Alle Geräte laden dieselben Fragedateien (q-<Lernfeld>.json) in derselben Reihenfolge, deshalb reicht die Nummer einer Frage als Kennung.
   Zahlen zum Anpassen: UP (Ausbaustufen), PW (Extras), FREEZE, TAX. Gespeichert wird in qsSet1 (ty…) und qsRec1.tycoon (nur Spielziel "Zeit"). */
(function(){
"use strict";
var S=window.GWShow,esc=S.esc,num=S.num;
var UP=[
  {k:"m",n:"Geld pro Antwort",h:"Grundbetrag für jede richtige Antwort",v:[1,5,25,100,500,2000,7500,25000],c:[0,10,100,750,5000,30000,150000,750000],f:function(v){return num(v)+" Cr";}},
  {k:"s",n:"Serien-Bonus",h:"Zuschlag für jede richtige Antwort in Folge",v:[1,3,10,50,250,1000,4000,12500],c:[0,20,200,1500,10000,60000,300000,1500000],f:function(v){return "+"+num(v)+" Cr";}},
  {k:"x",n:"Multiplikator",h:"Vervielfacht alles, was du verdienst oder verlierst",v:[1,1.5,2,3,5,8,12,18],c:[0,50,400,3000,20000,120000,600000,3000000],f:function(v){return "×"+String(v).replace(".",",");}},
  {k:"i",n:"Versicherung",h:"Übernimmt einen Teil des Verlusts bei einer falschen Antwort",v:[0,25,40,50,70,80,90,99],c:[0,10,150,1000,7500,45000,200000,1000000],f:function(v){return v+" %";}}
];
/* Extras: Preis = f × aktueller Verdienst pro Antwort, mindestens min. live:1 = trifft andere (nur, wenn die Spielleitung Sabotage erlaubt) */
var PW=[
  {k:"dbl",n:"Doppelschicht",h:"Die nächsten 5 richtigen Antworten zählen doppelt",f:3,min:20},
  {k:"shd",n:"Backup",h:"Die nächste falsche Antwort kostet nichts und die Serie bleibt",f:2,min:15},
  {k:"dsc",n:"Rabattcode",h:"Die nächste Ausbaustufe kostet 30 % weniger",f:5,min:25},
  {k:"ice",n:"Einfrieren",h:"Die führende Person kann 12 Sekunden lang nicht antworten",f:8,min:50,live:1},
  {k:"tax",n:"Lizenzprüfung",h:"Die führende Person verliert 10 % ihrer Credits",f:10,min:80,live:1}
];
var FREEZE=12000,TAX=.1,MINS=[3,5,8,10,15,20],TARGETS=[10000,100000,1000000,10000000],ALPHA="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var NA="Bit Byte Cache Chip Cloud Code Cyber Daten Funk Giga Hyper Kabel Kernel Laser Logik Matrix Mega Nano Neon Ping Pixel Proxy Retro Robo Router Server Signal Turbo Vektor".split(" "),
    NZ="Adler Biber Dachs Delfin Drache Eule Falke Fuchs Gecko Hai Igel Koala Komet Krake Lama Luchs Otter Panda Pinguin Puma Rabe Robbe Tiger Uhu Wal Wolf Yeti Zebra".split(" ");
var C=null,G=null,H=null,NET=null,W=null,KIND="ty",tickOff=null,QC={},netLib=null,START=600;
var $=function(id){return document.getElementById(id);};
function sget(){try{var s=JSON.parse(localStorage.getItem("qsSet1"));return s&&typeof s==="object"&&!Array.isArray(s)?s:{};}catch(e){return {};}}
function sput(k,v){try{var s=sget();s[k]=v;localStorage.setItem("qsSet1",JSON.stringify(s));}catch(e){}}
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function cr(n){return num(Math.round(n))+" Cr";}
function isC(){var c=(G&&G.cfg)||(H&&H.cfg);return !!c&&c.kind==="cl";}
function sc(n){return isC()?num(Math.round(n))+" m":cr(n);}
function showId(){return isC()?"gipfel":"tycoon";}
function clock(ms){var s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+("0"+s%60).slice(-2);}
function hashCode(){var m=/[?&]code=([A-Za-z0-9]{4,8})/.exec(location.hash);return m?m[1].toUpperCase():"";}
function myName(){var m=window.GWRang&&window.GWRang.me&&window.GWRang.me();if(m&&m.n)return {n:String(m.n).slice(0,20),fix:true};
  var s=sget().tyName;if(typeof s!=="string"||!/^[A-Za-zÄÖÜäöüß0-9]{3,20}$/.test(s)){s=rnd(NA)+rnd(NZ);sput("tyName",s);}return {n:s,fix:false};}
function tok(){try{var t=sessionStorage.getItem("tyTok");if(!t){t=Math.random().toString(36).slice(2,12)+Date.now().toString(36);sessionStorage.setItem("tyTok",t);}return t;}catch(e){return "t"+Math.random().toString(36).slice(2,12);}}

/* ---------- Fragen: auf allen Geräten dieselbe Liste ---------- */
function good(x){return x&&typeof x.q==="string"&&x.q&&Array.isArray(x.o)&&x.o.length===4&&typeof x.a==="number"&&x.o[x.a]!=null;}
function loadIds(ids,tp){
  return Promise.all(ids.map(function(id){
    if(!QC[id])QC[id]=fetch("q-"+id+".json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){return d.topics||[];}).catch(function(){delete QC[id];return null;});
    return QC[id];
  })).then(function(fs){
    var out=[];
    fs.forEach(function(ts,i){(ts||[]).forEach(function(t){if(tp&&ids.length===1&&t.s+"|"+t.n!==tp)return;
      (t.q||[]).filter(good).forEach(function(x){out.push({q:x.q,o:x.o.slice(),a:x.a,e:x.e||"",lf:ids[i],topic:t.t});});});});
    return out;
  });
}

/* ---------- Rechnen ---------- */
function val(k){for(var i=0;i<UP.length;i++)if(UP[i].k===k)return UP[i].v[G.lv[k]];return 0;}
function base(){return (val("m")+val("s"))*val("x");}
function per(){return Math.round((val("m")+val("s")*G.streak)*val("x"))*(G.fx.dbl>0?2:1);}
function loss(){return Math.round(val("m")*val("x")*(1-val("i")/100));}
function upCost(u){var l=G.lv[u.k]+1;return l<u.c.length?Math.round(u.c[l]*(G.fx.dsc?.7:1)):null;}
function pwCost(p){return Math.max(p.min,Math.round(p.f*base()));}
function sabotage(){return G.role!=="solo"&&!G.cfg.clean;}
function canBuy(){if(!G)return false;return UP.some(function(u){var c=upCost(u);return c!=null&&c<=G.cash;});}

/* ---------- Spiel einer Person ---------- */
function newGame(role,cfg,qs,name){
  G={role:role,cfg:cfg,qs:qs,name:name,deck:[],qi:-1,cur:null,state:"lobby",cash:cfg.start||0,streak:0,best:0,lv:{m:0,s:0,x:0,i:0},ok:0,no:0,st:{},pend:[],
     fx:{dbl:0,shd:false,dsc:false},frozen:0,by:"",endAt:0,t0:0,board:[],rank:0,count:0,sum:0,msg:"",play:true,lost:false};
}
function restore(y){if(!y||!G)return;G.cash=+y.c||0;G.ok=+y.o||0;G.no=+y.x||0;if(Array.isArray(y.l))["m","s","x","i"].forEach(function(k,i){var u=UP[i],v=y.l[i]|0;G.lv[k]=Math.max(0,Math.min(u.v.length-1,v));});}
function go(left){
  G.t0=Date.now();G.endAt=G.cfg.goal==="time"?Date.now()+(left>0?left:G.cfg.min*60000):0;
  if(isC()){G.state="move";draw();if(W){W.lock=false;if(!W.energy)W.energy=START;}return;}
  G.state="pick";nextQ();
}
function nextQ(){
  if(!G.deck.length){G.deck=shuffle(G.qs.map(function(x,i){return i;}));if(G.deck.length>1&&G.deck[0]===G.qi)G.deck.push(G.deck.shift());}
  G.qi=G.deck.shift();var x=G.qs[G.qi];G.cur=C.mix(x);G.sel=-1;G.state="pick";G.msg="";if(W)W.lock=true;draw();
  var q=$("tyQ");if(q)try{q.focus({preventScroll:true});}catch(e){}
}
function answer(i){
  if(!G||G.state!=="pick"||!G.play)return;if(G.frozen>Date.now())return;
  var x=G.cur,ok=i===x.a,e=C.esc,d;G.sel=i;G.state="done";
  var s=G.st[G.qi]||(G.st[G.qi]=[0,0]);s[ok?0:1]++;G.pend.push([G.qi,ok?1:0]);
  if(isC()){
    if(ok){G.ok++;G.streak++;G.best=Math.max(G.best,G.streak);if(W)W.energy+=G.cfg.energy;C.sfx("ok");G.msg='<b class="ok">Richtig! +'+num(G.cfg.energy)+' Energie</b>';}
    else{G.no++;G.streak=0;G.deck.splice(Math.min(4,G.deck.length),0,G.qi);C.sfx("no");G.msg='<b class="no">Leider falsch.</b> Richtig ist: '+e(x.o[x.a])+'.';}
    G.msg+=(x.e?'<small>'+e(x.e)+'</small>':'')+C.duck(x);report();draw();var nb=$("tyNext");if(nb)try{nb.focus({preventScroll:true});}catch(er){}return;
  }
  if(ok){d=per();G.cash+=d;G.ok++;G.streak++;G.best=Math.max(G.best,G.streak);if(G.fx.dbl>0)G.fx.dbl--;C.sfx("ok");
    G.msg='<b class="ok">Richtig! +'+cr(d)+'</b>'+(G.streak>1?' Serie: '+G.streak+'.':'');}
  else{
    G.no++;var pos=Math.min(4,G.deck.length);G.deck.splice(pos,0,G.qi);
    if(G.fx.shd){G.fx.shd=false;d=0;G.msg='<b class="no">Leider falsch.</b> Dein Backup hat den Verlust übernommen, die Serie bleibt.';}
    else{d=Math.min(G.cash,loss());G.cash-=d;G.streak=0;G.msg='<b class="no">Leider falsch.'+(d?' −'+cr(d):'')+'</b>';}
    G.msg+=' Richtig ist: '+e(x.o[x.a])+'.';C.sfx("no");
  }
  G.msg+=(x.e?'<small>'+e(x.e)+'</small>':'')+C.duck(x);
  report();draw();
  var b=$("tyNext");if(b)try{b.focus({preventScroll:true});}catch(er){}
  if(G.role==="solo"&&G.cfg.goal!=="time"&&G.cash>=G.cfg.target)finish();
}
function buyUp(k){
  var u=null;UP.forEach(function(x){if(x.k===k)u=x;});if(!u)return;var c=upCost(u);if(c==null||c>G.cash)return;
  G.cash-=c;G.lv[k]++;G.fx.dsc=false;C.sfx("joker");report();draw();
}
function buyPw(k){
  var p=null;PW.forEach(function(x){if(x.k===k)p=x;});if(!p||(p.live&&!sabotage()))return;var c=pwCost(p);if(c>G.cash)return;
  if(k==="dbl"){if(G.fx.dbl>0)return;G.fx.dbl=5;}else if(k==="shd"){if(G.fx.shd)return;G.fx.shd=true;}else if(k==="dsc"){if(G.fx.dsc)return;G.fx.dsc=true;}
  else{if(G.count<2)return;if(G.role==="host")hit(k,H.me);else if(NET)NET.send({t:"pw",k:k});}
  G.cash-=c;C.sfx("joker");report();draw();
}
function struck(k,from){
  if(!G||G.state==="end"||G.state==="lobby")return;
  if(k==="ice"){G.frozen=Date.now()+FREEZE;G.by=from;}
  else if(k==="tax"){var d=Math.round(G.cash*TAX);G.cash-=d;G.note=esc(from)+" hat eine Lizenzprüfung ausgelöst: −"+cr(d);report();}
  C.sfx("no");draw();
}
/* Stand an die Spielleitung melden (oder, als Spielleitung, in die eigene Zeile schreiben) */
function report(){
  if(!G||G.role==="solo")return;
  if(W&&isC())G.cash=Math.max(G.cash,W.metres());
  if(G.role==="host"){var p=H.me;if(p){p.cash=G.cash;p.ok=G.ok;p.no=G.no;if(W)p.pos=W.pos();if(isC()&&p.cash>=H.topM&&!p.ta)p.ta=Date.now();G.pend.forEach(function(r){tally(r);});G.pend=[];}return;}
  if(NET){var m={t:"st",c:Math.round(G.cash),o:G.ok,x:G.no,l:[G.lv.m,G.lv.s,G.lv.x,G.lv.i],r:G.pend.slice(0,40)};if(W&&isC())m.p=W.pos();NET.send(m);G.pend=[];}
}

/* ---------- Ansicht ---------- */
var CSS='.ty-hud{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:0 0 14px}'+
'.ty-box{padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--surface);min-width:0}'+
'.ty-box small{display:block;color:var(--muted);font-size:13px}.ty-box b{display:block;font:700 clamp(20px,3vw,28px)/1.15 var(--display);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.ty-box.cash b{color:var(--k)}.ty-box.warn b{color:#FF8A7A}'+
'.ty-bar{height:8px;border-radius:8px;background:var(--surface2);overflow:hidden;margin-top:6px}.ty-bar i{display:block;height:100%;background:var(--k);border-radius:8px;transition:width .4s}'+
'.ty-card{padding:clamp(14px,2.4vw,24px);border-radius:18px;border:1px solid var(--line);background:var(--surface);margin:0 0 14px}'+
'.ty-tag{margin:0 0 8px;color:var(--muted);font-size:14px}'+
'.ty-q{margin:0 0 16px;font:600 clamp(19px,2.6vw,26px)/1.3 var(--display);color:#fff;outline:0}'+
'.ty-as{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px}'+
'.ty-a{display:flex;gap:10px;align-items:flex-start;text-align:left;min-height:54px;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:400 17px/1.35 var(--body);cursor:pointer}'+
'.ty-a i{flex:none;font-style:normal;font-weight:700;color:var(--k)}.ty-a:hover:not(:disabled){border-color:var(--k)}.ty-a:disabled{cursor:default}'+
'.ty-a.ok{border-color:#3DDC97;background:color-mix(in srgb,#3DDC97 18%,var(--bg))}.ty-a.no{border-color:#FF8A7A;background:color-mix(in srgb,#FF8A7A 16%,var(--bg))}.ty-a.dim{opacity:.55}'+
'.ty-msg{margin:14px 0 0;font-size:16px}.ty-msg:empty{display:none}.ty-msg b.ok{color:#3DDC97}.ty-msg b.no{color:#FF8A7A}.ty-msg small{display:block;margin-top:6px;color:var(--muted);font-size:15px}'+
'.ty-row{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}'+
'.ty-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#FFD166;margin-left:6px}'+
'.ty-fx{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.ty-fx span{padding:4px 10px;border-radius:20px;border:1px solid var(--k);font-size:13.5px;color:var(--text)}.ty-fx:empty{display:none}'+
'.ty-note{margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1px solid #FF8A7A;color:var(--text)}'+
'.ty-ice{margin:0 0 12px;padding:14px;border-radius:14px;border:1px solid #7FD4FF;background:color-mix(in srgb,#7FD4FF 14%,var(--bg));text-align:center;font-size:17px}.ty-ice b{color:#7FD4FF}'+
'.ty-shop{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px;margin:0 0 14px}'+
'.ty-it{display:flex;flex-direction:column;gap:6px;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--surface)}'+
'.ty-it h4{margin:0;font:600 17px var(--display);color:#fff}.ty-it p{margin:0;color:var(--muted);font-size:14px}.ty-it .ty-v{color:var(--text);font-size:15px}.ty-it .ty-v b{color:var(--k)}'+
'.ty-pips{display:flex;gap:4px}.ty-pips i{flex:1;height:6px;border-radius:6px;background:var(--surface2)}.ty-pips i.on{background:var(--k)}'+
'.ty-it .qs-btn{margin-top:auto}'+
'.ty-h3{margin:18px 0 10px;font:600 18px var(--display);color:#fff}'+
'.ty-code{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;margin:0 0 14px;padding:16px 20px;border-radius:18px;border:1px solid var(--k);background:var(--surface)}'+
'.ty-code .c{font:700 clamp(40px,9vw,92px)/1 var(--display);letter-spacing:.12em;color:#fff}.ty-code p{margin:0 0 6px;color:var(--muted);font-size:15px}.ty-code code{color:var(--text);word-break:break-all;font-size:14px}'+
'.ty-code.sm{padding:10px 16px}.ty-code.sm .c{font-size:clamp(24px,4vw,34px)}'+
'.ty-pl{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.ty-pl li{padding:6px 12px;border-radius:20px;border:1px solid var(--line);background:var(--bg);font-size:15px}'+
'.ty-lb{margin:0;padding:0;list-style:none}.ty-lb li{display:flex;gap:10px;align-items:baseline;padding:8px 12px;border-radius:10px;font-size:clamp(16px,2vw,20px)}.ty-lb li:nth-child(odd){background:var(--surface)}'+
'.ty-lb li.me{outline:1px solid var(--k)}.ty-lb .r{min-width:2em;color:var(--muted)}.ty-lb .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ty-lb .v{font-weight:700;color:var(--k);white-space:nowrap}'+
'.ty-lb.big li:first-child{font-size:clamp(20px,3vw,30px)}.ty-lb.big li:first-child .n:before{content:"🏆 "}'+
'.ty-end{text-align:center}.ty-end h3{margin:0 0 6px;font:700 clamp(24px,4vw,36px) var(--display);color:#fff}.ty-big{font:700 clamp(34px,7vw,64px)/1.1 var(--display);color:var(--k);margin:0 0 8px}.ty-end p{color:var(--muted);margin:0 0 8px}.ty-end .ty-row{justify-content:center}'+
'.ty-tw{overflow-x:auto;margin:0 0 14px}.ty-t{width:100%;border-collapse:collapse;font-size:15px;text-align:left}.ty-t th,.ty-t td{padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}.ty-t th{color:var(--muted);font-weight:500;white-space:nowrap}.ty-t td.n{text-align:right;white-space:nowrap}.ty-t .g{color:#3DDC97}.ty-t .r{color:#FF8A7A}'+
'.ty-name{display:flex;align-items:center;gap:10px;margin-top:5px;min-height:44px}.ty-name b{font-size:17px;color:var(--text)}'+
'.ty-off{color:#FFD166;font-size:14px;margin:0 0 10px}'+
'.qs-grid:has(#tyMode option[value="solo"]:checked) :is(.ty-j,.ty-h,.ty-l),.qs-grid:has(#tyMode option[value="host"]:checked) .ty-j,'+
'.qs-grid:has(#tyMode option[value="join"]:checked) :is(.ty-h,.ty-g,label:has(#qsLf),label:has(#qsT)),.qs-grid:has(#tyGoal option[value="time"]:checked) .ty-tg,.qs-grid:has(#tyGoal option:not([value="time"]):checked) .ty-mn{display:none}';
function css(){if($("tyCss"))return;var s=document.createElement("style");s.id="tyCss";s.textContent=CSS+CSS2;document.head.appendChild(s);}
function goalBox(){
  var c=G.cfg;
  if(c.goal==="time")return '<div class="ty-box'+(G.endAt-Date.now()<30000?" warn":"")+'"><small>Restzeit</small><b id="tyTime">'+clock(G.endAt-Date.now())+'</b></div>';
  var have=c.goal==="all"?G.sum:G.cash,pc=Math.min(100,Math.round(have/c.target*100));
  return '<div class="ty-box"><small>'+(c.goal==="all"?"Gemeinsam":"Ziel")+': '+cr(c.target)+'</small><b>'+pc+' %</b><div class="ty-bar"><i style="width:'+pc+'%"></i></div></div>';
}
function hud(){
  return '<div class="ty-hud"><div class="ty-box cash"><small>Kontostand</small><b>'+cr(G.cash)+'</b></div>'+
    '<div class="ty-box"><small>Nächste richtige Antwort</small><b>+'+cr(per())+'</b></div>'+
    '<div class="ty-box"><small>Serie</small><b>'+G.streak+'</b></div>'+goalBox()+
    (G.role!=="solo"?'<div class="ty-box"><small>Platz</small><b>'+(G.rank?G.rank+" von "+G.count:"–")+'</b></div>':'')+'</div>';
}
function fxLine(){
  var a=[];if(G.fx.dbl>0)a.push("Doppelschicht: noch "+G.fx.dbl);if(G.fx.shd)a.push("Backup aktiv");if(G.fx.dsc)a.push("Rabattcode aktiv");
  return '<div class="ty-fx">'+a.map(function(x){return "<span>"+x+"</span>";}).join("")+'</div>';
}
function playView(){
  if(G.state==="shop")return shopView();
  var x=G.cur,e=C.esc,L="ABCD",done=G.state==="done",ice=G.frozen>Date.now();
  return hud()+fxLine()+(G.lost?'<p class="ty-off">Die Verbindung zur Spielleitung ist unterbrochen. Du kannst weiterspielen, dein Stand wird nachgemeldet.</p>':'')+
    (G.note?'<p class="ty-note">'+G.note+'</p>':'')+
    (ice?'<div class="ty-ice" id="tyIce"><b>Eingefroren</b> von '+e(G.by)+': noch <span id="tyIceS">'+Math.ceil((G.frozen-Date.now())/1000)+'</span> Sekunden</div>':'')+
    '<div class="ty-card"><p class="ty-tag">'+e(x.lf+" · "+x.topic)+'</p><h3 class="ty-q" id="tyQ" tabindex="-1">'+(window.GWCQ||String)(e(x.q))+'</h3>'+
    '<div class="ty-as">'+x.o.map(function(o,i){return '<button type="button" class="ty-a'+(done?(i===x.a?" ok":i===G.sel?" no":" dim"):"")+'" data-i="'+i+'"'+(done||ice?" disabled":"")+'><i>'+L.charAt(i)+'</i><span>'+e(o)+'</span></button>';}).join("")+'</div>'+
    '<p class="ty-msg" id="tyMsg" aria-live="polite">'+G.msg+'</p>'+
    '<div class="ty-row">'+(done?'<button type="button" class="qs-btn pri big" id="tyNext">Weiter</button>':'')+
      '<button type="button" class="qs-btn big" id="tyShop">Shop'+(canBuy()?'<span class="ty-dot" title="Du kannst dir etwas leisten"></span>':'')+'</button>'+
      (G.role==="solo"?'<button type="button" class="qs-btn big" id="tyQuit">Spiel beenden</button>':'')+'</div></div>';
}
function shopView(){
  var h=hud()+fxLine()+'<h3 class="ty-h3">Ausbaustufen</h3><div class="ty-shop">';
  UP.forEach(function(u){
    var l=G.lv[u.k],c=upCost(u),pips="";for(var i=1;i<u.v.length;i++)pips+='<i'+(i<=l?' class="on"':'')+'></i>';
    h+='<div class="ty-it"><h4>'+u.n+'</h4><p>'+u.h+'</p><div class="ty-pips" aria-label="Stufe '+(l+1)+' von '+u.v.length+'">'+pips+'</div>'+
      '<p class="ty-v">Jetzt: <b>'+u.f(u.v[l])+'</b>'+(c!=null?' · danach: <b>'+u.f(u.v[l+1])+'</b>':'')+'</p>'+
      (c!=null?'<button type="button" class="qs-btn'+(c<=G.cash?" pri":"")+'" data-up="'+u.k+'"'+(c<=G.cash?"":" disabled")+'>Kaufen für '+cr(c)+'</button>':'<button type="button" class="qs-btn" disabled>Höchste Stufe</button>')+'</div>';
  });
  h+='</div><h3 class="ty-h3">Extras</h3><div class="ty-shop">';
  PW.forEach(function(p){
    if(p.live&&!sabotage())return;
    var c=pwCost(p),on=(p.k==="dbl"&&G.fx.dbl>0)||(p.k==="shd"&&G.fx.shd)||(p.k==="dsc"&&G.fx.dsc),alone=p.live&&G.count<2;
    h+='<div class="ty-it"><h4>'+p.n+'</h4><p>'+p.h+'</p><button type="button" class="qs-btn'+(!on&&!alone&&c<=G.cash?" pri":"")+'" data-pw="'+p.k+'"'+(on||alone||c>G.cash?" disabled":"")+'>'+(on?"Schon aktiv":alone?"Noch niemand zum Treffen":"Kaufen für "+cr(c))+'</button></div>';
  });
  return h+'</div><div class="ty-row"><button type="button" class="qs-btn pri big" id="tyBack">Zurück zur Frage</button></div>';
}
function lbHtml(list,meName,big){
  return '<ol class="ty-lb'+(big?" big":"")+'">'+list.map(function(r){return '<li'+(r[0]===meName?' class="me"':'')+'><span class="r">'+r[2]+'.</span><span class="n">'+esc(r[0])+'</span><span class="v">'+sc(r[1])+'</span></li>';}).join("")+'</ol>';
}
function reviewHtml(){
  var a=[];Object.keys(G.st).forEach(function(i){var s=G.st[i];if(s[1])a.push([+i,s[0],s[1]]);});a.sort(function(x,y){return y[2]-x[2];});
  if(!a.length)return "";
  return '<div class="qs-panel" style="text-align:left"><h3>Diese Fragen noch einmal ansehen</h3><div class="ty-tw"><table class="ty-t"><thead><tr><th>Frage</th><th>Richtige Antwort</th><th>Falsch</th></tr></thead><tbody>'+
    a.slice(0,12).map(function(r){var x=G.qs[r[0]];return '<tr><td>'+esc(x.q)+'</td><td>'+esc(x.o[x.a])+'</td><td class="n r">'+r[2]+'×</td></tr>';}).join("")+'</tbody></table></div></div>';
}
function endView(){
  var all=G.ok+G.no,pc=all?Math.round(G.ok/all*100):0,c=G.cfg,sec=Math.round((Date.now()-G.t0)/1000),t;
  if(isC()&&W&&W.summit)t="Gipfel erreicht!";
  else if(G.role==="solo")t=G.quit?"Spiel beendet":c.goal==="time"?"Zeit abgelaufen!":G.cash>=c.target?"Ziel erreicht!":"Spiel beendet";
  else t=c.goal==="all"?(G.sum>=c.target?"Gemeinsam geschafft!":"Spiel beendet"):G.rank===1?"Platz 1!":"Spiel beendet";
  return '<div class="ty-end ty-card"><h3>'+t+'</h3><div class="ty-big">'+sc(G.cash)+'</div>'+
    (G.role!=="solo"&&G.rank?'<p>Platz '+G.rank+' von '+G.count+(c.goal==="all"?' · gemeinsam '+cr(G.sum)+' von '+cr(c.target):'')+'</p>':'')+
    (isC()&&W&&W.summit?'<p>Gipfel erreicht nach '+clock(G.endSec*1000)+' Minuten.</p>':G.role==="solo"&&!isC()&&c.goal!=="time"&&G.cash>=c.target?'<p>Du hast '+cr(c.target)+' in '+clock(G.endSec*1000)+' Minuten erreicht.</p>':'')+
    '<p>'+G.ok+' richtig, '+G.no+' falsch ('+pc+' %) · längste Serie: '+G.best+'</p><p>'+esc(G.label||"")+'</p>'+
    (G.role!=="solo"&&G.board.length?'<div style="max-width:560px;margin:14px auto;text-align:left">'+lbHtml(G.board,G.name,true)+'</div>':'')+
    '<div class="ty-row">'+(G.role==="solo"?'<button type="button" class="qs-btn pri big" id="tyAgain">Nochmal spielen</button><button type="button" class="qs-btn big" id="tySetup">Andere Themen wählen</button>':
      G.role==="guest"?'<button type="button" class="qs-btn big" id="tySetup">Zur Auswahl</button>':'')+
    '<a class="qs-btn big" href="#quizzone">Zu den Quizshows</a></div></div>'+reviewHtml();
}
function lobbyView(){
  return '<div class="ty-card ty-end"><h3>Gleich geht es los</h3><p>Du bist dabei als <b style="color:#fff">'+esc(G.name)+'</b>. Die Spielleitung startet das Spiel.</p>'+
    '<p>'+(G.count?G.count+" im Spiel":"")+'</p><p>'+esc(G.label||"")+'</p><p>Spielziel: '+goalText(G.cfg)+'</p></div>';
}
function goalText(c){if(c.kind==="cl")return c.goal==="time"?c.min+" Minuten, wer am höchsten kommt, gewinnt":"Wettlauf: zuerst auf dem Gipfel ("+num(c.target)+" m)";return c.goal==="time"?c.min+" Minuten, die meisten Credits gewinnen":c.goal==="race"?"Wettlauf: zuerst "+cr(c.target):"Gemeinsames Ziel: zusammen "+cr(c.target);}
function draw(){
  if(isC()){drawC();return;}
  if(!C||!C.alive()||!G)return;
  var v=G.state==="lobby"?lobbyView():G.state==="end"?endView():playView();
  C.stage.innerHTML=G.role==="host"?hostView(v):v;
}
function finish(){
  if(!G||G.state==="end")return;
  G.endSec=Math.round((Date.now()-G.t0)/1000);if(W&&isC()){G.cash=Math.max(G.cash,W.metres());W.lock=true;}G.state="end";report();
  var pts=Math.round(G.cash);
  if(G.role==="solo"&&G.cfg.goal==="time"&&pts>0)C.record(pts,G.cfg.min,G.name);
  if(G.play&&G.ok&&window.GWRang)window.GWRang.game("qs",G.ok*10);
  if(G.role==="solo"||G.rank===1||(G.cfg.goal==="all"&&G.sum>=G.cfg.target)){C.sfx("win");C.confetti();}
  draw();
}

/* ---------- Spielleitung ---------- */
function newCode(){var s="";for(var i=0;i<5;i++)s+=ALPHA.charAt(Math.floor(Math.random()*ALPHA.length));return s;}
function link(){return location.href.split("#")[0]+"#qs-"+showId()+"?code="+H.code;}
function plist(){var a=[];H.players.forEach(function(p){a.push(p);});a.sort(function(x,y){return y.cash-x.cash||(x.ta||9e15)-(y.ta||9e15)||x.name.localeCompare(y.name);});return a;}
function boardOf(a){return a.map(function(p,i){return [p.name,Math.round(p.cash),i+1];});}
function tally(r){var q=r[0]|0;if(q<0||q>=H.n)return;var s=H.qst[q]||(H.qst[q]=[0,0]);s[r[1]?0:1]++;}
function uniq(n){var base=n,i=2,used={};H.players.forEach(function(p){used[p.name.toLowerCase()]=1;});while(used[n.toLowerCase()])n=base+(i++);return n;}
function cfgMsg(p){
  var c=H.cfg;return {t:"cfg",kind:c.kind,bd:c.board,rt:c.route,en:c.energy,cp:c.cp?1:0,pp:p.pos||null,n:p.name,ids:H.ids,tp:H.tp,lb:H.label,goal:c.goal,min:c.min,target:c.target,clean:c.clean?1:0,ph:H.phase,
    left:H.phase==="run"&&c.goal==="time"?Math.max(0,H.endAt-Date.now()):0,you:{c:Math.round(p.cash),o:p.ok,x:p.no,l:p.lv||[0,0,0,0]},rs:H.round};
}
function hostMsg(s,m){
  if(!H||!m||typeof m.t!=="string")return;
  if(m.t==="join"){
    var k=String(m.k||"").slice(0,40),n=String(m.n||"").replace(/[^A-Za-zÄÖÜäöüß0-9]/g,"").slice(0,20);if(!k||n.length<3)return;
    var p=H.players.get(k);
    if(!p){if(H.players.size>=80)return;p={tok:k,name:uniq(n),cash:H.cfg.start||0,ok:0,no:0,lv:[0,0,0,0]};H.players.set(k,p);}
    p.ses=s;s.p=p;p.seen=Date.now();NET.send(s,cfgMsg(p));hostDraw();return;
  }
  var q=s.p;if(!q)return;q.seen=Date.now();
  if(m.t==="st"){
    if(H.phase!=="run"&&H.phase!=="end")return;
    q.cash=Math.max(0,+m.c||0);q.ok=m.o|0;q.no=m.x|0;
    if(isC()){q.cash=Math.min(q.cash,H.topM);if(Array.isArray(m.p))q.pos=[+m.p[0]||0,+m.p[1]||0];if(q.cash>=H.topM&&!q.ta)q.ta=Date.now();}if(Array.isArray(m.l))q.lv=m.l.slice(0,4).map(function(v){return v|0;});
    if(Array.isArray(m.r)&&H.phase==="run")m.r.slice(0,40).forEach(function(r){if(Array.isArray(r))tally(r);});
  }else if(m.t==="pw"&&H.phase==="run"&&!H.cfg.clean)hit(m.k,q);
}
function hit(k,from){
  if(k!=="ice"&&k!=="tax")return;
  var a=plist().filter(function(p){return p!==from;});if(!a.length)return;var t=a[0];
  if(t===H.me)struck(k,from.name);else if(t.ses)NET.send(t.ses,{t:"hit",k:k,from:from.name});
}
function broadcast(end){
  var a=plist(),b=boardOf(a),top=b.slice(0,8),sum=0;a.forEach(function(p){sum+=p.cash;});H.sum=sum;
  var left=H.cfg.goal==="time"?Math.max(0,H.endAt-Date.now()):0,gh=null;
  if(isC()){gh=a.slice(0,24).filter(function(p){return p.pos;}).map(function(p){return [p.name,p.pos[0],p.pos[1]];});if(W)W.setGhosts(gh.filter(function(g){return !H.me||g[0]!==H.me.name;}));}
  a.forEach(function(p,i){
    if(!p.ses)return;var mine=i<8?top:top.concat([b[i]]);
    NET.send(p.ses,{t:end?"end":"board",b:end?b.slice(0,20).concat(i<20?[]:[b[i]]):mine,r:i+1,n:a.length,left:left,sum:Math.round(sum),ph:H.phase,rs:H.round,g:gh&&!end?gh:undefined});
  });
  if(H.me&&G){var i=a.indexOf(H.me);G.board=end?b.slice(0,20):top;G.rank=i+1;G.count=a.length;G.sum=sum;}
}
function hostStart(){
  if(!H||H.phase!=="lobby")return;if(!H.players.size)return;
  H.phase="run";H.endAt=H.cfg.goal==="time"?Date.now()+H.cfg.min*60000:0;H.t0=Date.now();
  H.players.forEach(function(p){if(p.ses)NET.send(p.ses,cfgMsg(p));});
  if(H.me){G.count=H.players.size;go(H.cfg.min*60000);}
  broadcast();hostDraw();
}
function hostEnd(){
  if(!H||H.phase!=="run")return;H.phase="end";H.secs=Math.round((Date.now()-H.t0)/1000);broadcast(true);
  if(H.me&&G&&G.state!=="end")finish();else{C.sfx("win");C.confetti();}
  hostDraw();
  /* letzte Meldungen kommen noch an: zweimal nachsenden */
  setTimeout(function(){if(H&&H.phase==="end"){broadcast(true);hostDraw();}},2500);
}
function hostAgain(){
  if(!H||H.phase!=="end")return;H.phase="lobby";H.round++;H.qst={};
  H.players.forEach(function(p){p.cash=H.cfg.start||0;p.ok=0;p.no=0;p.lv=[0,0,0,0];p.pos=null;p.ta=0;});killW();
  if(H.me){var n=G.name,l=G.label;newGame("host",H.cfg,H.qs,n);G.label=l;}
  H.players.forEach(function(p){if(p.ses)NET.send(p.ses,cfgMsg(p));});hostDraw();
}
function hostCheck(){
  if(!H||H.phase!=="run")return;var c=H.cfg,a=plist();
  if(c.goal==="time"){if(Date.now()>=H.endAt)hostEnd();}
  else if(c.goal==="race"){if(a.length&&a[0].cash>=c.target)hostEnd();}
  else{var s=0;a.forEach(function(p){s+=p.cash;});if(s>=c.target)hostEnd();}
}
function hardHtml(n){
  var a=[];Object.keys(H.qst).forEach(function(i){var s=H.qst[i],t=s[0]+s[1];if(t)a.push([+i,s[0],s[1],s[0]/t]);});
  a.sort(function(x,y){return x[3]-y[3]||y[2]-x[2];});if(!a.length)return '<p class="hint">Noch keine Antworten.</p>';
  return '<div class="ty-tw"><table class="ty-t"><thead><tr><th>Frage</th><th>Richtige Antwort</th><th>Richtig</th><th>Falsch</th><th>Quote</th></tr></thead><tbody>'+
    a.slice(0,n).map(function(r){var x=H.qs[r[0]];return '<tr><td>'+esc(x.q)+'</td><td>'+esc(x.o[x.a])+'</td><td class="n g">'+r[1]+'</td><td class="n r">'+r[2]+'</td><td class="n">'+Math.round(r[3]*100)+' %</td></tr>';}).join("")+'</tbody></table></div>';
}
function playersHtml(){
  return '<div class="ty-tw"><table class="ty-t"><thead><tr><th>Platz</th><th>Spielname</th><th>'+(isC()?"Höhe":"Credits")+'</th><th>Richtig</th><th>Falsch</th><th>Quote</th></tr></thead><tbody>'+
    plist().map(function(p,i){var t=p.ok+p.no;return '<tr><td>'+(i+1)+'.</td><td>'+esc(p.name)+'</td><td class="n">'+sc(p.cash)+'</td><td class="n g">'+p.ok+'</td><td class="n r">'+p.no+'</td><td class="n">'+(t?Math.round(p.ok/t*100)+" %":"–")+'</td></tr>';}).join("")+'</tbody></table></div>';
}
function csv(){
  var q=function(x){return '"'+String(x).replace(/"/g,'""')+'"';},L=[(isC()?"Gipfelsturm;":"IT-Tycoon;")+q(H.label),"Datum;"+q(new Date().toLocaleString("de-DE")),"","Platz;Spielname;"+(isC()?"Meter":"Credits")+";Richtig;Falsch;Quote"];
  plist().forEach(function(p,i){var t=p.ok+p.no;L.push([i+1,q(p.name),Math.round(p.cash),p.ok,p.no,t?Math.round(p.ok/t*100)+" %":""].join(";"));});
  L.push("","Frage;Richtige Antwort;Thema;Richtig;Falsch;Quote");
  var a=[];Object.keys(H.qst).forEach(function(i){var s=H.qst[i],t=s[0]+s[1];if(t)a.push([+i,s[0],s[1],s[0]/t]);});a.sort(function(x,y){return x[3]-y[3];});
  a.forEach(function(r){var x=H.qs[r[0]];L.push([q(x.q),q(x.o[x.a]),q(x.lf+" · "+x.topic),r[1],r[2],Math.round(r[3]*100)+" %"].join(";"));});
  try{var b=new Blob(["\ufeff"+L.join("\r\n")],{type:"text/csv;charset=utf-8"}),u=URL.createObjectURL(b),l=document.createElement("a");l.href=u;l.download=(isC()?"gipfelsturm":"it-tycoon")+"-bericht.csv";document.body.appendChild(l);l.click();l.remove();setTimeout(function(){URL.revokeObjectURL(u);},3000);}catch(e){}
}
function hostTop(){
  var c=H.cfg,ph=H.phase,n=H.players.size,st=H.up?"":'<p class="ty-off">Verbindung wird aufgebaut …</p>';
  if(ph==="lobby")return st+'<div class="ty-code"><div><p>Spielcode</p><div class="c">'+H.code+'</div></div><div style="flex:1;min-width:220px"><p>Beitreten: Quizshows → '+(isC()?"Gipfelsturm":"IT-Tycoon")+' → „Live-Spiel beitreten“, oder direkt über diesen Link:</p><code id="tyLink">'+esc(link())+'</code>'+
      '<div class="ty-row" style="margin-top:8px"><button type="button" class="qs-btn" id="tyCopy">Link kopieren</button></div></div></div>'+
    '<div class="qs-panel"><h3>'+n+' im Spiel</h3>'+(n?'<ul class="ty-pl">'+plist().map(function(p){return "<li>"+esc(p.name)+"</li>";}).join("")+'</ul>':'<p>Noch niemand. Der Code gilt, solange diese Seite offen bleibt.</p>')+
    '<p style="margin-top:10px">'+esc(H.label)+' · '+goalText(c)+(isC()?' · '+esc(window.GWClimb.boardOf(c.board).n)+', Route '+(c.route+1):' · Sabotage-Extras: '+(c.clean?"aus":"an"))+'</p>'+
    '<div class="ty-row"><button type="button" class="qs-btn pri big" id="tyGo"'+(n?"":" disabled")+'>Spiel starten</button></div></div>';
  var sum=0;H.players.forEach(function(p){sum+=p.cash;});
  var info=ph==="end"?"Beendet":c.goal==="time"?'<span id="tyHT">'+clock(H.endAt-Date.now())+'</span>':c.goal==="race"?"Ziel: "+sc(c.target):cr(sum)+" von "+cr(c.target);
  return st+'<div class="ty-code sm"><div class="c">'+H.code+'</div><div style="flex:1"><p style="margin:0;font-size:17px;color:#fff">'+info+' · '+n+' im Spiel</p></div>'+
    (ph==="run"?'<button type="button" class="qs-btn" id="tyStop">Spiel beenden</button>':'<button type="button" class="qs-btn pri" id="tyRe">Neue Runde</button><button type="button" class="qs-btn" id="tyCsv">Bericht als CSV speichern</button>')+'</div>';
}
function hostView(inner){
  var ph=H.phase,h=hostTop();
  if(ph==="lobby")return h;
  if(H.me&&ph==="run")return h+inner+'<div class="qs-panel"><h3>Rangliste</h3>'+lbHtml(boardOf(plist()).slice(0,8),H.me.name)+'</div>';
  if(ph==="run")return h+'<div class="qs-panel"><h3>Rangliste</h3>'+lbHtml(boardOf(plist()).slice(0,12),"",true)+'</div><div class="qs-panel"><h3>Schwierigste Fragen bisher</h3>'+hardHtml(5)+'</div>';
  return h+(H.me?inner:'<div class="ty-card ty-end"><h3>'+(H.cfg.goal==="all"?(H.sum>=H.cfg.target?"Gemeinsam geschafft!":"Spiel beendet"):"Siegerehrung")+'</h3><div style="max-width:620px;margin:10px auto;text-align:left">'+lbHtml(boardOf(plist()).slice(0,3),"",true)+'</div></div>')+
    '<div class="qs-panel"><h3>Alle Ergebnisse</h3>'+playersHtml()+'</div><div class="qs-panel"><h3>Fragen nach Trefferquote (schwierigste zuerst)</h3>'+hardHtml(60)+'</div>';
}
/* Die Spielleitung zeichnet nur neu, wenn gerade niemand im Shop oder mitten in einer Frage tippt: sonst nur die Zahlen */
function hostDraw(){if(!H||!C||!C.alive())return;if(isC()){drawC();return;}if(H.me&&G){draw();return;}C.stage.innerHTML=hostView("");}

/* ---------- Takt (alle 500 ms) ---------- */
function tick(){
  if(!C||!C.alive()){stop();return;}
  var now=Date.now(),e;
  if(NET&&NET.tick)try{NET.tick();}catch(x){}
  if(H){
    hostCheck();
    if(H&&(H.phase==="run")&&now-(H.lastB||0)>(isC()?1200:2000)){H.lastB=now;if(H.me&&G)report();broadcast();if(isC())softC();else if(!(H.me&&G&&(G.state==="shop"||G.state==="pick"||G.state==="done")))hostDraw();else softHud();}
    e=$("tyHT");if(e&&H)e.textContent=clock(H.endAt-now);
  }
  if(!G)return;
  if(G.role==="guest"&&NET){var lost=!NET.ok;if(lost!==G.lost&&G.state!=="end"){G.lost=lost;if(G.state==="lobby")draw();}
    if(G.pend.length&&now-(G.lastR||0)>5000){G.lastR=now;report();}}
  if(isC()&&G.role==="guest"&&G.state!=="lobby"&&G.state!=="end"&&now-(G.lastP||0)>1000){G.lastP=now;report();}
  if(G.state==="pick"||G.state==="done"||G.state==="shop"||G.state==="move"){
    if(G.frozen){if(G.frozen<=now){G.frozen=0;draw();}else{e=$("tyIceS");if(e)e.textContent=Math.ceil((G.frozen-now)/1000);}}
    if(G.cfg.goal==="time"){e=$("tyTime");if(e)e.textContent=clock(G.endAt-now);
      if(now>=G.endAt&&G.role!=="host"&&(G.role==="solo"||now>=G.endAt+8000||G.lost))finish();}
  }
}
/* Rangplatz und Balken auffrischen, ohne die Frage neu zu zeichnen */
function softHud(){if(isC()){softC();return;}var h=C&&C.stage.querySelector(".ty-hud");if(h&&G){var d=document.createElement("div");d.innerHTML=hud();h.innerHTML=d.firstChild.innerHTML;}}
function startTick(){stopTick();if(window.TCNet&&window.TCNet.ticker)tickOff=window.TCNet.ticker(tick);else{var i=setInterval(tick,500);tickOff=function(){clearInterval(i);};}}
function stopTick(){if(tickOff){try{tickOff();}catch(e){}tickOff=null;}}

/* ---------- Verbindung ---------- */
function loadNet(){
  if(window.TCNet)return Promise.resolve();
  if(!netLib)netLib=new Promise(function(ok,no){window.TC_BASE="../tech-term-cards/";var s=document.createElement("script");s.src="../tech-term-cards/net.js";s.onload=function(){window.TCNet?ok():no();};s.onerror=function(){netLib=null;no();};document.head.appendChild(s);});
  return netLib;
}
function fail(t){if(C&&C.alive())C.stage.innerHTML='<div class="ty-card ty-end"><h3>Das hat nicht geklappt</h3><p>'+t+'</p><div class="ty-row"><button type="button" class="qs-btn pri big" id="tySetup">Zurück zur Auswahl</button></div></div>';}
function hostOpen(qs,opt,name){
  var ids=[];qs.forEach(function(x){if(ids.indexOf(x.lf)<0)ids.push(x.lf);});
  var tp=qs.src&&qs.src.lf!=="*"?qs.src.t||"":"",label=qs.label||"";
  C.stage.innerHTML='<p class="hint">Das Live-Spiel wird eröffnet …</p>';
  Promise.all([loadNet(),loadIds(ids,tp)]).then(function(r){
    if(!C||!C.alive())return;var list=r[1];if(list.length<4){fail("Die Fragen konnten nicht geladen werden.");return;}
    var cfg={kind:KIND,goal:opt.goal,min:opt.min,target:opt.target,clean:opt.clean,start:0,board:opt.board,route:opt.route,energy:opt.energy,cp:opt.cp};
    if(KIND==="cl"){cfg.clean=true;if(cfg.goal==="all")cfg.goal="time";cfg.target=window.GWClimb.topOf(cfg.board,cfg.route);}
    H={topM:cfg.target,code:newCode(),players:new Map(),phase:"lobby",cfg:cfg,qs:list,n:list.length,ids:ids,tp:tp,label:label,qst:{},round:1,up:false,me:null,sum:0};
    if(opt.play){newGame("host",cfg,list,name);G.label=label;H.me={tok:"host",name:name,cash:0,ok:0,no:0,lv:[0,0,0,0],ses:null};H.players.set("host",H.me);}
    NET=new window.TCNet.Host("TYCOON-"+H.code,{state:function(up){if(H){H.up=up;if(H.phase==="lobby")hostDraw();}},msg:hostMsg});
    startTick();hostDraw();
  }).catch(function(){fail("Die Live-Verbindung konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.");});
}
function guestOpen(code,name){
  C.stage.innerHTML='<div class="ty-card ty-end"><h3>Verbinde mit Spiel '+esc(code)+' …</h3><p id="tyWait">Einen Moment bitte.</p><div class="ty-row"><button type="button" class="qs-btn big" id="tySetup">Abbrechen</button></div></div>';
  var t0=Date.now(),round=0,busy=false;
  loadNet().then(function(){
    if(!C||!C.alive())return;
    NET=new window.TCNet.Guest("TYCOON-"+code,{
      open:function(){if(NET)NET.send({t:"join",n:name,k:tok()});},
      msg:function(m){
        if(!C||!C.alive()||!m)return;
        if(m.t==="cfg"){
          if(busy)return;
          if(G&&G.role==="guest"&&m.rs===round){if(G.state==="lobby"&&m.ph==="run"){G.count=G.count||1;go(m.left);}return;}
          if((m.kind||"ty")!==KIND){var o=m.kind==="cl"?["gipfel","Gipfelsturm"]:["tycoon","IT-Tycoon"];stop();C.stage.innerHTML='<div class="ty-card ty-end"><h3>Dieser Code gehört zu „'+o[1]+'“</h3><p>Öffne das Spiel dort und tritt mit demselben Code bei.</p><div class="ty-row"><a class="qs-btn pri big" href="#qs-'+o[0]+'?code='+esc(code)+'">Zu '+o[1]+'</a></div></div>';return;}
          busy=true;
          loadIds((m.ids||[]).map(String).slice(0,8),String(m.tp||"")).then(function(list){
            busy=false;if(!C||!C.alive()||!NET)return;
            if(list.length<4){fail("Die Fragen dieses Spiels konnten nicht geladen werden.");return;}
            round=m.rs;var cfg={kind:KIND,goal:m.goal==="race"||m.goal==="all"?m.goal:"time",min:+m.min||8,target:+m.target||100000,clean:!!m.clean,start:0,board:String(m.bd||""),route:m.rt|0,energy:+m.en||1000,cp:!!m.cp};
            killW();newGame("guest",cfg,list,String(m.n||name));G.label=String(m.lb||"");restore(m.you);G.pp=Array.isArray(m.pp)?m.pp:null;
            if(m.ph==="run")go(m.left);else if(m.ph==="end"){G.state="end";G.t0=Date.now();G.endSec=0;draw();}else draw();
          });return;
        }
        if(!G||G.role!=="guest")return;
        if(m.t==="board"||m.t==="end"){
          if(m.rs!==round)return;
          G.board=Array.isArray(m.b)?m.b:[];G.rank=m.r|0;G.count=m.n|0;G.sum=+m.sum||0;
          if(W&&Array.isArray(m.g))W.setGhosts(m.g.filter(function(g){return Array.isArray(g)&&g[0]!==G.name;}));
          if(G.cfg.goal==="time"&&m.left>0&&G.endAt)G.endAt=Date.now()+m.left;
          if(m.t==="end"){if(G.state!=="end"&&G.state!=="lobby")finish();else if(G.state==="end")draw();else{G.state="end";G.t0=Date.now();draw();}}
          else if(G.state==="lobby"&&m.ph==="run")go(m.left);
          else if(G.state==="lobby")draw();else softHud();
        }else if(m.t==="hit")struck(m.k,String(m.from||"Jemand").slice(0,20));
      }
    });
    startTick();
    var w=setInterval(function(){
      if(!C||!C.alive()||G||!NET){clearInterval(w);return;}
      var p=$("tyWait");if(p&&Date.now()-t0>12000)p.innerHTML="Noch keine Antwort. Stimmt der Code <b>"+esc(code)+"</b>? Das Spiel muss bei der Spielleitung geöffnet sein. Es wird weiter versucht.";
    },2000);
  }).catch(function(){fail("Die Live-Verbindung konnte nicht geladen werden. Prüfe deine Internetverbindung und versuche es noch einmal.");});
}

/* ---------- Gipfelsturm: Ansicht um die Spielwelt (qs-climb.js) ---------- */
var CSS2='.cl-wrap{position:relative;height:min(76vh,780px);min-height:430px;border-radius:18px;overflow:hidden;border:1px solid var(--line);background:#02060c;margin:0 0 14px;user-select:none;-webkit-user-select:none}'+
'#qsApp.qs-full .cl-wrap{height:calc(100vh - 120px)}.cl-wrap canvas{display:block;width:100%;height:100%}'+
'.cl-hud{position:absolute;top:10px;left:10px;right:10px;display:flex;flex-wrap:wrap;gap:8px;pointer-events:none}'+
'.cl-b{padding:7px 12px;border-radius:12px;background:rgba(4,12,20,.66);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;min-width:86px}'+
'.cl-b small{display:block;font-size:12px;color:rgba(255,255,255,.72)}.cl-b b{font:700 21px/1.1 var(--display)}.cl-b i{font-style:normal;font-size:12px;color:rgba(255,255,255,.72);margin-left:5px}'+
'.cl-b.en b{color:#FFD45C}.cl-b.low{border-color:#FF8A7A}.cl-b.low b{color:#FF8A7A}.cl-b.note{flex-basis:100%;min-width:0;font-size:15px;border-color:#FFD45C}'+
'.cl-act{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;pointer-events:none}.cl-act .qs-btn{pointer-events:auto;box-shadow:0 8px 30px rgba(0,0,0,.5)}'+
'.cl-act .qs-btn.pulse{animation:clP 1.1s ease-in-out infinite}@keyframes clP{50%{transform:scale(1.06);box-shadow:0 0 0 8px rgba(255,212,92,.25)}}'+
'.cl-act kbd{margin-left:8px;padding:1px 7px;border-radius:6px;background:rgba(0,0,0,.25);font:600 13px var(--body)}'+
'.cl-ov{position:absolute;inset:0;display:flex;align-items:flex-start;justify-content:center;padding:74px 12px 14px;background:rgba(3,8,14,.66);overflow:auto;user-select:text;-webkit-user-select:text}.cl-ov:empty{display:none}'+
'.cl-ov>div{width:min(100%,880px);margin:auto 0}.cl-ov .ty-card{margin:0;background:color-mix(in srgb,var(--surface) 94%,transparent);box-shadow:0 20px 60px rgba(0,0,0,.55)}'+
'.cl-pad{position:absolute;left:12px;right:12px;bottom:14px;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}.cl-pad div{display:flex;gap:10px}'+
'.cl-pad button{pointer-events:auto;touch-action:none;width:64px;height:64px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(4,12,20,.55);color:#fff;font-size:24px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}'+
'.cl-pad button:active{background:var(--k);color:#000}@media (hover:hover) and (pointer:fine){.cl-pad{display:none}}@media (hover:none){.cl-act{bottom:20px}.cl-act kbd,.cl-long{display:none}}'+
'.cl-pick{grid-column:1/-1;border:0;padding:0;margin:0;min-width:0}.cl-pick legend{padding:0;margin:0 0 6px;font:500 14px var(--body);color:var(--muted)}'+
'.cl-boards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}'+
'.cl-bd{position:relative;display:block;border-radius:12px;overflow:hidden;border:2px solid var(--line);background:var(--bg);cursor:pointer}.cl-bd input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}'+
'.cl-bd img,.cl-bd .cl-rnd{display:block;width:100%;aspect-ratio:16/9;height:auto;object-fit:cover}.cl-bd .cl-rnd{display:grid;place-items:center;font:700 44px var(--display);color:var(--k);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--k) 30%,transparent),transparent 70%)}'+
'.cl-bd b{display:block;padding:6px 9px 0;font:600 14.5px var(--display);color:#fff}.cl-bd span{display:block;padding:1px 9px 8px;font-size:12.5px;color:var(--muted);line-height:1.3}'+
'.cl-bd:has(input:checked){border-color:var(--k);box-shadow:0 0 0 2px var(--k)}.cl-bd:has(input:focus-visible){outline:2px solid #fff;outline-offset:2px}.cl-bd:hover{border-color:var(--k)}';
function ensureC(){
  var st=C.stage,cfg=(G||H).cfg;if($("clWrap")&&W)return;
  st.innerHTML='<div id="clTop"></div><div class="cl-wrap" id="clWrap"><canvas id="clCv" role="img" aria-label="Spielwelt"></canvas><div class="cl-hud" id="clHud"></div><div class="cl-act" id="clAct"></div>'+
    '<div class="cl-pad" id="clPad"'+(G&&G.play?'':' hidden')+'><div><button type="button" data-pad="l" aria-label="Nach links">◀</button><button type="button" data-pad="r" aria-label="Nach rechts">▶</button></div><button type="button" data-pad="j" aria-label="Springen">▲</button></div>'+
    '<div class="cl-ov" id="clOv"></div></div><div id="clBelow"></div>';
  killW();
  W=window.GWClimb.create($("clCv"),{board:cfg.board,route:cfg.route,cp:cfg.cp,name:G?G.name:"",energy:0});W.lock=true;
  if(!G)W.follow="top";else{if(G.pp){W.place(G.pp[0],G.pp[1]);G.pp=null;}W.onSummit=summit;W.onFrame=frameC;W.onJump=function(){C.sfx("pick");};}
}
function hudC(){
  var c=(G||H).cfg,h='';
  if(G){var m=W?Math.max(G.cash,W.metres()):G.cash,e=W?Math.floor(W.energy):0;G.hm=m;G.he=e;
    h+='<div class="cl-b"><small>Höhe</small><b id="clH">'+num(m)+' m</b><i>von '+num(c.target)+' m</i></div><div class="cl-b en'+(e<1&&G.state==="move"?" low":"")+'" id="clEB"><small>Energie</small><b id="clE">'+num(e)+'</b></div>';
    if(G.role!=="solo")h+='<div class="cl-b"><small>Platz</small><b>'+(G.rank?G.rank+" von "+G.count:"–")+'</b></div>';}
  if(c.goal==="time"&&(G?G.endAt:H.phase==="run"))h+='<div class="cl-b"><small>Restzeit</small><b id="tyTime">'+clock((G?G.endAt:H.endAt)-Date.now())+'</b></div>';
  if(G&&G.lost)h+='<div class="cl-b note">Die Verbindung zur Spielleitung ist unterbrochen. Du kannst weiterklettern, dein Stand wird nachgemeldet.</div>';
  if(G&&G.note&&G.state==="move")h+='<div class="cl-b note">'+G.note+'</div>';
  return h;
}
function qCard(){
  var x=G.cur,e=C.esc,L="ABCD",done=G.state==="done";
  return '<div><div class="ty-card"><p class="ty-tag">'+e(x.lf+" · "+x.topic)+'</p><h3 class="ty-q" id="tyQ" tabindex="-1">'+(window.GWCQ||String)(e(x.q))+'</h3>'+
    '<div class="ty-as">'+x.o.map(function(o,i){return '<button type="button" class="ty-a'+(done?(i===x.a?" ok":i===G.sel?" no":" dim"):"")+'" data-i="'+i+'"'+(done?" disabled":"")+'><i>'+L.charAt(i)+'</i><span>'+e(o)+'</span></button>';}).join("")+'</div>'+
    '<p class="ty-msg" id="tyMsg" aria-live="polite">'+G.msg+'</p>'+
    (done?'<div class="ty-row"><button type="button" class="qs-btn pri big" id="clBack">Zurück ins Spiel</button><button type="button" class="qs-btn big" id="tyNext">Nächste Frage</button></div>':'')+'</div></div>';
}
function belowC(){
  if(H){
    if(H.phase==="run")return '<div class="qs-panel"><h3>Rangliste</h3>'+lbHtml(boardOf(plist()).slice(0,H.me?8:12),H.me?H.me.name:"",!H.me)+'</div>'+(H.me?'':'<div class="qs-panel"><h3>Schwierigste Fragen bisher</h3>'+hardHtml(5)+'</div>');
    if(H.phase==="end")return '<div class="qs-panel"><h3>Alle Ergebnisse</h3>'+playersHtml()+'</div><div class="qs-panel"><h3>Fragen nach Trefferquote (schwierigste zuerst)</h3>'+hardHtml(60)+'</div>';
    return "";
  }
  return G&&G.state==="end"?reviewHtml():"";
}
function drawC(){
  if(!C||!C.alive()||!(G||H))return;
  ensureC();
  var ov="",act="";
  if(G){
    if(G.state==="lobby")ov=G.role==="host"?"":'<div>'+lobbyView()+'</div>';
    else if(G.state==="pick"||G.state==="done")ov=qCard();
    else if(G.state==="end")ov='<div>'+endView()+'</div>';
    else act='<button type="button" class="qs-btn pri big'+(W&&W.energy<1?" pulse":"")+'" id="clAsk">Frage<span class="cl-long"> beantworten</span><kbd>F</kbd></button>';
  }else if(H.phase==="end")ov='<div><div class="ty-card ty-end"><h3>Siegerehrung</h3><div style="max-width:620px;margin:10px auto;text-align:left">'+lbHtml(boardOf(plist()).slice(0,3),"",true)+'</div></div></div>';
  $("clTop").innerHTML=H?hostTop():"";$("clHud").innerHTML=hudC();$("clAct").innerHTML=act;$("clOv").innerHTML=ov;$("clBelow").innerHTML=belowC();
  if(W&&G)W.lock=G.state!=="move";
}
function softC(){if(!C||!C.alive()||!$("clHud"))return;$("clHud").innerHTML=hudC();if(H&&H.phase==="run")$("clBelow").innerHTML=belowC();}
/* läuft bei jedem Bild: nur Zahlen austauschen, wenn sie sich geändert haben */
function frameC(){
  if(!G||!W||G.state!=="move")return;
  var m=Math.max(G.cash,W.metres()),e=Math.floor(W.energy),x;
  if(m!==G.hm){G.hm=m;G.cash=m;x=$("clH");if(x)x.textContent=num(m)+" m";}
  if(e!==G.he){var was=G.he;G.he=e;x=$("clE");if(x)x.textContent=num(e);if((e<1)!==(was<1)){x=$("clEB");if(x)x.classList.toggle("low",e<1);x=$("clAsk");if(x)x.classList.toggle("pulse",e<1);}}
}
function summit(){
  if(!G||!W)return;G.cash=W.metres();report();
  if(G.role==="solo"){finish();return;}
  C.sfx("win");C.confetti();G.note="Gipfel erreicht! Dein Platz ist gesichert.";if(G.role==="host")hostCheck();if(G&&G.state!=="end")draw();
}
function ask(){if(G&&W&&isC()&&G.play&&G.state==="move")nextQ();}
function pad(ev){
  if(!W||!ev.target.closest)return;var b=ev.target.closest("#clPad button");
  if(ev.type==="pointerdown"){if(!b)return;ev.preventDefault();var k=b.getAttribute("data-pad");W.in[k]=1;try{b.setPointerCapture(ev.pointerId);}catch(e){}}
  else if(b){var k2=b.getAttribute("data-pad");if(k2!=="j")W.in[k2]=0;}
}
["pointerdown","pointerup","pointercancel"].forEach(function(n){document.addEventListener(n,pad);});

/* ---------- Bedienung ---------- */
function onClick(ev){
  if(!C||!C.alive()||!ev.target.closest)return;
  var r=ev.target.closest("#tyRoll");
  if(r){var n=rnd(NA)+rnd(NZ);sput("tyName",n);var b=$("tyName");if(b)b.textContent=n;return;}
  var t=ev.target.closest("#qsStage button");if(!t)return;
  if(t.classList.contains("ty-a"))answer(+t.getAttribute("data-i"));
  else if(t.id==="tyNext"){if(G&&G.state==="done"){G.note="";nextQ();}}
  else if(t.id==="clAsk")ask();
  else if(t.id==="clBack"){if(G&&G.state==="done"&&isC()){G.state="move";if(W)W.lock=false;draw();}}
  else if(t.id==="tyShop"){if(G&&(G.state==="pick"||G.state==="done")){G.back=G.state;G.state="shop";draw();}}
  else if(t.id==="tyBack"){if(G&&G.state==="shop"){G.state=G.back||"pick";draw();}}
  else if(t.getAttribute("data-up")){if(G&&G.state==="shop")buyUp(t.getAttribute("data-up"));}
  else if(t.getAttribute("data-pw")){if(G&&G.state==="shop")buyPw(t.getAttribute("data-pw"));}
  else if(t.id==="tyQuit"){if(G&&G.role==="solo"){G.quit=true;finish();}}
  else if(t.id==="tyAgain"){var c=C;stop();c.again();}
  else if(t.id==="tySetup"){var c2=C;stop();c2.setup();}
  else if(t.id==="tyGo")hostStart();
  else if(t.id==="tyStop")hostEnd();
  else if(t.id==="tyRe")hostAgain();
  else if(t.id==="tyCsv")csv();
  else if(t.id==="tyCopy"){try{navigator.clipboard.writeText(link()).then(function(){t.textContent="Kopiert";},function(){});}catch(e){}}
}
function onKey(ev){
  if(!G||!C||!C.alive()||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="SELECT"||tg==="TEXTAREA")return;
  var k=ev.key.toLowerCase(),i="abcd".indexOf(k);if(i<0)i="1234".indexOf(k);
  if(G.state==="move"){if(k==="f"||k==="e"||k==="enter"){ev.preventDefault();ask();}return;}
  if(k==="escape"&&G.state==="done"&&isC()){G.state="move";if(W)W.lock=false;draw();return;}
  if(k.length===1&&i>-1&&G.state==="pick"){ev.preventDefault();answer(i);}
  else if(k==="enter"&&G.state==="done"&&!(ev.target&&ev.target.closest&&ev.target.closest("button,a"))){ev.preventDefault();var b=$("tyNext");if(b)b.click();}
}
function killW(){if(W){try{W.destroy();}catch(e){}W=null;}}
function stop(){stopTick();killW();if(NET){try{NET.close();}catch(e){}NET=null;}G=null;H=null;}
function start(ctx,qs,opt){
  stop();css();C=ctx;KIND=opt.kind==="cl"?"cl":"ty";
  var name=myName().n;
  if(opt.mode==="join"){
    if(!/^[A-Z0-9]{5}$/.test(opt.code)){C.stage.innerHTML="";fail("Bitte gib den Spielcode ein: fünf Zeichen, die dir die Spielleitung zeigt.");return;}
    guestOpen(opt.code,name);return;
  }
  if(opt.mode==="host"){hostOpen(qs,opt,name);return;}
  var goal=opt.goal==="all"?"race":opt.goal,cfg={kind:KIND,goal:goal,min:opt.min,target:opt.target,clean:true,start:0,board:opt.board,route:opt.route,energy:opt.energy,cp:opt.cp};
  if(KIND==="cl")cfg.target=window.GWClimb.topOf(cfg.board,cfg.route);
  newGame("solo",cfg,qs,name);G.label=qs.label||"";
  startTick();go(0);
}
document.addEventListener("click",onClick);
document.addEventListener("keydown",onKey);
function optsFor(kind,s){
  var cl=kind==="cl",code=hashCode(),mode=code?"join":["solo","host","join"].indexOf(s.tyMode)>-1?s.tyMode:"solo",gk=cl?s.gpGoal:s.tyGoal,goal=(cl?["time","race"]:["time","race","all"]).indexOf(gk)>-1?gk:"time",
      mk=cl?s.gpMin:s.tyMin,min=MINS.indexOf(mk)>-1?mk:8,tg=TARGETS.indexOf(s.tyTarget)>-1?s.tyTarget:100000,me=myName(),h;
  var sel=function(id,cls,label,list,cur){return '<label class="qs-f '+cls+'">'+label+'<select id="'+id+'">'+list.map(function(o){return '<option value="'+o[0]+'"'+(String(o[0])===String(cur)?" selected":"")+'>'+o[1]+'</option>';}).join("")+'</select></label>';};
  h=sel("tyMode","","Spielart",[["solo","Allein spielen"],["host","Live-Spiel eröffnen (Spielcode für die Gruppe)"],["join","Live-Spiel beitreten (Spielcode eingeben)"]],mode)+
    '<label class="qs-f ty-j">Spielcode<input id="tyCode" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="'+esc(code||(typeof s.tyCode==="string"?s.tyCode:""))+'"></label>';
  if(cl){
    var K=window.GWClimb,bd=typeof s.gpBoard==="string"?s.gpBoard:K.BOARDS[0].id,rt=s.gpRoute==="?"?"?":Math.max(0,Math.min(K.ROUTES-1,s.gpRoute|0)),en=[500,1000,2000].indexOf(s.gpEn)>-1?s.gpEn:1000,routes=[];
    if(bd!=="?"&&K.boardOf(bd).id!==bd)bd=K.BOARDS[0].id;
    for(var i=0;i<K.ROUTES;i++)routes.push([i,"Route "+(i+1)]);routes.push(["?","Zufällige Route"]);
    h+=sel("tyGoal","ty-g","Spielziel",[["time","Auf Zeit: Wer kommt am höchsten?"],["race","Wettlauf: zuerst auf dem Gipfel"]],goal)+
      sel("tyMin","ty-g ty-mn","Spieldauer",MINS.map(function(m){return [m,m+" Minuten"];}),min)+
      sel("clRoute","ty-g","Route (jede Welt hat "+K.ROUTES+" Strecken)",routes,rt)+
      sel("clEn","ty-g","Energie pro richtiger Antwort",[[500,"500 (kurze Wege, viele Fragen)"],[1000,"1.000"],[2000,"2.000 (lange Wege, weniger Fragen)"]],en)+
      sel("clCp","ty-g","Zwischenlager",[["1","An: nach einem Sturz zurück zum letzten Lager"],["0","Aus: Wer fällt, klettert noch einmal"]],s.gpCp===false?"0":"1")+
      sel("tyPlay","ty-h","Als Spielleitung",[["0","Nur leiten und zuschauen"],["1","Selbst mitklettern"]],s.tyPlay?"1":"0")+
      '<fieldset class="qs-f ty-g cl-pick"><legend>Welt wählen ('+K.BOARDS.length+' Welten)</legend><div class="cl-boards">'+K.BOARDS.map(function(b){
        return '<label class="cl-bd"><input type="radio" name="clBoard" value="'+b.id+'"'+(b.id===bd?" checked":"")+'><img alt="" width="320" height="180" src="'+K.thumb(b.id)+'"><b>'+esc(b.n)+'</b><span>'+esc(b.d)+'</span></label>';}).join("")+
        '<label class="cl-bd"><input type="radio" name="clBoard" value="?"'+(bd==="?"?" checked":"")+'><div class="cl-rnd" aria-hidden="true">?</div><b>Zufall</b><span>Lass dich überraschen</span></label></div></fieldset>';
  }else{
    h+=sel("tyGoal","ty-g","Spielziel",[["time","Auf Zeit: die meisten Credits"],["race","Wettlauf zu einem Zielbetrag"],["all","Gemeinsames Ziel (nur live)"]],goal)+
      sel("tyMin","ty-g ty-mn","Spieldauer",MINS.map(function(m){return [m,m+" Minuten"];}),min)+
      sel("tyTarget","ty-g ty-tg","Zielbetrag",TARGETS.map(function(t){return [t,num(t)+" Credits"];}),tg)+
      sel("tyPlay","ty-h","Als Spielleitung",[["0","Nur leiten und Rangliste zeigen"],["1","Selbst mitspielen"]],s.tyPlay?"1":"0")+
      sel("tyClean","ty-h","Sabotage-Extras (Einfrieren, Lizenzprüfung)",[["1","Aus: nur faire Extras"],["0","An"]],s.tySab?"0":"1");
  }
  return h+'<div class="qs-f ty-l">Dein Spielname (Fantasiename, kein echter Name)<div class="ty-name"><b id="tyName">'+esc(me.n)+'</b>'+(me.fix?'':'<button type="button" class="qs-btn" id="tyRoll">Würfeln</button>')+'</div></div>';
}
function readFor(kind,root){
  var cl=kind==="cl",v=function(id){var e=root.querySelector("#"+id);return e?e.value:"";},o={kind:kind,mode:v("tyMode")||"solo",goal:v("tyGoal")||"time",min:+v("tyMin")||8,target:+v("tyTarget")||100000,
    play:v("tyPlay")==="1",clean:v("tyClean")!=="0",code:v("tyCode").toUpperCase().replace(/[^A-Z0-9]/g,"")};
  sput("tyMode",o.mode);sput("tyPlay",o.play);if(o.code)sput("tyCode",o.code);
  if(cl){
    var K=window.GWClimb,b=root.querySelector('input[name="clBoard"]:checked'),bd=b?b.value:K.BOARDS[0].id,rt=v("clRoute");
    o.energy=+v("clEn")||1000;o.cp=v("clCp")!=="0";
    sput("gpGoal",o.goal);sput("gpMin",o.min);sput("gpBoard",bd);sput("gpRoute",rt==="?"?"?":rt|0);sput("gpEn",o.energy);sput("gpCp",o.cp);
    o.board=bd==="?"?rnd(K.BOARDS).id:K.boardOf(bd).id;o.route=rt==="?"?Math.floor(Math.random()*K.ROUTES):Math.max(0,Math.min(K.ROUTES-1,rt|0));
  }else{sput("tyGoal",o.goal);sput("tyMin",o.min);sput("tyTarget",o.target);sput("tySab",!o.clean);}
  return o;
}
S.add({
  id:"tycoon",title:"IT-Tycoon",logo:["IT-","Tycoon"],need:4,color:"#F5B84B",
  tag:"Antworten, verdienen, aufrüsten: allein oder live mit Spielcode für die ganze Gruppe.",
  rules:[
    "Jede <b>richtige Antwort</b> bringt Credits, jede falsche kostet welche. Die Fragen des Themas kommen immer wieder.",
    "Im <b>Shop</b> kaufst du Ausbaustufen: mehr Geld pro Antwort, Serien-Bonus, Multiplikator und Versicherung. Dazu gibt es Extras für einmal.",
    "<b>Spielziel:</b> auf Zeit die meisten Credits sammeln, als Wettlauf zuerst einen Zielbetrag erreichen oder (live) gemeinsam ein Ziel schaffen.",
    "<b>Live-Spiel:</b> Eine Person eröffnet das Spiel und zeigt den Spielcode. Alle anderen treten auf ihrem eigenen Gerät bei, ohne Anmeldung.",
    "Die Spielleitung sieht die Rangliste und die schwierigsten Fragen und kann am Ende einen <b>Bericht</b> speichern.",
    "Tasten: A bis D für die Antwort, Enter für die nächste Frage."
  ],
  unit:function(n){return n+" Minuten";},
  opts:function(s){return optsFor("ty",s);},read:function(root){return readFor("ty",root);},start:start,stop:stop
});
function regC(){
  if(!window.GWClimb||regC.done)return;regC.done=true;
  S.add({
    id:"gipfel",title:"Gipfelsturm",logo:["Gipfel","sturm"],need:4,color:"#5FD4E4",
    tag:"Richtige Antworten geben Energie, Energie bringt dich nach oben: allein oder live mit Spielcode.",
    rules:[
      "Dein Roboter klettert in einer von <b>"+window.GWClimb.BOARDS.length+" Welten</b> über Plattformen zum Gipfel. Jede Welt hat "+window.GWClimb.ROUTES+" Routen.",
      "<b>Bewegen kostet Energie.</b> Ist sie leer, beantwortest du Fragen: Jede richtige Antwort füllt den Speicher wieder auf.",
      "Steuerung: Pfeiltasten oder A und D zum Laufen, Leertaste oder Pfeil nach oben zum Springen (zweimal = Doppelsprung), F für eine Frage. Am Handy gibt es Knöpfe.",
      "Rote <b>Sprungfedern</b> schleudern dich gratis nach oben, bewegliche Plattformen und Eis verlangen gutes Timing. Grüne Fahnen sind Zwischenlager.",
      "<b>Live-Spiel:</b> Eine Person eröffnet das Spiel und zeigt den Spielcode. Alle klettern in derselben Welt und sehen einander.",
      "Die Spielleitung sieht Rangliste und schwierigste Fragen und kann am Ende einen <b>Bericht</b> speichern."
    ],
    unit:function(n){return n+" Minuten (Meter statt Punkte)";},
    opts:function(s){return optsFor("cl",s);},read:function(root){return readFor("cl",root);},start:start,stop:stop
  });
}
css();window.GWTyReg=regC;regC();
})();
