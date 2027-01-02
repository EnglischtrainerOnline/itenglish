/* Spielhalle: game feel for all games at once. Loaded last; wraps functions of core.js and lobby.js.
   Arcade shell with a colour per category, title card, hearts, progress lights, combo, confetti, stars,
   word-game rooms (CSS by #play[data-g]), and the arcade hall with demo mode. Without this file everything still works.
   No flashing. With "reduce motion" there is no confetti, no zoom and no moving demo. */
{
const KC={Action:'#ff6b98',Sport:'#6fe08a','Fahren & Fliegen':'#ffb648',Geschick:'#bd9bff','Rätsel':'#55d6ff','Brett & Duell':'#ff8c62','Wörter':'#ffdc5c'};
const kOf=d=>KC[d.cat]||'#5fe3f3';
store.star=store.star||{};
const css=document.createElement('style');css.textContent=`
#play{--k:#5fe3f3;background:radial-gradient(900px 520px at 72% 30%,color-mix(in srgb,var(--k) 17%,#07131c),#07131c 75%)}
#play h1{color:var(--k);text-shadow:0 0 22px color-mix(in srgb,var(--k) 55%,transparent);font-size:clamp(24px,3vw,38px)}
#play>header button{border-radius:999px;padding:4px 16px}
#hud{gap:8px;align-items:center}#hud>span{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:3px 14px;border-radius:999px;background:#04101ab8;border:1px solid color-mix(in srgb,var(--k) 34%,#12303f)}
#hud>span[hidden]{display:none}#hud b{margin:0;font-size:21px}#hS{color:#ffe28a;min-width:1.6em;text-align:right}
#hud #hL{letter-spacing:3px;color:#ff6b7e;font-size:19px!important}#hL u{text-decoration:none;color:#33485a}
#pips{display:inline-flex;gap:5px}#pips i{width:11px;height:11px;border-radius:50%;background:#1c3444;transition:background .3s}#pips i.r{background:#6df0a8;box-shadow:0 0 8px #6df0a8aa}#pips i.w{background:#ff7d7d}#pips i.n{background:var(--k)}
#stage{margin:10px 26px 26px 10px;border-radius:18px;box-shadow:0 0 0 7px #0b1a26,0 0 0 9px color-mix(in srgb,var(--k) 75%,#0b1a26),0 0 60px -6px color-mix(in srgb,var(--k) 60%,transparent);transition:box-shadow .5s}
#play.hot #stage{box-shadow:0 0 0 7px #0b1a26,0 0 0 10px #ffd65c,0 0 76px -2px #ffc83d99}
#ask{background:linear-gradient(180deg,color-mix(in srgb,var(--k) 15%,#0b1d29),#0b1d29);border:1px solid color-mix(in srgb,var(--k) 40%,#12303f);border-radius:16px;padding:14px}
#ask small{color:var(--k)}
.o{border-radius:14px!important;min-height:52px!important;border-bottom:4px solid #061019!important;transition:transform .12s,background .2s}
.chips .o{border-bottom-width:5px!important;border-bottom-color:color-mix(in srgb,var(--k) 55%,#000)!important}
@media(hover:hover){.chips .o:hover{transform:translateY(-2px)}}.chips .o:active{transform:translateY(3px)}
.o i{box-shadow:inset 0 -4px 0 #0003,inset 0 4px 0 #fff5}
#jx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
#hud>#combo{border:2px solid #ffd65c;background:#2a1e04;color:#ffd65c;font:700 19px/1 Outfit,sans-serif;opacity:0;transform:scale(.7);transition:opacity .3s,transform .3s}#play.hot #hud>#combo{opacity:1;transform:none}
#intro{position:absolute;inset:0;z-index:5;display:grid;place-content:center;justify-items:center;gap:12px;padding:20px;text-align:center;background:radial-gradient(circle,#040c13c4,#040c13f2);cursor:pointer;transition:opacity .35s}#intro.off{opacity:0;pointer-events:none}
#intro b{font:700 clamp(34px,6.4vw,84px)/1 Outfit,sans-serif;color:var(--k);text-shadow:0 0 40px color-mix(in srgb,var(--k) 60%,transparent)}#intro p{margin:0;max-width:46ch;font-size:clamp(16px,1.6vw,20px);color:#dcecf1}#intro strong{font:700 clamp(24px,3vw,40px)/1 Outfit,sans-serif;color:#ffe28a}
#over{z-index:3}#over>div{background:linear-gradient(180deg,color-mix(in srgb,var(--k) 16%,#0b1d29),#0b1d29);border:2px solid var(--k);border-radius:24px;padding:24px 34px 28px;max-width:min(640px,100%)}
#over .st3{display:flex;gap:8px;justify-content:center;margin-bottom:10px}#over .st3 svg{width:74px;height:74px;fill:#22394a}#over .st3 svg:nth-child(2){margin-top:-10px;width:88px;height:88px}#over .st3 .y{fill:#ffd65c;filter:drop-shadow(0 0 12px #ffc83d88);animation:pop .5s cubic-bezier(.2,1.7,.4,1) both;animation-delay:calc(var(--i)*.22s)}
@keyframes pop{0%{transform:scale(0) rotate(-40deg)}100%{transform:none}}
#play:fullscreen{overflow:auto}
@media(max-width:860px){#stage{margin:8px 16px 18px!important}#play:not(.hot) #hud>#combo{display:none}#hud>#combo{font-size:15px}#hud{gap:6px;padding:0 12px 8px}#hud>span{padding:2px 10px;font-size:13px}#pips i{width:8px;height:8px}#pips{gap:3px}#hL{font-size:16px!important;letter-spacing:1px}#over .st3 svg{width:52px;height:52px}#over .st3 svg:nth-child(2){width:64px;height:64px}#over>div{padding:18px}}
/* rooms for the word games */
#play.dom #dom{justify-content:safe center}
#play.dom #dom h2{text-shadow:0 2px 0 #0006}
[data-g=memory] #dom{background:radial-gradient(circle at 50% 40%,#1d7a55,#0a3a2a)}
[data-g=memory] .mem button{border-radius:14px;box-shadow:0 5px 0 #04231a}
[data-g=akku] #dom{background:linear-gradient(#0000,#0000 62%,#0a1b2c 62%),radial-gradient(circle at 50% 34%,#2b6d8f,#12314a 60%)}
[data-g=code] #dom{background:repeating-linear-gradient(0deg,#6dffb006 0 2px,#0000 2px 5px),radial-gradient(circle at 50% 40%,#0d4434,#04160f)}
[data-g=code] .code span{border-color:#2f7a5c}
[data-g=kreuzwort] #dom,[data-g=wortsuche] #dom{background:repeating-linear-gradient(92deg,#0000 0 78px,#0002 78px 80px),linear-gradient(100deg,#6f4a2d,#4c301c)}
[data-g=kreuzwort] .cwq,[data-g=wortsuche] .ws>:last-child{background:#0b1d29f2;border-radius:16px;padding:14px;box-shadow:0 10px 30px #0006}
[data-g=kreuzwort] .cwg,[data-g=wortsuche] .wsg{filter:drop-shadow(0 8px 16px #0007)}
[data-g=salat] #dom{background:linear-gradient(90deg,#0000 calc(100% - 26px),#0003 calc(100% - 26px)),linear-gradient(115deg,#d3dde3,#a9b9c3 55%,#bccad2)}
[data-g=salat] #dom h2,[data-g=salat] #dom .st{color:#12303f;text-shadow:none}[data-g=salat] .word b{color:#12303f}[data-g=salat] .mix button{border:0;box-shadow:0 5px 8px #0005,inset 0 -5px 0 #0002}[data-g=salat] .mix button:nth-child(odd){rotate:-3deg}[data-g=salat] .mix button:nth-child(3n){rotate:4deg}
[data-g=satz] #dom{background:repeating-linear-gradient(-45deg,#ffc52e 0 26px,#1b1b1b 26px 52px) 0 100%/100% 26px no-repeat,linear-gradient(#8fc7e8,#e9d6b0)}
[data-g=satz] #dom h2,[data-g=satz] #dom .st{color:#12303f;text-shadow:none}[data-g=satz] .mix button{border:0;box-shadow:0 5px 0 #b98545}
[data-g=patch] #dom{background:radial-gradient(circle,#0b141c 0 3px,#0000 4px) 8px 0/100% 44px repeat-y,linear-gradient(90deg,#2b3946 0 30px,#0000 30px calc(100% - 30px),#2b3946 calc(100% - 30px)),repeating-linear-gradient(#1a2631 0 66px,#0d161e 66px 70px)}
[data-g=patch] #dom{padding-inline:46px}
[data-g=stimmts] #dom{background:radial-gradient(520px 340px at 50% 42%,#7c52d6,#2a1660 75%)}
[data-g=stimmts] .card{box-shadow:0 14px 0 #cfc3ef,0 34px 50px #0007;rotate:-1deg}
[data-g=tipprennen] #dom{background:linear-gradient(#7cc6ea 0 26%,#4f9a4d 26% 31%,#25303a 31%)}
[data-g=tipprennen] #dom .st{color:#dfeaf0}[data-g=tipprennen] .race{box-shadow:0 0 0 5px #e6e9ec,0 0 0 10px #d7443c}
[data-g=meteor] .mets{box-shadow:inset 0 -60px 60px -40px #ff9a5a55}
[data-g=helpdesk] #dom{background:linear-gradient(#f3c79a 0 60%,#9a5f3c 60%)}[data-g=helpdesk] #dom .st{color:#3d2413}
#play.dom #dom button:not(.c):not(.wsg button):active{translate:0 2px}
/* arcade hall */
#lobby{padding-top:0;max-width:1120px}
body:not(.playing){background:radial-gradient(1200px 520px at 50% 60px,#2a1450,#0000 70%),linear-gradient(#0b0a1c,#07131c 900px)}
#lobby .top{display:flex;flex-wrap:wrap;gap:14px 40px;align-items:center;padding:36px 0 18px;margin:0}@media(max-width:720px){#lobby .top{padding-top:22px}}#lobby .top>div:first-child{flex:1 1 560px}.topR{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px}.topR p.gw-upd{margin:0!important}
.top h1{font-size:clamp(28px,5vw,44px)!important;line-height:1.1;color:#ff7fb4;text-shadow:0 0 6px #ff4f97,0 0 34px #ff2f86aa}.top h1 span{color:#6ff0ff;text-shadow:0 0 6px #00c8e6,0 0 34px #00b2caaa}
.top>div:first-child>p{font-size:18px;color:#c9d6ea;margin:10px 0 0!important;max-width:none}
#bRnd{font-size:18px;padding:10px 26px;border-radius:16px;background:#ffd65c!important;border-color:#ffd65c!important;box-shadow:0 6px 0 #9a6f10}#bRnd:active{transform:translateY(5px);box-shadow:0 1px 0 #9a6f10}
#show{position:relative;display:block;border-radius:22px;overflow:hidden;text-decoration:none;color:#fff!important;box-shadow:0 0 0 8px #15102c,0 0 0 11px var(--k),0 0 70px -4px color-mix(in srgb,var(--k) 70%,transparent);margin:11px}
/* Spiel-Highlight: one random game at the top, dice for the next one */
#hl{--ga:var(--gwa,#00b2ca);display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,1fr);gap:6px 26px;align-items:center;margin:0 0 26px;padding:14px 26px 14px 14px;border:2px solid var(--ga);border-radius:26px;background:radial-gradient(700px 380px at 88% 20%,color-mix(in srgb,var(--k) 20%,#0000),#0000 75%),#0b1220;box-shadow:0 0 0 4px color-mix(in srgb,var(--ga) 16%,#0000)}
#lobby #hl #show{margin:12px}
#hl .hlh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px}
#hl .hk{margin:0;font:600 14px/1.2 Outfit,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--ga)}
#hl .dice{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:5px 16px 5px 11px;border:1px solid var(--ga);background:#0000;color:var(--ga)}#hl .dice:hover{background:var(--ga);color:#04141a}
#hl .dice svg{width:24px;height:24px;flex:none}
#hl .cat{display:inline-block;margin:0;padding:6px 12px;border-radius:999px;background:var(--k);color:#10101f;font:700 14px/1 Outfit,sans-serif}
#hl h2{margin:10px 0 6px;font-size:clamp(28px,3.1vw,44px);color:color-mix(in srgb,var(--k) 72%,#fff);overflow-wrap:anywhere}
#hl .ds{margin:0 0 10px;font-size:19px;line-height:1.35;color:#fff}#hl .hw{margin:0;font-size:16px;line-height:1.5;color:#c2cee2}
#hl .ac{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;margin-top:18px}
#app #hl .play{display:inline-flex;align-items:center;min-height:50px;padding:8px 28px;border-radius:14px;background:var(--k);color:#10101f;font:700 19px/1 Outfit,sans-serif;text-decoration:none}#app #hl .play:hover{filter:brightness(1.12)}
#hl .rec{color:#ffe28a;font-weight:600}
@media(prefers-reduced-motion:no-preference){#hl .dice.roll svg{animation:hlRoll .45s ease-out}#hl.sw #show canvas,#hl.sw .tx{animation:hlIn .4s ease-out}}
@keyframes hlRoll{from{transform:rotate(-200deg) scale(.7)}to{transform:none}}@keyframes hlIn{from{opacity:.15}to{opacity:1}}
@media(max-width:860px){#hl{grid-template-columns:minmax(0,1fr);padding:14px 14px 18px}#lobby #hl #show{margin:12px 12px 16px}#hl .hlh{margin-bottom:12px}#hl .ds{font-size:17px}}
#show canvas{display:block;width:100%;aspect-ratio:16/9;background:#040c13}
#cats button{border-radius:999px}#cats button[aria-pressed=true]{background:#fff;border-color:#fff;color:#150f2a}
#grid{gap:26px 20px!important}#grid .row{grid-column:1/-1;display:flex;align-items:center;gap:16px;margin-top:14px;font:700 clamp(24px,2.6vw,34px)/1 Outfit,sans-serif;color:var(--k);text-shadow:0 0 20px color-mix(in srgb,var(--k) 55%,transparent)}#grid .row::after{content:"";flex:1;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--k),#0000)}
#grid a{border:0!important;border-radius:18px 18px 12px 12px!important;background:linear-gradient(180deg,color-mix(in srgb,var(--k) 34%,#161029),#130f24 46%,#0d0b1a)!important;padding:0 10px 12px;box-shadow:0 14px 26px #0007,inset 0 0 0 2px color-mix(in srgb,var(--k) 45%,#0000);display:flex!important;flex-direction:column}
#grid a:hover,#grid a:focus-visible{transform:translateY(-6px)!important;box-shadow:0 22px 34px #0009,0 0 40px -6px color-mix(in srgb,var(--k) 75%,transparent),inset 0 0 0 2px var(--k)}
#grid b{order:-1;padding:11px 4px 9px!important;text-align:center;font-size:21px!important;color:color-mix(in srgb,var(--k) 72%,#fff);min-height:0}
#grid canvas{border-radius:10px;box-shadow:0 0 0 4px #05060c}
#grid span{padding:11px 4px 0!important;color:#c2cee2!important;flex:1}
#grid .pad{display:flex;align-items:center;gap:7px;margin:12px 0 0;padding:7px 10px;border-radius:10px;background:#05060c;min-height:36px}#grid .pad i{width:15px;height:15px;border-radius:50%;box-shadow:inset 0 -3px 0 #0004}#grid .pad u{margin-left:auto;text-decoration:none;font:700 19px/1 Outfit,sans-serif;letter-spacing:2px;color:#33324a}#grid .pad u s{text-decoration:none;color:#ffd65c}
#grid em{right:16px!important;top:auto!important;position:static!important;order:3;background:none!important;padding:8px 4px 0!important;font-size:14px!important}
@media(max-width:560px){#grid{gap:18px 12px!important}#grid a{padding:0 7px 9px}#grid b{font-size:15.5px!important}#grid .pad i{width:11px;height:11px}#grid .pad u{font-size:15px;letter-spacing:0}#grid .pad{padding:5px 7px;gap:5px}}`;
document.body.appendChild(css);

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
($('pick').parentNode===$('lobby')?$('pick'):top).insertAdjacentHTML('afterend',`<section id="hl" aria-labelledby="hlK"><a id="show" href="#" tabindex="-1" aria-hidden="true"><canvas width="960" height="540"></canvas></a>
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
