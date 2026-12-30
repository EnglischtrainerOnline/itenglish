/* Quizshows, Show 1: Serverleiter. 15 Fragen, Sicherheitsstufen bei 5 und 10, drei Joker.
   Rahmen und Fragen kommen aus quizshows.js (GWShow). Klassen: "sl-". */
(function(){
"use strict";
var PTS=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000],SAFE=[5,10],N=15,L="ABCD";
var G=null,C=null,iv=0;
var CSS='.sl{display:grid;grid-template-columns:minmax(0,1fr) 236px;gap:18px;align-items:start}'+
'.sl-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 0 8px;font:500 15px var(--body);color:var(--muted)}'+
'.sl-top b{font:700 22px var(--display);color:var(--text)}.sl-top strong{color:#F5B84B;font-weight:600}'+
'.sl-time{margin-left:auto;font:700 22px var(--display);color:var(--text);font-variant-numeric:tabular-nums}.sl-time.low{color:#FF8A7A}'+
'.sl-tb{height:6px;border-radius:3px;background:var(--surface2);overflow:hidden;margin:0 0 12px}.sl-tb i{display:block;height:100%;width:100%;background:var(--accent)}'+
'.sl-topic{margin:0 0 6px;font-size:13px;color:var(--muted)}'+
'.sl-q{margin:0 0 16px;padding:20px 22px;border-radius:16px;border:1px solid var(--line);background:linear-gradient(180deg,var(--surface2),var(--surface));font:600 clamp(19px,2.3vw,27px)/1.3 var(--display);color:var(--text);text-wrap:balance}'+
'.sl-ans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}'+
'.sl-a{display:flex;align-items:center;gap:12px;min-height:62px;padding:10px 16px;border-radius:14px;border:2px solid var(--line);background:var(--surface);color:var(--text);font:500 17px/1.3 var(--body);text-align:left;cursor:pointer;transition:border-color .15s,background .15s}'+
'.sl-a b{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--surface2);color:var(--accent);font:700 16px var(--display)}'+
'.sl-a:hover:not(:disabled){border-color:var(--accent)}.sl-a:disabled{cursor:default}'+
'.sl-a.sel{border-color:#F5B84B;background:rgba(245,184,75,.14)}.sl-a.sel b{background:#F5B84B;color:#201400}'+
'.sl-a.ok{border-color:var(--ok);background:rgba(61,220,151,.16)}.sl-a.ok b{background:var(--ok);color:#03251A}'+
'.sl-a.no{border-color:#E5604F;background:rgba(229,96,79,.16)}.sl-a.no b{background:#E5604F;color:#fff}'+
'.sl-a.out{opacity:.28}'+
'.sl-a.wait{animation:slWait .5s ease-in-out infinite alternate}@keyframes slWait{to{background:rgba(245,184,75,.3)}}'+
'.sl-msg{min-height:26px;margin:14px 0 0;font-size:16px;color:var(--text)}.sl-msg b.ok{color:var(--ok)}.sl-msg b.no{color:#FF8A7A}.sl-msg small{display:block;margin-top:4px;font-size:15px;color:var(--muted)}'+
'.sl-row{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}'+
'.sl-jok{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding-top:14px;border-top:1px solid var(--line)}'+
'.sl-jok .qs-btn.used{text-decoration:line-through;opacity:.4}.sl-jok .qs-btn.on{border-color:#F5B84B;color:#F5B84B}'+
'.sl-quit{margin-left:auto}'+
'.sl-rack{list-style:none;margin:0;padding:10px;border-radius:16px;border:1px solid var(--line);background:#070B10;display:flex;flex-direction:column-reverse;gap:4px}'+
'.sl-rack li{display:flex;align-items:center;gap:8px;min-height:30px;padding:3px 10px;border-radius:6px;background:var(--surface);border:1px solid transparent;font:500 14px var(--body);color:var(--muted);font-variant-numeric:tabular-nums}'+
'.sl-rack li:before{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:#2A3A48}'+
'.sl-rack i{font-style:normal;min-width:1.5em}.sl-rack span{margin-left:auto}'+
'.sl-rack li.safe{color:#F5B84B}.sl-rack li.safe span:after{content:" ●";font-size:10px;vertical-align:middle}'+
'.sl-rack li.done{color:var(--text)}.sl-rack li.done:before{background:var(--ok);box-shadow:0 0 6px var(--ok)}'+
'.sl-rack li.cur{background:var(--accent);color:var(--accent-ink);font-weight:700}.sl-rack li.cur:before{background:var(--accent-ink)}'+
'.sl-leg{margin:8px 2px 0;font-size:13px;color:var(--muted)}.sl-leg b{color:#F5B84B}'+
'.sl-end{text-align:center;padding:10px 0 4px}.sl-end h3{margin:0 0 6px;font:700 clamp(24px,4vw,38px)/1.1 var(--display)}.sl-end .sl-big{margin:8px 0;font:700 clamp(34px,7vw,64px)/1 var(--display);color:#F5B84B}.sl-end p{margin:6px auto;max-width:56ch;color:var(--muted)}.sl-end .sl-row{justify-content:center}'+
'.sl-sol{margin:14px auto 0;max-width:640px;padding:14px 16px;border-radius:14px;border:1px solid var(--line);background:var(--surface);text-align:left}.sl-sol p{margin:0 0 6px;max-width:none}.sl-sol b{color:var(--text)}'+
'@media (max-width:860px){.sl{grid-template-columns:minmax(0,1fr)}.sl-side{order:-1}.sl-rack{flex-direction:row;gap:3px;padding:8px}.sl-rack li{flex:1;min-height:14px;padding:0;justify-content:center;border-radius:4px}.sl-rack li:before{display:none}.sl-rack li i,.sl-rack li span{display:none}.sl-rack li.done{background:var(--ok)}.sl-rack li.safe{box-shadow:inset 0 -3px 0 #F5B84B}.sl-ans{grid-template-columns:minmax(0,1fr)}.sl-a{min-height:54px;font-size:16px}.sl-q{padding:16px}.sl-quit{margin-left:0}}';
function css(){if(document.getElementById("slCss"))return;var s=document.createElement("style");s.id="slCss";s.textContent=CSS;document.head.appendChild(s);}
function $(id){return document.getElementById(id);}
function safeOf(lv){var p=0;SAFE.forEach(function(s){if(lv>=s)p=PTS[s-1];});return p;}
function stopT(){if(iv){clearInterval(iv);iv=0;}}
function rack(){
  var h="",i;
  for(i=1;i<=N;i++)h+='<li class="'+(i<G.n?"done":i===G.n?"cur":"")+(SAFE.indexOf(i)>-1?" safe":"")+'"'+(i===G.n?' aria-current="step"':'')+'><i>'+i+'</i><span>'+C.num(PTS[i-1])+'</span></li>';
  return '<ol class="sl-rack" aria-label="Stufen und Punkte">'+h+'</ol><p class="sl-leg"><b>●</b> Sicherheitsstufe: Diese Punkte behältst du.</p>';
}
function jok(k,label,title){
  var u=G.jok[k];
  return '<button type="button" class="qs-btn'+(u?" used":"")+'" data-jok="'+k+'" title="'+title+'"'+(u?" disabled":"")+'>'+label+'</button>';
}
function draw(){
  var x=G.qs[G.n-1],e=C.esc,have=G.n>1?PTS[G.n-2]:0;
  G.sel=-1;G.state="pick";G.second=false;G.out=[];
  C.stage.innerHTML='<div class="sl"><div class="sl-mainc">'+
    '<div class="sl-top"><b>Frage '+G.n+' von '+N+'</b><span>für <strong>'+C.num(PTS[G.n-1])+' Punkte</strong></span>'+(G.sec?'<span class="sl-time" id="slTime" aria-hidden="true">'+G.sec+'</span>':'')+'</div>'+
    (G.sec?'<div class="sl-tb"><i id="slBar"></i></div>':'')+
    '<p class="sl-topic">'+e(x.lf+" · "+x.topic)+'</p>'+
    '<h3 class="sl-q" id="slQ" tabindex="-1">'+(window.GWCQ||String)(e(x.q))+'</h3>'+
    '<div class="sl-ans">'+x.o.map(function(t,i){return '<button type="button" class="sl-a" data-i="'+i+'"><b>'+L.charAt(i)+'</b><span>'+e(t)+'</span></button>';}).join("")+'</div>'+
    '<div class="sl-msg" id="slMsg" role="status" aria-live="polite"></div>'+
    '<div class="sl-row" id="slRow"><button type="button" class="qs-btn pri big" id="slLock" disabled>Antwort einloggen</button></div>'+
    '<div class="sl-jok" id="slJok">'+jok("half","50:50","Zwei falsche Antworten fallen weg")+jok("tip","Admin-Tipp","Der Admin gibt dir einen Hinweis")+jok("two","Zweite Chance","Vor dem Einloggen wählen: Bei einer falschen Antwort darfst du noch einmal")+
      (G.n>1?'<button type="button" class="qs-btn sl-quit" id="slQuit">Aussteigen mit '+C.num(have)+' Punkten</button>':'')+'</div>'+
    '</div><div class="sl-side">'+rack()+'</div></div>';
  if(G.sec){G.end=Date.now()+G.sec*1000;G.last=G.sec;stopT();iv=setInterval(tick,200);}
}
function tick(){
  if(!G||!C.alive()){stop();return;}
  if(G.state!=="pick")return;
  var left=Math.max(0,G.end-Date.now()),s=Math.ceil(left/1000),t=$("slTime"),b=$("slBar");
  if(t){t.textContent=s;t.classList.toggle("low",s<=10);}
  if(b)b.style.width=(left/(G.sec*1000)*100)+"%";
  if(s<=5&&s>0&&s!==G.last)C.sfx("tick");G.last=s;
  if(left<=0){G.sel=-1;reveal(true);}
}
function btns(){return C.stage.querySelectorAll(".sl-a");}
function pick(i){
  if(!G||G.state!=="pick"||G.out.indexOf(i)>-1)return;
  if(G.sel===i){lock();return;}
  G.sel=i;C.sfx("pick");
  btns().forEach(function(b,k){b.classList.toggle("sel",k===i);b.setAttribute("aria-pressed",k===i);});
  var l=$("slLock");if(l){l.disabled=false;l.textContent="Antwort "+L.charAt(i)+" einloggen";}
}
function lock(){
  if(!G||G.state!=="pick"||G.sel<0)return;
  G.state="wait";C.sfx("lock");
  btns().forEach(function(b,k){b.disabled=true;if(k===G.sel)b.classList.add("wait");});
  var l=$("slLock");if(l)l.disabled=true;
  C.stage.querySelectorAll("[data-jok],#slQuit").forEach(function(b){b.disabled=true;});
  setTimeout(function(){if(G&&C.alive()&&G.state==="wait")reveal(false);},C.reduced()?350:1300);
}
function reveal(timeout){
  var x=G.qs[G.n-1],ok=!timeout&&G.sel===x.a,bs=btns(),m=$("slMsg"),row=$("slRow"),e=C.esc;
  if(!ok&&!timeout&&G.second){
    /* Zweite Chance: falsche Antwort fällt weg, noch ein Versuch */
    G.second=false;G.out.push(G.sel);G.state="pick";C.sfx("no");
    bs.forEach(function(b,k){b.classList.remove("wait","sel");b.disabled=G.out.indexOf(k)>-1;if(k===G.sel)b.classList.add("no","out");});
    G.sel=-1;var l=$("slLock");if(l){l.disabled=true;l.textContent="Antwort einloggen";}
    var j=C.stage.querySelector('[data-jok="two"]');if(j)j.classList.remove("on");
    C.stage.querySelectorAll('[data-jok]:not(.used)').forEach(function(b){b.disabled=false;});
    if(m)m.innerHTML='<b class="no">Das war falsch.</b> Deine zweite Chance: Wähle noch einmal.';
    return;
  }
  G.state="done";stopT();
  bs.forEach(function(b,k){b.disabled=true;b.classList.remove("wait","sel");if(k===x.a)b.classList.add("ok");else if(k===G.sel)b.classList.add("no");});
  var j2=$("slJok");if(j2)j2.hidden=true;
  var info=(x.e?'<small>'+e(x.e)+'</small>':'')+C.duck(x);
  if(ok){
    C.sfx(G.n===N?"win":"ok");
    if(m)m.innerHTML='<b class="ok">Richtig!</b> Du hast jetzt '+C.num(PTS[G.n-1])+' Punkte.'+(SAFE.indexOf(G.n)>-1?' Sicherheitsstufe erreicht.':'')+info;
    if(row)row.innerHTML='<button type="button" class="qs-btn pri big" id="slNext">'+(G.n===N?"Zum Ergebnis":"Nächste Frage")+'</button>';
    G.won=G.n;
  }else{
    C.sfx("no");
    if(m)m.innerHTML='<b class="no">'+(timeout?"Die Zeit ist um.":"Leider falsch.")+'</b> Richtig ist '+L.charAt(x.a)+': '+e(x.o[x.a])+'.'+info;
    if(row)row.innerHTML='<button type="button" class="qs-btn pri big" id="slNext">Zum Ergebnis</button>';
    G.fail=true;
  }
  var nb=$("slNext");if(nb)try{nb.focus({preventScroll:true});}catch(er){}
}
function next(){
  if(!G||G.state!=="done")return;
  if(G.fail){finish(safeOf(G.n-1),G.n-1,"fail");return;}
  if(G.n===N){finish(PTS[N-1],N,"top");return;}
  G.n++;draw();var q=$("slQ");if(q)try{q.focus({preventScroll:true});}catch(e){}
}
function finish(pts,lvl,how){
  stopT();C.record(pts,lvl,G.name);if(window.GWRang)window.GWRang.game("qs",pts/10);
  var t=how==="top"?"Ganz oben!":how==="quit"?"Gut gepokert!":"Show beendet",x=G.qs[G.n-1],e=C.esc;
  var p=how==="top"?"Alle 15 Fragen richtig. Du hast die Spitze der Serverleiter erreicht.":
    how==="quit"?"Du bist nach "+lvl+" richtigen Antworten ausgestiegen und nimmst deine Punkte mit.":
    lvl+" von "+N+" Fragen richtig."+(pts?" Dank der Sicherheitsstufe behältst du "+C.num(pts)+" Punkte.":" Die erste Sicherheitsstufe liegt bei Frage 5.");
  C.stage.innerHTML='<div class="sl-end"><h3>'+t+'</h3><div class="sl-big">'+C.num(pts)+' Punkte</div><p>'+p+'</p><p>'+e(C.label)+'</p>'+
    (how==="quit"?'<div class="sl-sol"><p><b>Die Frage wäre gewesen:</b> '+(window.GWCQ||String)(e(x.q))+'</p><p><b>Richtig:</b> '+e(x.o[x.a])+'</p>'+(x.e?'<p>'+e(x.e)+'</p>':'')+'</div>':'')+
    '<div class="sl-row"><button type="button" class="qs-btn pri big" id="slAgain">Nochmal spielen</button><button type="button" class="qs-btn big" id="slSetup">Andere Themen wählen</button><a class="qs-btn big" href="#quizzone">Zu den Quizshows</a></div></div>';
  if(how==="top")C.confetti();
  G.state="end";
}
function joker(k,b){
  if(!G||G.state!=="pick"||G.jok[k])return;
  var x=G.qs[G.n-1],m=$("slMsg"),e=C.esc;
  if(k==="half"){
    var wrong=C.shuffle([0,1,2,3].filter(function(i){return i!==x.a&&G.out.indexOf(i)<0;})).slice(0,2);
    wrong.forEach(function(i){G.out.push(i);});
    btns().forEach(function(bt,i){if(wrong.indexOf(i)>-1){bt.disabled=true;bt.classList.add("out");bt.classList.remove("sel");}});
    if(wrong.indexOf(G.sel)>-1){G.sel=-1;var l=$("slLock");if(l){l.disabled=true;l.textContent="Antwort einloggen";}}
    if(m)m.innerHTML="50:50: Zwei falsche Antworten sind weg.";
  }else if(k==="tip"){
    var w=[0,1,2,3].filter(function(i){return i!==x.a&&G.out.indexOf(i)<0;});
    if(m)m.innerHTML='<b>Admin-Tipp:</b> '+(x.e?e(x.e):"Antwort "+L.charAt(w[Math.floor(Math.random()*w.length)])+" ist es nicht.");
  }else if(k==="two"){
    G.second=true;b.classList.add("on");
    if(m)m.innerHTML="Zweite Chance ist aktiv: Bei einer falschen Antwort darfst du noch einmal wählen.";
  }
  G.jok[k]=true;b.classList.add("used");b.disabled=true;C.sfx("joker");
}
function onClick(ev){
  if(!G||!C||!C.alive()||!ev.target.closest)return;
  var t=ev.target.closest("#qsStage button");if(!t)return;
  if(t.classList.contains("sl-a"))pick(+t.getAttribute("data-i"));
  else if(t.id==="slLock")lock();
  else if(t.id==="slNext")next();
  else if(t.getAttribute("data-jok"))joker(t.getAttribute("data-jok"),t);
  else if(t.id==="slQuit"){if(G.state==="pick")finish(PTS[G.n-2],G.n-1,"quit");}
  else if(t.id==="slAgain"){var c=C;stop();c.again();}
  else if(t.id==="slSetup"){var c2=C;stop();c2.setup();}
}
function onKey(ev){
  if(!G||!C||!C.alive()||ev.ctrlKey||ev.metaKey||ev.altKey)return;
  var tg=ev.target&&ev.target.tagName;if(tg==="INPUT"||tg==="SELECT"||tg==="TEXTAREA")return;
  var k=ev.key.toLowerCase(),i="abcd".indexOf(k);if(i<0)i="1234".indexOf(k);
  if(k.length===1&&i>-1&&G.state==="pick"){ev.preventDefault();pick(i);}
  else if(k==="enter"&&!(ev.target&&ev.target.closest&&ev.target.closest("button,a"))){
    if(G.state==="pick"&&G.sel>-1){ev.preventDefault();lock();}
    else if(G.state==="done"){ev.preventDefault();next();}
  }
}
function stop(){stopT();G=null;}
document.addEventListener("click",onClick);
document.addEventListener("keydown",onKey);
window.GWShow.add({
  id:"ladder",title:"Serverleiter",logo:["Server","leiter"],need:N,
  tag:"Die Quizshow mit 15 Fragen: Jede richtige Antwort bringt dich eine Stufe höher. Wie weit kommst du?",
  rules:[
    "<b>15 Fragen</b> auf Englisch, jede mit vier Antworten. Die Fragen werden von Stufe zu Stufe länger.",
    "Klick auf eine Antwort und dann auf <b>Antwort einloggen</b> (oder Tasten A bis D und Enter).",
    "Eine falsche Antwort beendet die Show. Du behältst die Punkte der letzten <b>Sicherheitsstufe</b> (Frage 5 und Frage 10).",
    "Vor jeder Antwort kannst du <b>aussteigen</b> und alle bisherigen Punkte mitnehmen.",
    "Drei Joker, jeder nur einmal: <b>50:50</b>, <b>Admin-Tipp</b> und <b>Zweite Chance</b>.",
    "Im Kurs: Eine Person oder ein Team sitzt auf dem heißen Stuhl, die anderen raten mit."
  ],
  unit:function(n){return n+" von 15 richtig";},
  opts:function(s){
    var sec=[0,30,45,60].indexOf(s.slSec)>-1?s.slSec:0;
    return '<label class="qs-f">Zeit pro Frage<select id="slSec">'+[[0,"Ohne Zeitlimit"],[30,"30 Sekunden"],[45,"45 Sekunden"],[60,"60 Sekunden"]].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===sec?" selected":"")+'>'+o[1]+'</option>';}).join("")+'</select></label>'+
      '<label class="qs-f">Name für die Bestenliste (freiwillig)<input id="slName" type="text" maxlength="24" autocomplete="off" value="'+window.GWShow.esc(typeof s.slName==="string"?s.slName:"")+'"></label>';
  },
  read:function(root){
    var a=root.querySelector("#slSec"),b=root.querySelector("#slName"),o={sec:a?+a.value||0:0,name:b?b.value.trim().slice(0,24):""};
    try{var s=JSON.parse(localStorage.getItem("qsSet1")||"{}")||{};s.slSec=o.sec;s.slName=o.name;localStorage.setItem("qsSet1",JSON.stringify(s));}catch(e){}
    return o;
  },
  start:function(ctx,qs,opt){
    css();C=ctx;
    var pick=ctx.shuffle(qs).slice(0,N).map(ctx.mix);
    /* Schwierigkeit: kürzere Fragen zuerst (die Fragendateien haben keine Schwierigkeitsangabe) */
    pick.sort(function(a,b){var z=function(x){return x.q.length+x.o.join("").length;};return z(a)-z(b);});
    G={qs:pick,n:1,jok:{},sec:opt.sec||0,name:opt.name||"",state:"pick",sel:-1,out:[],second:false};
    draw();
  },
  stop:stop
});
})();
