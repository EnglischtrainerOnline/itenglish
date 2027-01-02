/* Spielhalle: game feel for all games at once. Loaded last; wraps functions of core.js and lobby.js.
   Arcade shell with a colour per category, title card, hearts, progress lights, combo, confetti, stars,
   word-game rooms (CSS by #play[data-g]), and the arcade hall with demo mode. Without this file everything still works.
   No flashing. With "reduce motion" there is no confetti, no zoom and no moving demo. */
{
const KC={Action:'#ff6b98',Sport:'#6fe08a','Fahren & Fliegen':'#ffb648',Geschick:'#bd9bff','Rätsel':'#55d6ff','Brett & Duell':'#ff8c62','Wörter':'#ffdc5c'};
const kOf=d=>KC[d.cat]||'#5fe3f3';
store.star=store.star||{};
/* Aussehen: juice.css (seit 2.1.2027 eigene Datei, in index.html eingebunden, damit es schon im ersten Bild gilt) */
/* ---------- on the stage ---------- */
const add=(tag,id)=>{const e=document.createElement(tag);e.id=id;e.setAttribute('aria-hidden','true');$('stage').appendChild(e);return e};
const jx=add('canvas','jx'),combo=$('hud').appendChild(Object.assign(document.createElement('span'),{id:'combo'})),intro=add('div','intro');intro.className='off';
$('hW').insertAdjacentHTML('afterend','<span id="pips" aria-hidden="true"></span>');
let bits=[],jr=0,jt=0;
function party(n,rain){if(calm)return;const w=jx.clientWidth,h=jx.clientHeight;if(!w)return;
  for(let i=0;i<n;i++){const l=i%2;bits.push(rain?{x:R()*w,y:-20-R()*h*.5,vx:rf(-30,30),vy:rf(90,220)}:{x:l?w+6:-6,y:h*rf(.75,.95),vx:(l?-1:1)*rf(160,520),vy:-rf(320,680)});Object.assign(bits[bits.length-1],{c:['#ffd65c','#6ff0ff','#ff7fb4','#8fe388','#fff'][i%5],a:R()*6,s:rf(6,11),l:rain?4:2})}
  if(!jr){jt=0;jr=requestAnimationFrame(jf)}}
function jf(t){const dt=jt?Math.min(.05,(t-jt)/1000):.016;jt=t;const w=jx.clientWidth,h=jx.clientHeight,x=jx.getContext('2d');if(jx.width!==w||jx.height!==h){jx.width=w;jx.height=h}x.clearRect(0,0,w,h);
  bits=bits.filter(b=>{b.vy+=520*dt*(b.l>2?.25:1);b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=6*dt;b.l-=dt;if(b.l<0||b.y>h+30)return false;x.save();x.translate(b.x,b.y);x.rotate(b.a);x.scale(1,Math.cos(b.a*1.7));x.globalAlpha=Math.min(1,b.l*2);x.fillStyle=b.c;x.fillRect(-b.s/2,-b.s/3,b.s,b.s*.66);x.restore();return true});
  jr=bits.length?requestAnimationFrame(jf):0}
const heat=g=>{const h=g.streak>=3;$('play').classList.toggle('hot',h);if(h)combo.textContent='COMBO ×'+g.streak};
const mk=makeG;makeG=function(def,W,H,demo){const g=mk(def,W,H,demo);if(demo)return g;g.log=[];const good=g.good,bad=g.bad;
  g.good=(w,p)=>{const r=good(w,p);g.log.push(1);g.zoom=1;party(g.streak>=3?34:14);heat(g);hud(g);return r};
  g.bad=w=>{bad(w);g.log.push(0);heat(g);hud(g)};return g};
let shown=0,sr=0;
const hud0=hud;hud=function(g){hud0(g);
  const goal=g.score;cancelAnimationFrame(sr);if(calm||goal<shown)shown=goal;const run=()=>{shown+=Math.ceil((goal-shown)/7);if(shown>goal)shown=goal;$('hS').textContent=shown.toLocaleString('de-DE');if(shown<goal)sr=requestAnimationFrame(run)};run();
  $('hL').innerHTML='♥'.repeat(Math.max(0,g.lives))+'<u>'+'♥'.repeat(Math.max(0,LIVES-g.lives))+'</u>';$('hL').setAttribute('aria-label',g.lives+' von '+LIVES);$('hL').setAttribute('role','img');
  $('pips').hidden=$('hWb').hidden;$('pips').innerHTML=Array.from({length:PER},(_,i)=>`<i class="${i<(g.log||[]).length?(g.log[i]?'r':'w'):i===(g.log||[]).length?'n':''}"></i>`).join('');if(g.streak<3)$('play').classList.remove('hot')};
/* light: soft zoom after a hit, darker corners, a few drifting motes */
const dg=drawG;drawG=function(g,ctx){ctx.save();if(g.zoom>0&&!calm){const z=1+g.zoom*g.zoom*.022;ctx.translate(g.W/2,g.H/2);ctx.scale(z,z);ctx.translate(-g.W/2,-g.H/2);g.zoom-=.045}dg(g,ctx);ctx.restore();
  if(g.def.clear)return; /* games with their own light */
  const v=ctx.createRadialGradient(g.W/2,g.H*.46,Math.min(g.W,g.H)*.42,g.W/2,g.H/2,Math.hypot(g.W,g.H)*.56);v.addColorStop(0,'#0000');v.addColorStop(1,'#02060f8c');ctx.fillStyle=v;ctx.fillRect(0,0,g.W,g.H);
  if(!calm)for(let i=0;i<12;i++){const x=(i*173+g.t*(6+i%4*3))%g.W,y=(i*97+Math.sin(g.t*.5+i)*22+g.H)%g.H;ctx.globalAlpha=.10+.07*Math.sin(g.t+i);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,1.6+i%3,0,TAU);ctx.fill()}ctx.globalAlpha=1};
