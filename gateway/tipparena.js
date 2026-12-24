(function(){
"use strict";
/* Tipp-Arena: E-Sport-Kulisse für den Tipptrainer (Publikum, Videowürfel, Ränge, Medaillen).
   tipptrainer.js meldet nur Ereignisse (GWArena.on(name, daten)); ohne diese Datei läuft der Tipptrainer unverändert weiter.
   Regeln: Während getippt wird, ist das Publikum still und die Kulisse gedimmt. Applaus kommt nur zwischen den Wörtern.
   Kein Blitzen, kein Stroboskop, kein Buhen. Gezeichnet wird nur, solange sich etwas bewegt. Klassen beginnen mit "ta-". */

var X=null, el={}, cv=null, cx=null, W=0, H=0, D=1, base=null, seats=[], sprites=null;
var E=0, fall=0.8, hush=false, gold=0, raf=0, last=0, T=0, signs=[], mood=0, flashT=0, seen=0, passed=false, clapBuf=null, clapSrc=null;
var RANKS=[[0,"Rookie"],[25,"Challenger"],[75,"Semi-Pro"],[200,"Pro"],[500,"Elite"],[1200,"Champion"],[3000,"Legend"]];
var MOODS=["gespannt","gut gelaunt","begeistert","außer sich"];
var SIGNS=["GG!","NICE!","200 OK","NO TYPOS!","WELL TYPED!","KEEP GOING!","CLEAN!","TOP TEAM"];
var MODES={on:"👥 Publikum an",calm:"👥 Publikum ruhig",off:"👥 Publikum aus"};

var CSS=""
+"#xTipp .tt-arena:not(.ta-off):not(.tt-full){padding:136px 18px 18px;border-radius:18px;overflow:hidden;border:1px solid var(--line);background:#070C12}"
+"#xTipp .ta-bg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;transition:opacity .8s}"
+"#xTipp .tt-arena.tt-full .ta-bg{position:fixed}"
+"#xTipp .ta-hush .ta-bg{opacity:.5}"
+"#xTipp .tt-arena.tt-full .ta-cube{display:none}"
+"#xTipp .ta-off .ta-bg,#xTipp .ta-off .ta-cube,#xTipp .ta-off .ta-mood{display:none}"
+"#xTipp .tt-stage,#xTipp .tt-res,#xTipp .tt-sofa{position:relative;z-index:1}"
+"#xTipp .tt-arena:not(.ta-off):not(.tt-full) .tt-stage{background:linear-gradient(180deg,rgba(17,25,35,.95),rgba(11,18,26,.97));box-shadow:0 -1px 0 rgba(0,178,202,.55),0 -18px 50px -18px rgba(0,178,202,.35)}"
/* Videowürfel */
+"#xTipp .ta-cube{position:absolute;z-index:1;top:0;left:50%;transform:translateX(-50%);width:min(340px,62%);height:104px;padding:9px 14px 0;text-align:center;border:1px solid #1c4552;border-top:0;border-radius:0 0 14px 14px;background:linear-gradient(180deg,#050a0f,#0b1a23);box-shadow:0 10px 40px -8px rgba(0,178,202,.4);overflow:hidden}"
+"#xTipp .ta-cube p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
+"#xTipp .ta-c1{font:600 12.5px var(--body);color:var(--muted)}#xTipp .ta-c1 i{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;background:#FF7A7A}"
+"#xTipp .ta-cube .ta-c2{margin:3px 0 1px;font:700 27px/1.25 var(--display);color:var(--text);transition:color .4s}"
+"#xTipp .ta-c2.ta-say{color:var(--ok)}#xTipp .ta-c2.ta-gold{color:#FFD166}"
+"#xTipp .ta-c3{font:400 13px var(--body);color:var(--muted)}"
/* Kopfzeile: Rang, Umschalter, Stimmung */
+"#xTipp .tt-kind{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px 16px}"
+"#xTipp .ta-rank,#xTipp .ta-mood{min-width:0;font-size:13px;color:var(--muted);line-height:1.35}#xTipp .ta-mood{text-align:right}"
+"#xTipp .ta-rank b{font:600 16px var(--display);color:#FFD166}#xTipp .ta-mood b{font-weight:600;color:var(--text)}"
+"#xTipp .ta-rb{height:5px;max-width:230px;margin-top:5px;border-radius:9px;background:#22313f;overflow:hidden}#xTipp .ta-rb i{display:block;height:100%;border-radius:9px;background:#FFD166;transition:width .6s}"
+"#xTipp .ta-meter{display:flex;gap:3px;justify-content:flex-end;margin-top:5px}#xTipp .ta-meter i{width:17px;height:5px;border-radius:3px;background:#22313f;transition:background .5s}#xTipp .ta-meter i.ta-lit{background:var(--accent)}#xTipp .ta-meter i.ta-lit:nth-child(n+7){background:var(--ok)}#xTipp .ta-meter i.ta-lit:nth-child(n+10){background:#FFD166}"
/* Bühne: Anzeige und Tastatur */
+"#xTipp .tt-arena:not(.ta-off) .tt-wordbox{border-color:#1c4552;background:linear-gradient(180deg,#060b10,#0a141c)}"
+"#xTipp .tt-arena:not(.ta-off) .tt-kb{border-color:#1c4552;box-shadow:0 0 34px -10px rgba(0,178,202,.45);transition:box-shadow .8s,border-color .8s}"
+"#xTipp .tt-arena.ta-lv2:not(.ta-off) .tt-kb{box-shadow:0 0 40px -8px rgba(61,220,151,.5);border-color:#1f6b52}"
+"#xTipp .tt-arena.ta-lv3:not(.ta-off) .tt-kb{box-shadow:0 0 44px -8px rgba(255,209,102,.5);border-color:#6d5c2e}"
+"#xTipp .tt-arena.tt-full:not(.ta-off){background:#070C12}"
+"#xTipp .tt-arena:not(.tt-full):not(.ta-off) .tt-res{scroll-margin-top:222px}"
/* Siegerehrung und Rangliste */
+"#xTipp .ta-award{display:flex;align-items:center;gap:18px;margin:0 0 16px;padding:0 0 16px;border-bottom:1px solid var(--line)}"
+"#xTipp .ta-award svg{flex:none;width:76px;height:92px}#xTipp .ta-award b{display:block;font:700 22px/1.2 var(--display);color:var(--ta-m)}#xTipp .ta-award span{display:block;margin-top:4px;font-size:14.5px;color:var(--muted)}"
+"#xTipp .ta-ladder{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:0;padding:0;list-style:none}"
+"#xTipp .ta-ladder li{padding:8px 6px;border-radius:10px;border:1px solid var(--line);background:var(--bg);text-align:center;font-size:12.5px;color:var(--muted)}#xTipp .ta-ladder b{display:block;font:600 14.5px var(--display);color:var(--muted)}"
+"#xTipp .ta-ladder .ta-have b{color:var(--text)}#xTipp .ta-ladder .ta-now{border-color:#FFD166}#xTipp .ta-ladder .ta-now b{color:#FFD166}"
+"@media (max-width:720px){#xTipp .tt-arena:not(.ta-off):not(.tt-full){padding:112px 0 0;border-radius:14px}#xTipp .ta-cube{height:92px;width:min(280px,72%)}#xTipp .ta-cube .ta-c2{font-size:21px}#xTipp .tt-kind{grid-template-columns:1fr 1fr}#xTipp .tt-kind .tt-seg{grid-column:1/-1;grid-row:1;justify-self:center}#xTipp .ta-meter i{width:9px}#xTipp .tt-arena.tt-full .ta-rank,#xTipp .tt-arena.tt-full .ta-mood{display:none}#xTipp .ta-ladder{grid-template-columns:repeat(4,minmax(0,1fr))}#xTipp .tt-arena:not(.tt-full):not(.ta-off) .tt-res{scroll-margin-top:196px}}"
+"@media (max-width:460px){#xTipp .tt-kind .tt-seg button{padding:0 7px;font-size:12.5px}#xTipp .ta-c1{font-size:11.5px}}"
+"@media (prefers-reduced-motion:reduce){#xTipp .ta-bg,#xTipp .tt-kb,#xTipp .ta-c2,#xTipp .ta-rb i,#xTipp .ta-meter i{transition:none!important}}";

function de(n){ return n.toLocaleString("de-DE"); }
function rnd(a,b){ return a+Math.random()*(b-a); }
function mode(){ return MODES[X.S.arena]?X.S.arena:"on"; }
function moving(){ return mode()==="on"&&!X.reduced(); }
function off(){ return mode()==="off"; }
function node(tag,cls,html){ var n=document.createElement(tag); n.className=cls; n.innerHTML=html||""; return n; }

/* ---------- Zeichnen ---------- */
/* Figuren einmal vorzeichnen: 6 Farben x 4 Haltungen (sitzen, Hände zusammen, Hände auseinander, Arme hoch) */
function makeSprites(){
  var body=["#1b2c39","#213644","#263d4c","#0f4a56","#1c4a3d","#4a4229"]; sprites=[];
  body.forEach(function(col,ci){
    var set=[];
    for(var p=0;p<4;p++){
      var c=document.createElement("canvas"); c.width=c.height=96; var g=c.getContext("2d");
      g.lineCap="round"; g.lineJoin="round"; g.fillStyle=col;
      g.beginPath(); g.moveTo(20,96); g.quadraticCurveTo(21,60,48,59); g.quadraticCurveTo(75,60,76,96); g.fill();
      g.strokeStyle="rgba(122,231,245,.28)"; g.lineWidth=2; g.beginPath(); g.moveTo(24,74); g.quadraticCurveTo(30,60,48,59); g.quadraticCurveTo(66,60,72,74); g.stroke();
      function arm(sx,ex,ey,hx,hy){ g.strokeStyle=col; g.lineWidth=11; g.beginPath(); g.moveTo(sx,72); g.lineTo(ex,ey); g.lineTo(hx,hy); g.stroke(); g.fillStyle="#6d7f8c"; g.beginPath(); g.arc(hx,hy,5.5,0,7); g.fill(); }
      if(p===3){ arm(25,14,48,20,18); arm(71,82,48,76,18); }
      var hd=["#4c5c68","#5b6a74","#3f4d58"][ci%3];
      g.fillStyle=hd; g.beginPath(); g.arc(48,42,15,0,7); g.fill();
      g.fillStyle="#0c151d"; g.beginPath(); g.arc(48,39,15.5,Math.PI*1.02,Math.PI*1.98); g.quadraticCurveTo(50,33,32.6,38); g.fill();
      g.strokeStyle="rgba(122,231,245,.4)"; g.lineWidth=2; g.beginPath(); g.arc(48,40,16,Math.PI*1.15,Math.PI*1.85); g.stroke();
      if(p===1){ arm(27,28,86,45,68); arm(69,68,86,51,68); }
      if(p===2){ arm(27,18,84,33,64); arm(69,78,84,63,64); }
      set.push(c);
    }
    sprites.push(set);
  });
}
function box(){
  var a=X.el.arena.getBoundingClientRect(), n=!X.el.stage.hidden?X.el.stage:(!X.el.res.hidden?X.el.res:X.el.sofa), r=n.getBoundingClientRect();
  return {l:r.left-a.left,r:r.right-a.left,t:r.top-a.top,b:r.bottom-a.top};
}
function layout(){
  if(!X||off()||!cv.clientWidth) return;
  var w=cv.clientWidth, h=cv.clientHeight, b=box(), full=X.isFull(), y, x;
  D=Math.min(1.5,window.devicePixelRatio||1); W=w; H=h;
  cv.width=Math.round(w*D); cv.height=Math.round(h*D);
  /* feste Kulisse: Halle, Traverse, Ränge */
  base=document.createElement("canvas"); base.width=cv.width; base.height=cv.height;
  var g=base.getContext("2d"); g.setTransform(D,0,0,D,0,0);
  var sky=g.createLinearGradient(0,0,0,full?h:170); sky.addColorStop(0,"#0c1a24"); sky.addColorStop(1,"#070c12"); g.fillStyle=sky; g.fillRect(0,0,w,h);
  g.strokeStyle="#1d3140"; g.lineWidth=1.5; g.beginPath(); g.moveTo(0,5); g.lineTo(w,5); g.moveTo(0,17); g.lineTo(w,17);
  for(x=0;x<w;x+=14){ g.moveTo(x,17); g.lineTo(x+7,5); g.lineTo(x+14,17); } g.stroke();
  seats=[]; var seed=7; function rd(){ seed=(seed*16807)%2147483647; return seed/2147483647; }
  var end=full?h+30:b.t+26, row=0, s=full?30:26; y=full?52:50;
  while(y<end){
    var gap=s*0.74, n=Math.ceil(w/gap)+2, off0=(row%2)*gap/2;
    g.fillStyle="rgba(0,178,202,"+(0.05+Math.min(row,6)*0.008)+")"; g.fillRect(0,y+s*0.42,w,1.2);
    for(var i=-1;i<n;i++){
      x=i*gap+off0+(rd()-0.5)*gap*0.25; var k=rd(), z=rd(), q=rd();
      if(q<0.06) continue;
      if(full?(x>b.l-s*0.1&&x<b.r+s*0.1&&y>b.t-s*0.1&&y<b.b+s*0.8):(y>b.t+14&&x>b.l+10&&x<b.r-10)) continue;
      seats.push({x:x,y:y,s:s,c:k<0.72?Math.floor(k/0.24):3+Math.floor((k-0.72)/0.0934)%3,r:z,f:2.6+q*1.6,p:q*6.28,a:0.5+Math.min(row,5)*0.09,st:z>0.93?(k<0.5?"#00B2CA":"#3DDC97"):""});
    }
    y+=s*0.72; s*=full?1.055:1.09; row++;
  }
  draw(); 
}
function beam(x,ang,col,al){
  var L=Math.max(260,Math.min(H,900)), hw=0.13, x1=x+Math.sin(ang-hw)*L, x2=x+Math.sin(ang+hw)*L, y2=17+Math.cos(ang)*L;
  var gr=cx.createLinearGradient(x,17,x+Math.sin(ang)*L,y2); gr.addColorStop(0,"rgba("+col+","+al+")"); gr.addColorStop(1,"rgba("+col+",0)");
  cx.fillStyle=gr; cx.beginPath(); cx.moveTo(x-3,17); cx.lineTo(x1,y2); cx.lineTo(x2,y2); cx.lineTo(x+3,17); cx.fill();
}
function draw(){
  if(!base) return;
  cx.setTransform(1,0,0,1,0,0); cx.globalAlpha=1; cx.drawImage(base,0,0); cx.setTransform(D,0,0,D,0,0);
  var i,p,o,up,yy;
  for(i=0;i<seats.length;i++){
    p=seats[i]; o=0; up=0;
    if(E>0.02&&p.r<E*1.15){
      if(p.r<E*1.5-0.85) o=3; else o=Math.sin(T*p.f*6.28+p.p)>0?1:2;
      up=Math.abs(Math.sin(T*p.f*2.4+p.p))*p.s*0.1*E;
    }
    yy=p.y-p.s/2-up; cx.globalAlpha=Math.min(1,p.a+E*0.18);
    cx.drawImage(sprites[p.c][o],p.x-p.s*0.75,yy-p.s*0.25,p.s*1.5,p.s*1.5);
    if(p.st){ var sw=Math.sin(T*2.2+p.p)*0.35*E, hx=p.x+p.s*0.42, hy=yy+p.s*0.35; cx.globalAlpha=0.5+E*0.35; cx.strokeStyle=p.st; cx.lineWidth=Math.max(1.6,p.s*0.075); cx.lineCap="round"; cx.beginPath(); cx.moveTo(hx,hy); cx.lineTo(hx+Math.sin(sw+0.15)*p.s*0.55,hy-Math.cos(sw+0.15)*p.s*0.55); cx.stroke(); }
  }
  cx.globalAlpha=1; cx.globalCompositeOperation="lighter";
  var al=0.09+E*0.09, n=W>900?6:4;
  for(i=0;i<n;i++) beam(W*(i+0.5)/n,(i%2?-0.32:0.32)+Math.sin(T*0.7+i*1.3)*0.16,gold>0.3&&i%2?"255,209,102":(i%3===2?"61,220,151":"0,178,202"),al.toFixed(3));
  cx.globalCompositeOperation="source-over";
  signs.forEach(function(s){
    var a=Math.min(1,s.t/0.35,(s.d-s.t)/0.4); if(a<=0) return;
    cx.font="700 "+s.fs+"px Outfit,sans-serif"; var tw=cx.measureText(s.x).width+18, th=s.fs*1.7, sy=s.y-th-6+(1-a)*18;
    cx.save(); cx.globalAlpha=a; cx.translate(s.px,sy+th/2); cx.rotate(s.a+Math.sin(T*2.4+s.a*9)*0.03);
    cx.fillStyle="#30414e"; cx.fillRect(-1.5,th/2,3,16); cx.fillStyle="#E8F0F5"; cx.beginPath(); if(cx.roundRect) cx.roundRect(-tw/2,-th/2,tw,th,5); else cx.rect(-tw/2,-th/2,tw,th); cx.fill();
    cx.fillStyle="#04303a"; cx.textAlign="center"; cx.textBaseline="middle"; cx.fillText(s.x,0,1); cx.restore();
  });
}
function loop(t){
  raf=0; if(!X.el.arena.getClientRects().length||off()){ E=0; signs=[]; last=0; return; }
  var dt=last?Math.min(0.1,(t-last)/1000):0.016;
  if(last&&t-last<30){ raf=requestAnimationFrame(loop); return; }
  last=t; T+=dt; E=Math.max(0,E-dt*fall*(hush?2.2:1)); gold=Math.max(0,gold-dt*0.5);
  signs.forEach(function(s){ s.t+=dt; if(hush&&s.d-s.t>0.4) s.d=s.t+0.4; }); signs=signs.filter(function(s){ return s.t<s.d; });
  draw();
  if(E>0||signs.length) raf=requestAnimationFrame(loop); else last=0;
}
function cheer(p,dur,nSigns){
  hush=false; X.el.arena.classList.remove("ta-hush");
  if(moving()){
    E=Math.max(E,p); fall=1/dur;
    if(nSigns&&seats.length){
      var cu=el.cube.getBoundingClientRect(), a=X.el.arena.getBoundingClientRect(), full=X.isFull(), b=box();
      var ok=seats.filter(function(q){ return q.y>70&&q.x>60&&q.x<W-60&&(full?(q.x<b.l-62||q.x>b.r+62):(q.y<b.t-4&&q.y>84&&(q.x<cu.left-a.left-70||q.x>cu.right-a.left+70))); });
      for(var i=0;i<nSigns&&ok.length;i++){
        var q=ok[Math.floor(Math.random()*ok.length)];
        signs.push({x:SIGNS[Math.floor(Math.random()*SIGNS.length)],px:q.x,y:q.y-q.s*0.4,fs:full?15:13,a:rnd(-0.1,0.1),t:-i*0.18,d:dur+0.7});
        ok=ok.filter(function(z){ return Math.abs(z.x-q.x)>130||Math.abs(z.y-q.y)>70; });
      }
    }
    if(!raf) raf=requestAnimationFrame(loop);
  }
  applause(p,dur);
}
/* Applaus: leises, im Browser erzeugtes Klatschen; nur wenn der Ton im Tipptrainer eingeschaltet ist */
function applause(p,dur){
  var ac=X.ac(); if(!X.S.sound||!ac||mode()!=="on") return;
  try{
    if(!clapBuf){
      var sr=ac.sampleRate, len=Math.round(sr*4), i, k; clapBuf=ac.createBuffer(1,len,sr); var d=clapBuf.getChannelData(0);
      for(k=0;k<620;k++){ var at=Math.floor(Math.random()*(len-2600)), v=rnd(0.1,0.5), dec=rnd(180,520); for(i=0;i<2400;i++) d[at+i]+=(Math.random()*2-1)*v*Math.exp(-i/dec); }
    }
    if(clapSrc){ try{ clapSrc.stop(); }catch(e){} }
    var s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(), t=ac.currentTime, L=Math.min(3.6,dur+0.3), vol=0.018+p*0.05;
    s.buffer=clapBuf; f.type="bandpass"; f.frequency.value=1500; f.Q.value=0.6;
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.12); g.gain.setValueAtTime(vol,t+L*0.45); g.gain.linearRampToValueAtTime(0.0001,t+L);
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t,0,L); clapSrc=s;
  }catch(e){}
}

