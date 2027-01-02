/* Jackpot-Automat (automat/, 2.1.2027, Wunsch von Kip): ein Spielautomat zum Lernen. Jede zum ersten Mal richtig beantwortete Multiple-Choice-Frage gibt Punkte und eine Drehung; die Drehung bringt Bonuspunkte und ab und zu einen Jackpot.
   REGELN (Kips Vorgaben): Es geht nur um die Lernpunkte des Gateways. Kein Geld und nichts, was danach aussieht oder klingt: keine Münzen, Scheine, Währungszeichen, Einsätze, Guthaben oder „Auszahlung“.
   Niemand kann Punkte einsetzen oder verlieren. Drehen kann nur, wer eine Frage richtig beantwortet hat. Die Chancen stehen offen auf der Seite (Tabelle in tools/build_topics.py, AUT), Beinahe-Treffer werden nicht gestellt.
   Fragen: dieselben wie auf der Seite Quiz (GWQuizGen aus quiz/quiz.js: base, form, parse, build, lucky). Einmal-Regel aus geloest.js (GWDone): gelöste Fragen kommen nicht wieder und geben kein zweites Mal Punkte oder Drehungen.
   Speicher: jkProg1 {p Punkte, n richtige Antworten, s Drehungen, j [Mini,Maxi,Mega] geholt, m richtige Antworten seit dem letzten Jackpot je Art, d Drehungen seit dem letzten Jackpot, b bester Bonus, o offene Drehung, u Bonus einer laufenden Drehung}, jkSet1 {snd, auto, c}.
   Rangliste: Werkzeug "jk" (rangliste.js), Fortschritts-Code: gateway/progress.js, Meilensteine: meilensteine/meilen.js.
   Bilder: 3D-Modelle aus tools/automat/ (symbole.py, gehaeuse.py, bilder.py). LAGE in lage.js = Lage der Bildschirme in Prozent des Bildes, gebaut von bilder.py. */