/* title card, then GO! */
let it=[];const introOff=()=>{it.forEach(clearTimeout);it=[];ME.hold=false;intro.classList.add('off')};
intro.onpointerdown=e=>{e.preventDefault();introOff();if(ME.def&&!ME.def.dom)cv.focus({preventScroll:true})};
addEventListener('keydown',()=>{if(ME.hold)introOff()},true);
const st0=start;start=function(){const first=ME.fresh,d=ME.def;introOff();bits=[];shown=0;$('play').dataset.g=d.id;$('play').style.setProperty('--k',kOf(d));$('play').classList.remove('hot');st0();if(!ME.g)return;
  if(d.dom&&!d.step&&!first)return;
  intro.innerHTML=first?`<b>${esc(d.n)}</b><p>${esc(d.h)}</p><strong>Bereit?</strong>`:'<strong>Los!</strong>';intro.classList.remove('off');ME.hold=true;
  if(first)it.push(setTimeout(()=>{const s=intro.querySelector('strong');if(s)s.textContent='Los!'},2100));it.push(setTimeout(introOff,first?2700:600))};
$('bRe').onclick=()=>{if(ME.def&&ME.g){ME.def.end&&ME.def.end(ME.g);start()}};
const stop0=stop;stop=function(){introOff();stop0()};
/* stars */
const STAR='<svg viewBox="0 0 24 24" class="@" style="--i:#"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>';
const re0=results;results=function(g,won,text){re0(g,won,text);const all=g.right+g.missed.length,q=all?g.right/all:0,lost=won===false||g.lives<=0;
  const n=!g.right&&won!==true?0:lost?1:q>=.9||(!all&&won)?3:q>=.65?2:1,id=g.def.id;if(n>(store.star[id]||0)){store.star[id]=n;save()}
  $('oA').onclick=start;$('over').firstElementChild.insertAdjacentHTML('afterbegin',`<div class="st3" role="img" aria-label="${n} von 3 Sternen">${[0,1,2].map(i=>STAR.replace('@',i<n?'y':'').replace('#',i)).join('')}</div>`);$('play').classList.remove('hot');if(n)party(n*40,true)};