/* ---------- Anzeigen ---------- */
function count(){ return Object.keys(X.P.m||{}).length+Object.keys(X.P.gm||{}).length; }
function rankOf(n){ var r=0; RANKS.forEach(function(x,i){ if(n>=x[0]) r=i; }); return r; }
function paintRank(){
  var n=count(), r=rankOf(n), nx=RANKS[r+1];
  el.rank.innerHTML='<b>'+RANKS[r][1]+'</b> · '+(nx?'noch '+de(nx[0]-n)+' bis '+nx[1]:'höchster Rang')+'<div class="ta-rb"><i style="width:'+(nx?Math.round((n-RANKS[r][0])/(nx[0]-RANKS[r][0])*100):100)+'%"></i></div>';
  el.rank.title="Rang im Tipptrainer: Es zählt, wie viele Begriffe und Lücken du fehlerfrei geschafft hast (bisher "+de(n)+").";
  if(el.ladder) el.ladder.innerHTML=RANKS.map(function(x,i){ return '<li class="'+(i<=r?"ta-have":"")+(i===r?" ta-now":"")+'"'+(i===r?' aria-current="step"':'')+'><b>'+x[1]+'</b>ab '+de(x[0])+'</li>'; }).join("");
}
function paintMood(){
  var lit=Math.max(1,Math.round(mood/100*12)), m=mood>=85?3:mood>=55?2:mood>=22?1:0, h="";
  for(var i=0;i<12;i++) h+='<i class="'+(i<lit?"ta-lit":"")+'"></i>';
  el.mood.innerHTML='Publikum: <b>'+MOODS[m]+'</b><div class="ta-meter" aria-hidden="true">'+h+'</div>';
}
function idle(){
  var R=X.R(); el.c2.className="ta-c2";
  var m=R?Math.min(R.streak,5):0;
  el.c2.textContent=R&&R.state==="done"?"GG, WELL PLAYED!":(m>=2?"COMBO ×"+m:(R&&R.i>0?"KEEP GOING!":"READY?"));
  sub();
}
function sub(){
  var R=X.R(), hs=X.high();
  el.c1.innerHTML="<i></i>Tipp-Arena · Match "+de((X.P.n.rounds|0)+(R&&R.state==="done"?0:1));
  if(!R) return;
  el.c3.textContent=R.retry?"Training: zweite Chance":(!hs?"Hol dir deinen ersten Highscore":(R.score>=hs?"Neuer Highscore: "+de(R.score):(R.score?"Noch "+de(hs-R.score)+" bis zum Highscore":"Highscore: "+de(hs))));
}
function say(t,g,ms){ clearTimeout(flashT); el.c2.className="ta-c2 "+(g?"ta-gold":"ta-say"); el.c2.textContent=t; sub(); flashT=setTimeout(idle,ms||1700); }
function level(){ var R=X.R(), s=R?R.streak:0, c=X.el.arena.classList; c.toggle("ta-lv2",s>=3&&s<5); c.toggle("ta-lv3",s>=5); }
function medal(a){ return a>=97?["#FFD166","Goldmedaille","Mindestens 97 % Genauigkeit. Das Publikum steht!"]:a>=92?["#C9D6DF","Silbermedaille","Mindestens 92 % Genauigkeit. Gold gibt es ab 97 %."]:a>=85?["#E0A070","Bronzemedaille","Mindestens 85 % Genauigkeit. Silber gibt es ab 92 %."]:["#7AE7F5","Finisher-Medaille","Match zu Ende gespielt, das zählt. Bronze gibt es ab 85 % Genauigkeit."]; }
function award(d){
  var m=medal(d.acc), card=X.el.res.querySelector(".tt-card"); if(!card) return;
  var n=node("div","ta-award",'<svg viewBox="0 0 76 92" aria-hidden="true"><path d="M20 0h14l10 34H30z" fill="#00B2CA"/><path d="M56 0H42L32 34h14z" fill="#0b7485"/><circle cx="38" cy="60" r="29" fill="'+m[0]+'"/><circle cx="38" cy="60" r="22.5" fill="none" stroke="#0A0F14" stroke-opacity=".35" stroke-width="2"/><path d="M38 44l4.9 10 11 1.6-8 7.7 1.9 11L38 69.1l-9.8 5.2 1.9-11-8-7.7 11-1.6z" fill="#0A0F14" fill-opacity=".62"/></svg><div><b>'+m[1]+'</b><span>'+m[2]+'</span></div>');
  n.style.setProperty("--ta-m",m[0]); card.insertBefore(n,card.firstChild);
}
function setMode(m){
  X.S.arena=m; X.persist(); el.btn.textContent=MODES[m]; el.btn.setAttribute("aria-label",MODES[m].slice(3)+". Klicken zum Umschalten: an, ruhig, aus.");
  X.el.arena.classList.toggle("ta-off",m==="off"); E=0; signs=[]; hush=false; X.el.arena.classList.remove("ta-hush");
  if(m!=="on"&&clapSrc){ try{ clapSrc.stop(); }catch(e){} }
  layout();
}