(function(){
"use strict";
var D=document, W=window, Q=W.GWQuizGen, L=W.GWAutomatLage, PK="jkProg1", SK="jkSet1", host=D.getElementById("jk"); if(!host||!Q||!L) return;
var BASE="automat/", RED=W.matchMedia&&W.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ---------- Werte zum Einstellen ---------- */
var PT=10, BONUS=5, BFROM=3;                                            /* wie im Quiz: 10 je Antwort, ab der 3. in Folge +5 */
var JP=[["Mini",50,1,1/20],["Maxi",150,2,1/60],["Mega",500,5,1/200]];   /* Name, Startwert, Zuwachs je richtiger Antwort, Chance je Drehung */
var LATE=25;                                                            /* spätestens bei dieser Drehung ohne Jackpot kommt der Mini-Jackpot */
var C3=.26, C4=.07, C5=.02, CX=.04, XN=3;                               /* 3, 4, 5 gleiche; Extra-Drehungen und ihre Anzahl */
var SYM=["sieben","stern","glocke","kirsche","chip","wolke","schild","server","extra"], DE=["Sieben","Stern","Glocke","Kirsche","Prozessor","Cloud","Schild","Server","Extra"];
var TOP={0:1,1:1,2:1}, V={3:[15,30],4:[40,75],5:[100,0]};               /* Bonus: [einfaches Symbol, Sieben/Stern/Glocke]; fünf davon sind ein Jackpot */
var JSYM=[2,1,0];                                                       /* Mini = Glocken, Maxi = Sterne, Mega = Siebenen */

function $(i){ return D.getElementById(i); }
function rnd(n){ return Math.floor(Math.random()*n); }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function cd(s){ return esc(s).replace(/`([^`]+)`/g,"<code>$1</code>"); }
function qt(s){ s=String(s); var i=s.indexOf("\n"); return i<0?cd(s):cd(s.slice(0,i))+'<code class="jk-code">'+esc(s.slice(i+1))+"</code>"; }
function mix(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=rnd(i+1),x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function get(k){ try{ var o=JSON.parse(localStorage.getItem(k)||"null"); return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }catch(e){ return {}; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function prog(){ var p=get(PK); ["p","n","s","d","b","o","u"].forEach(function(k){ p[k]=+p[k]||0; }); ["j","m"].forEach(function(k){ if(!Array.isArray(p[k])||p[k].length!==3) p[k]=[0,0,0]; }); return p; }
var P=prog(), set=get(SK); if(set.snd==null) set.snd=1;
function save(){ put(PK,P); }
if(P.u){ P.p+=P.u; P.u=0; save(); }                                     /* Seite während einer Drehung verlassen: Der Bonus war schon sicher */
W.addEventListener("storage",function(e){ if(e.key===PK&&!R.on){ P=prog(); hud(); } });
function jack(i){ return JP[i][1]+JP[i][2]*P.m[i]; }

/* ---------- Ton ---------- */
var AC=null, NB=null;
function ctx(){ if(!set.snd) return null; try{ AC=AC||new (W.AudioContext||W.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); return AC; }catch(e){ return null; } }
function tone(f,d,v,at,type){ var a=ctx(); if(!a) return; var o=a.createOscillator(), g=a.createGain(), t=a.currentTime+(at||0); o.type=type||"triangle"; o.frequency.value=f; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(v||.08,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(g).connect(a.destination); o.start(t); o.stop(t+d+.03); }
function noise(d,f,v,at){ var a=ctx(); if(!a) return; if(!NB){ NB=a.createBuffer(1,a.sampleRate,a.sampleRate); var c=NB.getChannelData(0); for(var i=0;i<c.length;i++) c[i]=Math.random()*2-1; } var s=a.createBufferSource(), b=a.createBiquadFilter(), g=a.createGain(), t=a.currentTime+(at||0); s.buffer=NB; b.type="bandpass"; b.frequency.value=f; b.Q.value=1.2; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(b).connect(g).connect(a.destination); s.start(t); s.stop(t+d); }
var SND={
  ok:function(n){ tone(660,.14); tone(880,.2,.08,.09); if(n>=BFROM) tone(1175,.28,.07,.18); }, no:function(){ tone(196,.3,.05,0,"sine"); tone(147,.36,.05,.1,"sine"); },
  press:function(){ noise(.07,900,.22); tone(120,.09,.14,0,"sine"); }, tick:function(){ noise(.022,2600,.035); }, stop:function(i){ noise(.09,380+i*40,.34); tone(92+i*7,.13,.16,0,"sine"); },
  win:function(n){ [523,659,784,1047,1319].slice(0,n).forEach(function(f,i){ tone(f,.3,.08,i*.1); tone(f*2,.2,.03,i*.1,"sine"); }); },
  jack:function(t){ var s=[523,659,784,1047,784,1047,1319,1568,1319,1568,2093], i, r; for(r=0;r<=t;r++) for(i=0;i<s.length;i++){ tone(s[i],.34,.075,(r*s.length+i)*.115); tone(s[i]/2,.3,.05,(r*s.length+i)*.115,"sine"); } for(i=0;i<14+t*10;i++) tone(2093+rnd(5)*180,.5,.022,.3+i*.13,"sine"); },
  up:function(){ tone(1400+rnd(3)*120,.05,.025,0,"sine"); } };

/* ---------- Aufbau ---------- */
function tool(id,txt,ic,tip,press){ return '<button type="button" id="'+id+'" title="'+tip+'" aria-label="'+(txt||tip)+'"'+(press==null?"":' aria-pressed="'+!!press+'"')+'><span aria-hidden="true">'+ic+'</span>'+(txt?'<span class="jk-tl">'+txt+"</span>":"")+"</button>"; }
host.innerHTML='<div class="jk-bar"><div class="jk-th"><small id="jkKick">Jackpot-Automat</small><b id="jkTitle">Wird geladen …</b></div><div class="jk-tools">'+
  tool("jkTopic","Thema wechseln","🔀","Lernfeld oder anderes Thema wählen")+tool("jkDice","Zufall","🎲","Zufällige Themen aus dem ganzen Gateway")+tool("jkAuto","Selbst drehen","↻","Nach jeder richtigen Antwort drehen die Walzen von selbst",set.auto)+
  tool("jkSnd","",set.snd?"🔊":"🔇","Ton an oder aus",set.snd)+(D.fullscreenEnabled?tool("jkFull","","⛶","Vollbild"):"")+'<a href="tech-arcade/" id="jkX" title="Automat schließen, zurück zur Spielhalle" aria-label="Automat schließen"><span aria-hidden="true">✕</span></a></div></div>'+
  '<div class="jk-room" id="jkRoom"><div class="jk-stage" id="jkStage"><div class="jk-img" id="jkImg" aria-hidden="true"></div><div class="jk-img jk-gold" id="jkGold" aria-hidden="true"></div><div class="jk-on" id="jkOn" aria-hidden="true"></div>'+
  '<div class="jk-scr jk-kopf" id="jkKopf">'+[2,1,0].map(function(i){ return '<div class="jk-j jk-j'+i+'" data-j="'+i+'"><small>'+JP[i][0]+'-Jackpot</small><b id="jkJ'+i+'">0</b><i>Punkte</i></div>'; }).join("")+"</div>"+
  '<canvas class="jk-reel" id="jkReel" role="img" aria-label="Fünf Walzen"></canvas><div class="jk-line" id="jkLine" aria-hidden="true"></div><div class="jk-glass" id="jkGlass" aria-hidden="true"></div>'+
  '<div class="jk-scr jk-frage" id="jkFrage"></div><div class="jk-pan" id="jkLinks"><small>Deine Punkte</small><b id="jkPts">0</b></div><div class="jk-pan" id="jkRechts"><small id="jkRl">Serie</small><b id="jkSer">0</b></div>'+
  '<button type="button" class="jk-btn" id="jkBtn" disabled><span id="jkBt">Drehen</span></button><canvas class="jk-fx" id="jkFx" aria-hidden="true"></canvas><div class="jk-big" id="jkBig" hidden><small></small><b></b><span></span></div></div></div>'+
  '<div class="jk-pick" id="jkPick" hidden><div class="jk-pk"><div class="jk-ph"><h2>Thema wählen</h2><button type="button" id="jkPx" aria-label="Auswahl schließen">✕</button></div><div id="jkForm"></div></div></div><p class="jk-sr" id="jkSay" role="status"></p>';
var stage=$("jkStage"), F=$("jkFrage"), B=$("jkBtn"), cv=$("jkReel"), cx=cv.getContext("2d");
function say(t){ $("jkSay").textContent=t; }
/* Der Automat füllt immer den ganzen Platz (Kips Wunsch, 2.1.2027): im Vollbild den Bildschirm, sonst das Fenster unter dem Menü.
   Quer oder hoch entscheidet die Form des Platzes. Ist er höher als das Bild, wächst nur der Fragen-Bildschirm: CUT = Streifen des Bildes (Prozent oben, unten), der gedehnt wird; alles darunter rutscht um --ex nach unten.
   Ist er breiter, zeigt .jk-room daneben den unscharfen Raum. */
var mode="", CUT={q:[56,28],h:[48,24]}, ex=0;
function place(){
  var full=D.fullscreenElement===host, nav=D.querySelector("nav.gnav,nav.site"), vw=full?host.clientWidth:D.body.getBoundingClientRect().width, nh=!full&&nav&&/sticky|fixed/.test(getComputedStyle(nav).position)?Math.max(0,nav.offsetHeight+(parseFloat(getComputedStyle(nav).top)||0)):0;
  host.style.setProperty("--vw",vw+"px"); host.style.setProperty("--nh",nh+"px");
  var bar=host.querySelector(".jk-bar"), vh=Math.max(200,(full?host.clientHeight:W.innerHeight-nh)-bar.offsetHeight), m=vw<560&&vw<W.innerHeight||vw/vh<.8?"h":"q", Z=L[m], ar=Z.ar[0]/Z.ar[1];
  var w=Math.min(vw,Math.max(vh*ar,m==="q"?720:540)), h=Math.max(vh,w/ar); ex=Math.round(h-w/ar);
  if(mode!==m){ mode=m; host.setAttribute("data-m",m); var c=CUT[m], k=100/ar;   /* k: Bildhöhe in cqw */
    [["jkImg",""],["jkGold","-gold"]].forEach(function(x){ var e=$(x[0]).style; e.borderImage='url("'+BASE+"bilder/g-"+m+x[1]+'.webp") '+c[0]+"% 0 "+c[1]+"% 0 fill / "+(c[0]*k/100)+"cqw 0 "+(c[1]*k/100)+"cqw 0 stretch"; }); $("jkOn").style.backgroundImage='url("'+BASE+"bilder/g-"+m+'-an.webp")';
    [["jkKopf","kopf"],["jkReel","walzen"],["jkGlass","walzen"],["jkFrage","frage",1],["jkLinks","links",2],["jkRechts","rechts",2],["jkBtn","knopf",2],["jkOn","an",2],["jkBig","frage",1]].forEach(function(x){ var r=Z[x[1]], s=$(x[0]).style, t=r[1]*k/100+"cqw", g=r[3]*k/100+"cqw"; s.left=r[0]+"%"; s.width=r[2]+"%"; s.top=x[2]===2?"calc("+t+" + var(--ex))":t; s.height=x[2]===1?"calc("+g+" + var(--ex))":g; });
    var z=Z.walzen, y=z[3]*.36; $("jkLine").style.cssText="left:"+(z[0]-.6)+"%;width:"+(z[2]+1.2)+"%;top:"+(z[1]+z[3]/2-y/2)*k/100+"cqw;height:"+y*k/100+"cqw"; }
  stage.style.width=w+"px"; stage.style.height=h+"px"; stage.style.setProperty("--ex",ex+"px"); host.classList.toggle("jk-wide",vw-w>8);
  size(); fit();
}

/* ---------- Walzen ---------- */
var IMG=[], BL=[], ready=0, R={on:false,r:[],win:null}, STEP=32*Math.PI/180;
SYM.forEach(function(s,i){ var m=new Image(); m.onload=function(){ var b=D.createElement("canvas"); b.width=b.height=128; var c=b.getContext("2d"), k; c.globalAlpha=.13; for(k=-6;k<=6;k++) c.drawImage(m,0,k*7,128,128); BL[i]=b; IMG[i]=m; if(++ready===SYM.length) draw(); }; m.src=BASE+"bilder/s-"+s+".webp"; });
(function(){ for(var i=0;i<5;i++) R.r.push({s:[0,1,2,3,4,5,6].map(function(){ return rnd(8); }),p:2,v:0}); R.r.forEach(function(r,i){ r.s[3]=[0,1,2,0,1][i]; }); })();
var cw=0, ch=0;
function size(){ var b=cv.getBoundingClientRect(), d=Math.min(2,W.devicePixelRatio||1), w=Math.round(cv.clientWidth*d), h=Math.round(cv.clientHeight*d); if(!b.width) return; if(w!==cw||h!==ch){ cw=cv.width=w; ch=cv.height=h; } draw(); }
/* Walze als Zylinder: Jedes Symbol wird in waagerechten Streifen gezeichnet und nach oben und unten gestaucht. p = Nummer des Symbols in der Mitte der oberen sichtbaren Reihe */
function draw(t){
  if(!cw) return; var Z=L[mode], wz=Z.walzen, n, k, i; cx.clearRect(0,0,cw,ch);
  for(n=0;n<5;n++){
    var r=R.r[n], q=Z.rollen[n], x=(q[0]-wz[0])/wz[2]*cw, w=q[2]/wz[2]*cw, rad=ch*.5/Math.sin(STEP*1.5), g=cx.createLinearGradient(0,0,0,ch);
    g.addColorStop(0,"#8d897d"); g.addColorStop(.22,"#e4dfd0"); g.addColorStop(.5,"#fffdf4"); g.addColorStop(.78,"#e4dfd0"); g.addColorStop(1,"#8d897d"); cx.fillStyle=g; cx.fillRect(x,0,w,ch);
    var c=r.p+1, a=Math.floor(c-1.6), e=Math.ceil(c+1.6), sz=Math.min(w*.94,rad*STEP*.93), fast=r.v>9;
    for(k=a;k<=e;k++){
      var s=r.s[(k%r.s.length+r.s.length)%r.s.length], im=fast?BL[s]:IMG[s], th=(k-c)*STEP; if(!im) continue;
      var on=R.win&&R.win[n]===k, pu=on&&t?1+.07*Math.sin(t/150):1, half=sz*pu/2/rad, N=fast?6:18, iw=im.width, ih=im.height;
      cx.globalAlpha=R.win&&!on?.34:1;
      if(!fast){ var ty=ch/2+Math.sin(th+half*.62)*rad; cx.save(); cx.globalAlpha*=.2; cx.fillStyle="#3b3324"; cx.beginPath(); cx.ellipse(x+w/2+w*.02,ty,sz*.3,sz*.06*Math.cos(th),0,0,7); cx.fill(); cx.restore(); }
      for(i=0;i<N;i++){ var t0=th-half+2*half*i/N, t1=th-half+2*half*(i+1)/N; if(t1<-1.5||t0>1.5) continue; var y0=ch/2+Math.sin(t0)*rad, y1=ch/2+Math.sin(t1)*rad; if(y1<0||y0>ch) continue; cx.drawImage(im,0,ih*i/N,iw,ih/N,x+w/2-sz*pu/2,y0,sz*pu,y1-y0+.7); }
      cx.globalAlpha=1;
    }
    g=cx.createLinearGradient(0,0,0,ch); g.addColorStop(0,"rgba(4,8,14,.78)"); g.addColorStop(.17,"rgba(4,8,14,.18)"); g.addColorStop(.36,"rgba(4,8,14,0)"); g.addColorStop(.64,"rgba(4,8,14,0)"); g.addColorStop(.83,"rgba(4,8,14,.18)"); g.addColorStop(1,"rgba(4,8,14,.8)"); cx.fillStyle=g; cx.fillRect(x,0,w,ch);
    g=cx.createLinearGradient(x,0,x+w,0); g.addColorStop(0,"rgba(0,0,0,.34)"); g.addColorStop(.09,"rgba(0,0,0,0)"); g.addColorStop(.91,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.34)"); cx.fillStyle=g; cx.fillRect(x,0,w,ch);
  }
}
/* Erst das Ergebnis, dann das Bild dazu. Nur die mittlere Reihe zählt, von links. Die übrigen Felder sind zufällig. */
function roll(extra){
  var x=Math.random(), o={k:"",pts:0,mid:[],jp:-1,cnt:0}, i, c=0;
  P.d++;
  if(P.d>=LATE) o.jp=0;
  for(i=2;i>=0;i--){ if(x>=c&&x<c+JP[i][3]){ o.jp=i; } c+=JP[i][3]; }
  if(o.jp>=0){ o.k="jack"; o.cnt=5; o.pts=jack(o.jp); o.mid=[0,0,0,0,0].map(function(){ return JSYM[o.jp]; }); P.m[o.jp]=0; P.j[o.jp]++; P.d=0; return o; }
  var n=x<(c+=C5)?5:x<(c+=C4)?4:x<(c+=C3)?3:x<(c+=CX)&&!extra?-1:0;
  if(n>0){ var s=n===5?3+rnd(5):rnd(8); o.k="line"; o.cnt=n; o.pts=V[n][TOP[s]?1:0]; for(i=0;i<5;i++) o.mid.push(i<n?s:other(s)); return o; }
  if(n<0){ o.k="extra"; var at=mix([0,1,2,3,4]).slice(0,3); for(i=0;i<5;i++) o.mid.push(at.indexOf(i)>=0?8:rnd(8)); if(three(o.mid)) o.mid[2]=o.mid[2]===8?8:other(o.mid[1]); return o; }
  do{ o.mid=[0,0,0,0,0].map(function(){ return rnd(8); }); }while(three(o.mid)); return o;
}
function other(s){ var x; do{ x=rnd(8); }while(x===s); return x; }
function three(m){ return m[0]===m[1]&&m[1]===m[2]; }
function spin(o,done){
  R.on=true; R.win=null; $("jkLine").classList.remove("on");
  var t0=performance.now(), last=t0, tk=0;
  R.r.forEach(function(r,i){ var at=Math.floor(r.p), v=[], k, n=RED?0:14+i*6; for(k=0;k<5;k++) v.push(r.s[((at-1+k)%r.s.length+r.s.length)%r.s.length]);
    /* Streifen: altes Bild unten, neues oben; die Walze läuft von oben nach unten, p sinkt */
    var neu=[rnd(8),rnd(8),o.mid[i],rnd(8),rnd(8)]; if(o.k==="extra"){ neu[1]=neu[3]=rnd(8); } r.s=neu.concat(Array.apply(null,{length:n}).map(function(){ return rnd(8); }),v); r.from=n+5+1; r.to=1; r.p=r.from; r.dur=RED?1:760+i*330; r.end=false; });
  function step(t){
    var all=true;
    R.r.forEach(function(r,i){ if(r.end) return; var k=Math.min(1,(t-t0)/r.dur), e, a=.16;   /* anfahren, gleichmäßig laufen, hart stoppen mit kleinem Nachfedern */
      if(k<a) e=k*k/(2*a); else e=k-a/2; e/=1-a/2; var p=r.from+(r.to-r.from)*e, dt=Math.max(1,t-last); r.v=Math.abs(p-r.p)/dt*1000; r.p=p;
      if(k>=1){ r.end=true; r.v=0; r.b=t; SND.stop(i); } else all=false; });
    R.r.forEach(function(r){ if(r.end&&r.b){ var b=(t-r.b)/190; if(b<1&&!RED){ r.p=r.to-.11*Math.sin(b*Math.PI)*(1-b*.4); all=false; } else r.p=r.to; } });
    if(t-tk>70&&!R.r[4].end){ tk=t; SND.tick(); } last=t; draw(t);
    if(all){ R.on=false; done(); } else requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function shine(o){ /* beteiligte Symbole hervorheben */
  R.win=o.mid.map(function(s,i){ return o.k==="extra"?(s===8?2:-9):i<o.cnt?2:-9; }); $("jkLine").classList.add("on"); var tag=R.win;
  (function f(t){ if(R.win!==tag) return; draw(t); if(!RED) requestAnimationFrame(f); })(0);
}

/* ---------- Licht, Konfetti, große Anzeige ---------- */
var goldT=0;
function gold(ms,cls){ var g=$("jkGold"); clearTimeout(goldT); g.className="jk-img jk-gold on"+(cls?" "+cls:""); goldT=setTimeout(function(){ g.className="jk-img jk-gold"; },ms); }
var fx=$("jkFx"), fc=fx.getContext("2d"), bits=[], fxOn=false, COL=["#00B2CA","#3DDC97","#FFD65C","#FF7A59","#B388FF","#F6FAFC"];
function confetti(n,all){ if(RED) return; var w=fx.width=stage.clientWidth, h=fx.height=stage.clientHeight, i; for(i=0;i<n;i++) bits.push({x:all?Math.random()*w:w/2+(Math.random()-.5)*w*.3,y:all?-20-Math.random()*h*.7:h*.35,vx:(Math.random()-.5)*(all?60:520),vy:all?90+Math.random()*120:-180-Math.random()*300,r:Math.random()*6,vr:(Math.random()-.5)*9,c:COL[i%6],s:5+Math.random()*6,l:all?6:2.6});
  if(fxOn) return; fxOn=true; var lt=0; requestAnimationFrame(function f(t){ var dt=lt?Math.min(.05,(t-lt)/1000):0; lt=t; fc.clearRect(0,0,fx.width,fx.height); bits=bits.filter(function(b){ return (b.l-=dt)>0&&b.y<fx.height+30; }); bits.forEach(function(b){ b.vy+=(all?40:420)*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.r+=b.vr*dt; fc.save(); fc.translate(b.x,b.y); fc.rotate(b.r); fc.globalAlpha=Math.min(1,b.l*2); fc.fillStyle=b.c; fc.fillRect(-b.s/2,-b.s/3*Math.abs(Math.cos(b.r*1.7)),b.s,b.s*.7*Math.abs(Math.cos(b.r*1.7))+1); fc.restore(); }); if(bits.length) requestAnimationFrame(f); else{ fxOn=false; fc.clearRect(0,0,fx.width,fx.height); } }); }
var bigT=0;
function big(small,val,note,ms){ var b=$("jkBig"); b.children[0].textContent=small; b.children[2].textContent=note||""; b.hidden=false; b.style.animation="none"; void b.offsetWidth; b.style.animation=""; if(typeof val==="number") count(b.children[1],0,val,Math.min(ms*.55,1600),"+"); else b.children[1].textContent=val; clearTimeout(bigT); bigT=setTimeout(function(){ b.hidden=true; },ms); }
function count(el,a,b,ms,pre){ if(RED||a===b){ el.textContent=(pre||"")+nf(b); return; } var t0=performance.now(), tk=0; el._c=t0; (function f(t){ if(el._c!==t0) return; var k=Math.min(1,Math.max(0,(t-t0)/ms)); el.textContent=(pre||"")+nf(a+(b-a)*(1-Math.pow(1-k,3))); if(t-tk>75&&ms>500&&k<1){ tk=t; SND.up(); } if(k<1) requestAnimationFrame(f); })(t0); }
var shown=null;
function hud(ms){ if(shown==null) $("jkPts").textContent=nf(P.p); else if(shown!==P.p) count($("jkPts"),shown,P.p,ms||350); shown=P.p; [0,1,2].forEach(function(i){ $("jkJ"+i).textContent=nf(jack(i)); }); right("Serie",S.streak); }
function right(l,v){ $("jkRl").textContent=l; $("jkSer").textContent=v; }

/* ---------- Fragen ---------- */
var S={q:[],i:null,streak:0,st:"load",any:true,T:null,run:0,extra:0,free:false}, FM=null, BB=null;
function fit(){ F.classList.remove("scroll"); var f=1+Math.min(.5,.5*ex/(F.clientHeight-ex||1)); F.style.setProperty("--f",f); var min=(innerWidth<361?12.5:14)/(parseFloat(getComputedStyle(F).fontSize)/f||14); while(F.scrollHeight>F.clientHeight+1&&f-.04>=min){ f-=.04; F.style.setProperty("--f",f); } F.classList.toggle("scroll",F.scrollHeight>F.clientHeight+1); }
function paint(h){ F.innerHTML=h; F.scrollTop=0; fit(); }
function btn(t,on){ $("jkBt").textContent=t; B.disabled=!on; host.classList.toggle("jk-lit",!!on); }
function head(T){ $("jkKick").textContent=S.free?"Wiederholung ohne Punkte und Drehungen":(S.any?"Zufall · ":"")+T.kick; $("jkTitle").textContent=T.title; $("jkTitle").lang=T.en?"en":"de"; }
function fail(){ S.st="fail"; btn("Neu",true); paint('<div class="jk-msg"><h3>Die Fragen konnten nicht geladen werden.</h3><p>Prüfe die Verbindung und drücke dann den Knopf.</p></div>'); }
/* code "" = zufällige Themen aus allen Rubriken, je Thema höchstens fünf Fragen */
function topic(code,free){
  var run=++S.run; S.free=!!free; S.any=!code; S.st="load"; btn("…",false); paint('<div class="jk-msg"><p>Die Fragen werden geladen …</p></div>'); set.c=code; put(SK,set);
  (code?Promise.resolve(code):Q.lucky(BB)).then(function(c){ if(!c) return null; return Q.build(c); }).then(function(T){
    if(run!==S.run) return; if(!T){ $("jkTitle").textContent="Zufall"; done(); return; }
    S.T=T; S.all=T.all; head(T); var d=W.GWDone, l=mix(T.pool); if(!free&&d) l=l.filter(function(q){ return !d.has(q.id); }); S.q=S.any?l.slice(0,5):l; next();
  }).catch(function(){ if(run===S.run) fail(); });
}
function done(){
  S.st="done"; btn("🎲",true); paint('<div class="jk-msg"><h3>'+(S.any?"Gerade keine offenen Fragen gefunden":"Alles gelöst!")+'</h3><p>'+(S.any?"Drücke den Knopf, um noch einmal zu würfeln, oder wähle ein Thema.":"Du hast alle Fragen dieser Auswahl schon richtig beantwortet. Jede Frage zählt nur einmal. Der Knopf bringt neue Fragen aus anderen Themen.")+'</p><p class="jk-acts"><button type="button" data-a="topic">Thema wählen</button>'+(S.any?"":'<button type="button" data-a="free">Ohne Punkte wiederholen</button>')+"</p></div>");
}
function next(){
  R.win=null; $("jkLine").classList.remove("on"); draw(); right("Serie",S.streak);
  if(!S.q.length){ if(S.any){ topic(""); return; } if(S.free){ topic(S.T.code); return; } done(); return; }
  var q=S.q.shift(), o=q.stay?q.o:mix(q.o); S.i={q:q,o:o,a:o.indexOf(q.o[0])}; S.st="ask"; btn(P.o?"Drehen":"?",!!P.o);
  paint('<p class="jk-q" id="jkQ" tabindex="-1"'+(q.de?"":' lang="en"')+">"+qt(q.q)+'</p><div class="jk-ops">'+o.map(function(x,i){ return '<button type="button" class="jk-o" data-i="'+i+'"><b>'+"ABCD".charAt(i)+"</b><span>"+cd(x)+"</span></button>"; }).join("")+"</div>");
  if(!q.de) [].forEach.call(F.querySelectorAll(".jk-o span"),function(x){ x.lang="en"; });
  if(S.touched) try{ $("jkQ").focus({preventScroll:true}); }catch(e){}
}
function answer(i){
  if(S.st!=="ask"||R.on) return; S.touched=1; if(W.GWWort) W.GWWort.note(S.T,S.i.q.q,S.i.q.o[S.i.q.a]); var I=S.i, q=I.q, ok=i===I.a, d=W.GWDone, neu=ok&&!S.free&&(!d||d.add(q.id)), pts=0, h;
  if(ok){ S.streak++; SND.ok(S.streak); if(neu){ pts=PT+(S.streak>=BFROM?BONUS:0); P.p+=pts; P.n++; P.m=P.m.map(function(x){ return x+1; }); P.o=1; save(); } }
  else{ S.streak=0; SND.no(); if(!S.free) S.q.splice(Math.min(S.q.length,4+rnd(3)),0,q); }
  h='<div class="jk-res '+(ok?"ok":"no")+'"><p class="jk-rt"><b>'+(ok?["Richtig!","Stimmt!","Genau!","Super!"][rnd(4)]:"Noch nicht")+"</b>"+(pts?"<span>+"+pts+" Punkte"+(pts>PT?" · Serie "+S.streak:"")+"</span>":ok?"":"<span>Die Frage kommt noch einmal.</span>")+'</p><p class="jk-rq" lang="en">'+qt(q.q)+"</p>"+
    (ok?"":'<p class="jk-ra no"><i aria-hidden="true">✕</i><span lang="en">'+cd(I.o[i])+"</span></p>")+'<p class="jk-ra ok"><i aria-hidden="true">✓</i><span lang="en">'+cd(q.o[0])+"</span></p>"+(q.e?'<p class="jk-re">'+cd(q.e)+"</p>":"")+'<p class="jk-acts jk-sm"><button type="button" data-a="rep">Frage melden</button></p></div>';
  paint(h); hud(); S.st=P.o?"spin":"next"; S.pick=i; btn(P.o?"Drehen":"Weiter",true); say((ok?"Richtig. "+(pts?pts+" Punkte. Du darfst drehen.":""):"Nicht richtig. Richtig ist: "+q.o[0])); try{ B.focus({preventScroll:true}); }catch(e){}
  if(P.o&&set.auto){ S.st="wait"; btn("…",false); setTimeout(go,650); }
}
function go(extra){
  if(R.on) return; extra=extra===true; if(!extra) S.back=S.st==="ask";
  if(!extra){ if(!P.o) return; P.o=0; } var o=roll(extra); P.s++; P.u=o.pts; if(o.pts>P.b) P.b=o.pts; if(o.k==="extra") S.extra=XN; save();
  S.st="roll"; btn("…",false); SND.press(); right(extra?"Extra-Drehung":"Bonus",extra?S.extra:"…");
  spin(o,function(){
    P.p+=P.u; P.u=0; save(); var wait=500;
    if(o.k){ shine(o); }
    if(o.k==="jack"){ var t=o.jp; right("Bonus","+"+nf(o.pts)); gold(5200+t*1400,"jk-j"); SND.jack(t); confetti(90+t*70,true); wait=RED?2500:4300+t*1300; big(JP[t][0]+"-Jackpot",o.pts,"Punkte",wait); say(JP[t][0]+"-Jackpot! "+o.pts+" Punkte."); }
    else if(o.k==="line"){ right("Bonus","+"+o.pts); gold(1500+o.cnt*250); SND.win(o.cnt); confetti(o.cnt>3?40:0); wait=o.cnt>4?2200:o.cnt>3?1500:900; if(o.cnt>3) big(o.cnt+"× "+DE[o.mid[0]],o.pts,"Punkte",wait); say(o.cnt+" mal "+DE[o.mid[0]]+". "+o.pts+" Bonuspunkte."); }
    else if(o.k==="extra"){ right("Extra","+"+XN); gold(1800); SND.win(4); wait=1700; big("Extra-Runde",XN+"×","Drehungen ohne neue Frage",wait); say(XN+" Extra-Drehungen."); }
    else{ right("Bonus","0"); wait=S.extra?250:120; say("Diesmal kein Bonus. Deine Punkte bleiben."); }
    hud2(o.pts);
    setTimeout(function(){ if(S.extra>0){ S.extra--; go(true); return; } if(S.back){ S.st="ask"; btn("?",false); return; } S.st="next"; btn("Weiter",true); try{ if(!host.contains(D.activeElement)||D.activeElement===D.body||D.activeElement===B) B.focus({preventScroll:true}); }catch(e){} },wait);
  });
}
function hud2(n){ var l=$("jkRl").textContent, v=$("jkSer").textContent; hud(n>200?1600:600); right(l,v); }
function press(){ S.touched=1; if(R.on||B.disabled) return; var s=S.st; if(s==="next"){ SND.press(); next(); } else if(s==="done"||s==="fail") topic(s==="done"?"":set.c||""); else go(); }

/* ---------- Bedienung ---------- */
F.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.dataset.i!=null) answer(+b.dataset.i); else if(b.dataset.a==="topic") pick(true); else if(b.dataset.a==="free") topic(S.T.code,true); else if(b.dataset.a==="rep"&&W.GWMelden){ if(D.fullscreenElement) D.exitFullscreen(); var I=S.i; W.GWMelden.open({q:I.q.q+"\n"+I.o.map(function(x,i){ return "ABCD".charAt(i)+") "+x; }).join("\n")+"\nLösung: "+I.q.o[0]+"\nMeine Wahl: "+I.o[S.pick],t:S.T.title,a:"Jackpot-Automat · "+S.T.kick}); } });
B.addEventListener("click",press);
D.addEventListener("keydown",function(e){
  if(e.ctrlKey||e.metaKey||e.altKey||!$("jkPick").hidden) { if(e.key==="Escape"&&!$("jkPick").hidden) pick(false); return; }
  var t=e.target, free=t===D.body||host.contains(t); if(!free||/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)||D.querySelector("dialog[open]")) return;
  var i="1234".indexOf(e.key); if(i<0||e.key.length!==1) i="abcd".indexOf(e.key.toLowerCase()); if(e.key.length===1&&i>=0&&S.st==="ask"){ e.preventDefault(); answer(i); return; }
  if((e.key==="Enter"||e.key===" ")&&!e.repeat&&!/^(BUTTON|A)$/.test(t.tagName)&&!B.disabled&&S.st!=="ask"){ e.preventDefault(); press(); }
});
function pick(on){ $("jkPick").hidden=!on; if(on){ var s=$("qgK"); if(s) s.focus({preventScroll:true}); } else $("jkTopic").focus({preventScroll:true}); }
function busy(){ return R.on||S.st==="roll"||S.st==="wait"||S.extra>0; }
$("jkTopic").onclick=function(){ if(!busy()&&FM) pick(true); }; $("jkPx").onclick=function(){ pick(false); }; $("jkPick").onclick=function(e){ if(e.target===this) pick(false); };
$("jkDice").onclick=function(){ if(busy()||!BB) return; S.touched=1; topic(""); };
$("jkAuto").onclick=function(){ set.auto=set.auto?0:1; put(SK,set); this.setAttribute("aria-pressed",!!set.auto); if(set.auto&&S.st==="spin") go(); };
$("jkSnd").onclick=function(){ set.snd=set.snd?0:1; put(SK,set); this.setAttribute("aria-pressed",!!set.snd); this.firstChild.textContent=set.snd?"🔊":"🔇"; if(set.snd) SND.ok(1); };
if($("jkFull")) $("jkFull").onclick=function(){ if(D.fullscreenElement) D.exitFullscreen(); else host.requestFullscreen().catch(function(){}); };
if(W.ResizeObserver) { var RO=new ResizeObserver(place), NV=D.querySelector("nav.gnav,nav.site"); RO.observe(host.querySelector(".jk-bar")); RO.observe(D.body); if(NV) RO.observe(NV); } W.addEventListener("resize",place); D.addEventListener("fullscreenchange",function(){ setTimeout(place,60); });
if(D.fonts&&D.fonts.ready) D.fonts.ready.then(fit);
place(); hud();
function boot(){
  Q.base().then(function(x){ BB=x; FM=Q.form($("jkForm"),x,function(code){ pick(false); S.touched=1; topic(code); });
    var g=$("qgGo"); g.textContent="An den Automaten"; ["qgSofaGo"].forEach(function(i){ var e=$(i); if(e) e.remove(); }); var l=host.querySelector(".qg-lucky"); if(l) l.remove();
    var h=location.hash.slice(1), c=Q.parse(h)?h:set.c&&Q.parse(set.c)?set.c:""; if(c) FM.set(Q.parse(c)); topic(c); }).catch(fail);
}
boot();
W.GWAutomat={roll:roll,P:function(){ return P; },S:S,R:R};   /* nur für tools/automat/pruefen.mjs und zum Ausprobieren */
})();