/* ---------- arcade hall ---------- */
const top=$('lobby').querySelector('.top');/* .topR (Datum, Meilensteine, Überrasch mich) und die Auswahl #pick stehen seit 2.1.2027 fest in index.html, damit beim Laden nichts springt */
$('hlP').insertAdjacentHTML('beforeend',`<section id="hl" aria-labelledby="hlK"><a id="show" href="#" tabindex="-1" aria-hidden="true"><canvas width="960" height="540"></canvas></a>
 <div><div class="hlh"><p class="hk" id="hlK">Spiel-Highlight</p><button type="button" class="dice" title="Würfeln: zufällig das nächste Spiel zeigen" aria-label="Würfeln: zufällig das nächste Spiel zeigen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg><span>Würfeln</span></button></div>
 <div class="tx"><div class="in"><p class="cat"></p><h2></h2><p class="ds"></p><p class="hw"></p></div></div><div class="ac"><a class="play" href="#">Jetzt spielen</a><span class="rec"></span></div></div></section>`);
const hl=$('hl'),show=$('show'),hq=s=>hl.querySelector(s);let scv=show.querySelector('canvas');
/* demo mode: the real game plays by itself with sample words */
function mkDemo(d){const g=makeG(d,960,540,true),pc=C,x=scv.getContext('2d');C=x;try{d.init&&d.init(g);d.begin&&d.begin(g);g.next();g.read=0;DEMOS[d.id]&&DEMOS[d.id](g);for(let i=0;i<(d.pre||70);i++){g.t+=1/60;d.step&&!g.lock&&d.step(g,1/60)}g.res=null;g.shake=0;g.toasts=[]}finally{C=pc}return g}
function runDemo(g,c,dt){const x=c.getContext('2d'),pc=C,s=store.snd,k=c.width/960;store.snd=false;C=x;try{tickG(g,dt);x.setTransform(k,0,0,k,0,0);x.save();x.beginPath();x.rect(0,0,960,540);x.clip();g.toasts=[];g.shake=0;g.def.draw(g,x);x.restore()}finally{C=pc;store.snd=s;x.setTransform(1,0,0,1,0,0)}}
/* Highlight: every game of GAMES, in random order. The rest of the order is kept in the browser, so all games
   have their turn (also across reloads) before one comes again. These games show a still picture instead of a demo: */
const still=d=>d.href||d.dom||d.id==='lampe'||d.id==='signal';
let hero=null,hov=null,cur=null,ht=0,pt=0;
function drawNext(){let k={};try{k=JSON.parse(localStorage.getItem('techArcadeHl'))||{}}catch(e){}
  const last=cur?cur.id:k.l;let r=(Array.isArray(k.r)?k.r:[]).filter(id=>GAMES.some(d=>d.id===id));
  if(!r.length){r=shuf(GAMES.map(d=>d.id));if(r[0]===last)r.push(r.shift())}
  const id=r.shift();try{localStorage.setItem('techArcadeHl',JSON.stringify({l:id,r}))}catch(e){}return GAMES.find(d=>d.id===id)}