/* ---------- Ereignisse aus tipptrainer.js ---------- */
var ON={
  attach:function(x){
    X=x; var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
    var A=X.el.arena; cv=node("canvas","ta-bg"); cv.setAttribute("aria-hidden","true"); A.insertBefore(cv,A.firstChild); cx=cv.getContext("2d");
    el.cube=node("div","ta-cube",'<p class="ta-c1"></p><p class="ta-c2"></p><p class="ta-c3"></p>'); el.cube.setAttribute("aria-hidden","true"); A.insertBefore(el.cube,cv.nextSibling);
    el.c1=el.cube.children[0]; el.c2=el.cube.children[1]; el.c3=el.cube.children[2];
    var k=X.el.stage.querySelector(".tt-kind"); el.rank=node("div","ta-rank"); el.mood=node("div","ta-mood"); k.insertBefore(el.rank,k.firstChild); k.appendChild(el.mood);
    el.btn=node("button","tt-btn"); el.btn.type="button"; el.btn.title="Publikum: an (jubelt nach jedem Wort), ruhig (stehendes Bild, kein Applaus) oder aus";
    X.el.sound.parentNode.insertBefore(el.btn,X.el.sound);
    el.btn.addEventListener("click",function(){ var o=["on","calm","off"]; setMode(o[(o.indexOf(mode())+1)%3]); if(!X.el.stage.hidden) X.el.inp.focus(); });
    el.ladder=node("ol","ta-ladder"); el.ladder.setAttribute("aria-label","Ränge: Anzahl fehlerfreier Begriffe und Lücken"); X.el.prog2.parentNode.insertBefore(el.ladder,X.el.prog2);
    seen=rankOf(count()); makeSprites(); paintRank(); paintMood(); setMode(mode());
    var rt=0; function again(){ clearTimeout(rt); rt=setTimeout(layout,60); }
    if(window.ResizeObserver){ var ro=new ResizeObserver(again); [A,X.el.stage,X.el.res,X.el.sofa].forEach(function(n){ ro.observe(n); }); } else window.addEventListener("resize",again);
  },
  round:function(){ mood=0; hush=false; passed=false; X.el.arena.classList.remove("ta-hush"); clearTimeout(flashT); paintMood(); level(); idle(); },
  prog:paintRank,
  key:function(){ if(!hush&&mode()!=="off"){ hush=true; X.el.arena.classList.add("ta-hush"); } },
  miss:function(){ mood=Math.max(0,mood-5); paintMood(); level(); },
  word:function(d){
    mood=Math.min(100,mood+(d.clean?14+d.mult*2:5)); paintMood(); level();
    var r=rankOf(count()), hs=X.high(), R=X.R();
    if(r>seen){ seen=r; say("RANK UP: "+RANKS[r][1].toUpperCase(),1,2600); gold=1; cheer(1,1.9,3); return; }
    if(!R.retry&&hs&&!passed&&R.score>hs){ passed=true; say("NEW HIGHSCORE!",1,2600); gold=1; cheer(1,1.9,3); return; }
    if(d.clean&&d.mult>=5){ say("UNSTOPPABLE!",1); gold=1; cheer(0.85,1.3,2); }
    else if(d.clean&&d.mult>=3){ say("ON FIRE ×"+d.mult,1); gold=0.7; cheer(0.7,1.1,1); }
    else if(d.clean) { say(d.fast?"SO FAST!":"NICE!"); cheer(0.5,0.9,0); }
    else { say("GOOD TRY!"); cheer(0.24,0.7,0); }
  },
  done:function(d){ clearTimeout(flashT); idle(); if(off()) return; award(d); layout(); gold=1; cheer(d.acc>=92?1:0.75,d.acc>=92?3.2:2.2,d.acc>=92?4:2); },
  sofa:function(on){ hush=false; X.el.arena.classList.remove("ta-hush"); clearTimeout(flashT); if(on){ E=0; signs=[]; el.c2.className="ta-c2"; el.c2.textContent="SOFA-MODUS"; el.c3.textContent="Zurücklehnen und mitlesen"; } else idle(); }
};
window.GWArena={on:function(n,d){ if(n==="attach"||X) if(ON[n]) ON[n](d); }};
})();