const hlText=d=>{hq('.cat').textContent=d.cat;hq('h2').textContent=d.n;hq('.ds').textContent=d.d;hq('.hw').textContent=d.h||''};
/* room for the longest text, so that nothing below jumps when the game changes */
let hw=0;function hlSize(){const t=hq('.tx'),w=t.clientWidth;if(!w||w===hw)return;hw=w;let m=0;GAMES.forEach(d=>{hlText(d);m=Math.max(m,hq('.in').offsetHeight)});t.style.minHeight=m+'px';if(cur)hlText(cur)}
function hlRec(){const r=cur&&store.best[cur.id];hq('.rec').textContent=r?'Rekord '+r.toLocaleString('de-DE'):''}
function nextHero(){const d=cur=drawNext(),c=document.createElement('canvas');c.width=960;c.height=540;scv.replaceWith(c);scv=c;hero=null;
  try{if(still(d))thumb(c,d,960);else{hero=mkDemo(d);runDemo(hero,c,0)}}catch(e){hero=null}
  hl.style.setProperty('--k',kOf(d));show.style.setProperty('--k',kOf(d));[show,hq('.play')].forEach(a=>{a.href=d.href||'#'+d.id;d.href?a.target='_top':a.removeAttribute('target')});
  hlText(d);hlRec();hl.classList.remove('sw');void hl.offsetWidth;hl.classList.add('sw');ht=0}
hq('.dice').onclick=e=>{const b=e.currentTarget;hq('.tx').setAttribute('aria-live','polite');b.classList.remove('roll');void b.offsetWidth;b.classList.add('roll');nextHero()};
addEventListener('resize',hlSize);document.fonts&&document.fonts.ready.then(()=>{hw=0;hlSize()});
(function idle(t){requestAnimationFrame(idle);if($('lobby').hidden||t-pt<30||calm)return;const dt=Math.min(.05,(t-pt)/1000);pt=t;
  if(scv.getBoundingClientRect().bottom>0){ht+=dt;if(hero)try{runDemo(hero,scv,dt)}catch(e){hero=null}if(hl.matches(':hover,:focus-within'))ht=Math.min(ht,8);else if(ht>14){hq('.tx').removeAttribute('aria-live');nextHero()}}
  if(hov){try{hov.g=hov.g||mkDemo(hov.d);runDemo(hov.g,hov.c,dt);if(hov.g.t>14)hov.g=null}catch(e){hov=null}}})(0);
const find=e=>{const a=e.target.closest&&e.target.closest('#grid a'),c=a&&a.querySelector('canvas');if(!c)return;const d=GAMES.find(d=>d.id===c.dataset.id);if(!d||d.href||d.dom||hov&&hov.c===c)return;hov={c,d,g:null}};
$('grid').addEventListener('pointerover',find);$('grid').addEventListener('focusin',find);$('grid').addEventListener('pointerleave',()=>hov=null);$('grid').addEventListener('pointerout',e=>{if(hov&&!hov.c.closest('a').contains(e.relatedTarget))hov=null});
cards=function(){hlSize();hlRec();const f=$('find').value.trim().toLowerCase();document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat));hov=null;
  const l=GAMES.filter(d=>(cat==='Alle'||d.cat===cat)&&(d.n+' '+d.d+' '+d.cat).toLowerCase().includes(f)),tile=d=>{const n=store.star[d.id]||0;return`<li style="--k:${kOf(d)}"><a href="${d.href||'#'+d.id}"${d.href?' target="_top"':''}><canvas data-id="${d.id}" aria-hidden="true"></canvas><b>${esc(d.n)}</b><span>${esc(d.d)}</span>${store.best[d.id]?`<em>Rekord ${store.best[d.id].toLocaleString('de-DE')}</em>`:''}<div class="pad">${COL.map(c=>`<i style="background:${c}"></i>`).join('')}${d.href?'':`<u role="img" aria-label="${n} von 3 Sternen"><s>${'★'.repeat(n)}</s>${'★'.repeat(3-n)}</u>`}</div></a></li>`};
  $('grid').innerHTML=CATS.slice(1).map(c=>{const m=l.filter(d=>d.cat===c);return m.length?`<li class="row" role="heading" aria-level="2" style="--k:${KC[c]||'#5fe3f3'}">${esc(c)}</li>`+m.map(tile).join(''):''}).join('');
  $('none').hidden=!!l.length;document.querySelectorAll('#grid canvas').forEach(c=>io.observe(c))};
$('find').oninput=()=>cards();
nextHero();
}
