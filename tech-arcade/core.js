/* Spielhalle: shared engine. Every game registers itself with game({...}) in one of the g-*.js files.
   Canvas games: init, ask (new question), step(g,dt), draw(g,c), tap(g,x,y), up(g,x,y), press(g,key).
   They report back with g.answer(i), g.miss(text), g.hurt(text), g.soft(text), g.finish(won,text).
   Word games have dom:true and build their own HTML in start(g,el). */
const $=i=>document.getElementById(i),R=Math.random,ri=n=>R()*n|0,rf=(a,b)=>a+R()*(b-a),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=ri(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL=['#ff9d4d','#ff7eb6','#8fe388','#c9b2ff'],LET='ABCD';
const GAMES=[];const game=d=>GAMES.push(d);

/* ---------- saved in this browser only ---------- */
let store={best:{},hit:{},own:'',set:'LF1',cat:'all',mode:'de',diff:1,snd:false};
try{Object.assign(store,JSON.parse(localStorage.getItem('techArcade1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('techArcade1',JSON.stringify(store))}catch(e){}};

/* ---------- words: same files and rules as the IT-Labyrinth ---------- */
let BANK=[];const BYLF={},jobs={};
const getJ=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return r.json()};
const loadLf=id=>jobs[id]=jobs[id]||getJ('w/'+id+'.json').then(rows=>BYLF[id]=rows.map(([en,de,ci,def,clue,sen])=>({en,de,ci,def,clue,sen,s:id}))).catch(e=>{delete jobs[id];throw e});
const need=()=>Promise.all((store.set==='all'?BANK.map(b=>b.id):store.set==='own'?['LF1']:[store.set]).map(loadLf));
const ownWords=()=>{const seen=new Set();return store.own.split('\n').map(l=>l.split('=').map(x=>x.trim())).filter(p=>p[0]&&p[1]&&!seen.has(p[0])&&seen.add(p[0])).map(p=>({en:p[0],de:p[1],ci:0,def:'',clue:'',sen:'',s:'own'}))};
const lfWords=id=>id==='own'?ownWords():BYLF[id]||[];
const poolNow=()=>{const l=(store.set==='all'?BANK.flatMap(b=>BYLF[b.id]||[]):lfWords(store.set)).filter(w=>store.set==='all'||store.set==='own'||store.cat==='all'||w.ci===+store.cat);return l.length?l:BYLF.LF1||[]};
const keyOf=w=>w.s+'|'+w.en;
const stems=x=>(x.toLowerCase().match(/[a-zäöüß]{4,}/g)||[]).map(w=>w.slice(0,5));
const share=(a,b)=>{const s=stems(b);return stems(a).some(x=>s.includes(x))};
const count=x=>x.split(/\s+/).length;
function wrong(w,side,k=3){
  const seen=new Set([w.en.toLowerCase(),w.de.toLowerCase()]),out=[],n=count(w[side]),all=lfWords(w.s);
  const same=all.filter(c=>c.en.toLowerCase()===w.en.toLowerCase()).map(c=>c.de),also=all.filter(c=>c.de.toLowerCase()===w.de.toLowerCase()).map(c=>c.en);
  const add=(l,strict)=>{for(const c of l){if(out.length===k)return;const e=c.en.toLowerCase(),d=c.de.toLowerCase();
    if(c===w||seen.has(e)||seen.has(d)||same.includes(c.de)||also.includes(c.en))continue;
    if(strict&&(share(c.en,w.en)||share(c.de,w.de)||w.def.toLowerCase().includes(e)))continue;
    seen.add(e);seen.add(d);out.push(c)}};
  const topic=shuf(all.filter(c=>c.ci===w.ci)),fit=l=>l.filter(c=>count(c[side])===n);
  add(fit(topic),1);add(topic,1);add(fit(shuf(all)),1);add(shuf(all),1);add(shuf(all),0);add(shuf(BYLF.LF1||[]),0);
  return out;
}

/* ---------- sound ---------- */
let AC=null;
function beep(f=440,d=.09,type='triangle',v=.08,at=0){if(!store.snd)return;try{AC=AC||new (window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),a=AC.createGain(),t=AC.currentTime+at;o.type=type;o.frequency.value=f;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sGood=()=>[523,659,784].forEach((f,i)=>beep(f,.14,'triangle',.09,i*.07)),sBad=()=>[220,165].forEach((f,i)=>beep(f,.2,'sawtooth',.05,i*.12)),sTick=()=>beep(660,.04,'square',.03);

/* ---------- drawing helpers ---------- */
let C=null;
const circ=(x,y,r,f)=>{C.fillStyle=f;C.beginPath();C.arc(x,y,Math.max(0,r),0,TAU);C.fill()};
const ell=(x,y,a,b,f,rot=0)=>{C.fillStyle=f;C.beginPath();C.ellipse(x,y,a,b,rot,0,TAU);C.fill()};
const ring=(x,y,r,s,w=3)=>{C.strokeStyle=s;C.lineWidth=w;C.beginPath();C.arc(x,y,Math.max(0,r),0,TAU);C.stroke()};
const box=(x,y,w,h,f,r=0)=>{C.fillStyle=f;if(!r){C.fillRect(x,y,w,h);return}C.beginPath();C.roundRect(x,y,w,h,r);C.fill()};
const frame=(x,y,w,h,s,lw=3,r=0)=>{C.strokeStyle=s;C.lineWidth=lw;C.beginPath();C.roundRect(x,y,w,h,r);C.stroke()};
const poly=(p,f)=>{C.fillStyle=f;C.beginPath();for(let i=0;i<p.length;i+=2)C[i?'lineTo':'moveTo'](p[i],p[i+1]);C.closePath();C.fill()};
const line=(x,y,a,b,s,w=3)=>{C.strokeStyle=s;C.lineWidth=w;C.lineCap='round';C.beginPath();C.moveTo(x,y);C.lineTo(a,b);C.stroke()};
const txt=(s,x,y,z=20,f='#fff',al='center',w=700)=>{C.font=`${w} ${z}px Outfit,sans-serif`;C.textAlign=al;C.textBaseline='middle';C.fillStyle=f;C.fillText(s,x,y)};
const at=(x,y,rot,f)=>{C.save();C.translate(x,y);C.rotate(rot);f();C.restore()};
const sky=(g,a,b)=>{const l=C.createLinearGradient(0,0,0,g.H);l.addColorStop(0,a);l.addColorStop(1,b);C.fillStyle=l;C.fillRect(0,0,g.W,g.H)};
const stars=(g,n=60,sp=0)=>{for(let i=0;i<n;i++){const x=(i*137.5)%g.W,y=((i*i*31.7)%g.H+g.t*sp*(1+i%3))%g.H;C.globalAlpha=.25+(i%4)*.18;box(x,y,1.5+i%2,1.5+i%2,'#dff')}C.globalAlpha=1};
/* letter badge A to D: green ring on the right one after answering, red cross on a wrong choice */
function badge(g,x,y,r,i){
  const res=g.res,dim=res&&i!==g.ok&&i!==res.i;C.save();if(dim)C.globalAlpha=.35;
  circ(x,y+r*.12,r,'#0007');circ(x,y,r,COL[i]);C.globalAlpha*=.35;ell(x-r*.25,y-r*.4,r*.45,r*.25,'#fff',-.4);C.globalAlpha=dim?.35:1;
  txt(LET[i],x,y+r*.06,r*1.25,'#10202b');
  if(res&&i===g.ok)ring(x,y,r+5+Math.sin(g.rt*9)*2,'#7dffb0',5);
  if(res&&!res.good&&i===res.i){line(x-r*.7,y-r*.7,x+r*.7,y+r*.7,'#ff4d4d',6);line(x+r*.7,y-r*.7,x-r*.7,y+r*.7,'#ff4d4d',6)}
  C.restore();
}
/* the little robot Bit from the maze */
function bit(x,y,s=1,look=0,col='#00b2ca'){C.save();C.translate(x,y);C.scale(s,s);
  line(0,-20,0,-29,'#9fdbe6',3);circ(0,-31,4,'#ffc857');box(-18,-20,36,30,'#04485a',9);box(-17,-21,34,28,col,9);box(-13,-16,26,16,'#062330',6);
  circ(-6+look*3,-8,3.4,'#dffbff');circ(6+look*3,-8,3.4,'#dffbff');box(-14,10,28,7,'#04485a',3);circ(-9,18,4.5,'#dbe7ea');circ(9,18,4.5,'#dbe7ea');C.restore()}
const cols=(g,i)=>g.W*(i+.5)/4;
/* left/right movement: keys, screen buttons or the pointer */
function slide(g,x,v,dt,m=24){if(g.keys.left||g.keys.right){x+=((g.keys.right?1:0)-(g.keys.left?1:0))*v*dt;g.ptr.on=false}else if(g.ptr.on)x+=clamp(g.ptr.x-x,-v*dt,v*dt);return clamp(x,m,g.W-m)}
function slideY(g,y,v,dt,a,b){if(g.keys.up||g.keys.down){y+=((g.keys.down?1:0)-(g.keys.up?1:0))*v*dt;g.ptr.on=false}else if(g.ptr.on)y+=clamp(g.ptr.y-y,-v*dt,v*dt);return clamp(y,a,b)}

/* ---------- one round ---------- */
const PER=10,LIVES=5;
function makeG(def,W,H,demo){
  const g={def,W,H,t:0,rt:0,demo,s:{},keys:{},ptr:{x:W/2,y:H/2,on:false,down:false},score:0,streak:0,lives:LIVES,done:0,right:0,lock:0,res:null,ok:0,opts:[],w:null,read:0,pops:[],toasts:[],missed:[],known:[],queue:[],over:false,slip:false};
  g.newWord=()=>{const pool=demo?DEMO:poolNow();
    g.queue=g.queue.filter(w=>pool.includes(w));
    if(!g.queue.length){const k=w=>store.hit[keyOf(w)]?1:0;g.queue=shuf(pool).sort((a,b)=>g.known.includes(a)-g.known.includes(b)||k(a)-k(b))}
    if(g.w&&g.queue.length>1&&g.queue[0]===g.w)g.queue.push(g.queue.shift());
    return g.queue.shift()};
  g.next=()=>{if(g.over)return;g.w=g.newWord();const side=store.mode==='en'?'de':'en';g.opts=shuf([g.w,...(demo?DEMO.filter(x=>x!==g.w).slice(0,3):wrong(g.w,side))]);g.ok=g.opts.indexOf(g.w);
    g.res=null;g.lock=0;g.slip=false;g.read=2.2;g.then=null;if(!demo)showQ(g);def.ask&&def.ask(g)};
  g.again=()=>{g.lock=0;g.res=null;g.read=1;def.ask&&def.ask(g,true)};
  g.pop=(x,y,col='#7dffb0',n=22)=>{if(calm)n=6;for(let i=0;i<n;i++){const a=R()*TAU,v=rf(60,320);g.pops.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:rf(.4,.9),c:i%3?col:'#fff',r:rf(2,5)})}};
  g.say=(s,c='#fff')=>{if(def.dom){if(demo)return;const t=$('toast');t.textContent=s;t.style.color=c;t.classList.remove('go');void t.offsetWidth;t.classList.add('go');return}g.toasts=[{s,c,l:1.1}]};
  g.later=(t,f)=>{g.lock=t;g.then=()=>{g.lock=0;f()}};
  g.tms=[];g.wait=(t,f)=>g.tms.push({t,f});
  g.good=(w,pts=100)=>{g.streak++;g.right++;const p=Math.round(pts*(g.slip?.5:1)*(1+Math.min(g.streak-1,10)*.1));g.score+=p;g.known.push(w);if(!g.slip&&!demo){store.hit[keyOf(w)]=1;save()}sGood();if(!demo){last(true,w);hud(g)}return p};
  g.bad=w=>{g.streak=0;if(!g.missed.includes(w))g.missed.push(w);sBad();if(!demo){last(false,w);hud(g)}};
  g.answer=(i,pts=100)=>{if(g.lock||g.over||!g.w)return;const good=i===g.ok;g.res={i,good};g.rt=0;
    if(good)g.say('+'+g.good(g.w,pts),'#7dffb0');else{g.bad(g.w);g.say('Falsch','#ff8f8f');if(!def.free)g.lives--}
    if(!demo)markQ(g);
    if(!def.free)g.done++;
    g.lock=def.hold?(good?.7:1.6):(good?1.3:2.3);g.then=()=>{if(!def.free&&(g.lives<=0||(g.done>=PER&&!(def.hold&&good))))return g.finish();if(def.hold){g.lock=0;def.after(g,good)}else g.next()};if(!demo)hud(g)};
  g.miss=(s='Knapp daneben',keep)=>{if(g.lock||g.over)return;g.say(s,'#ffd27a');beep(200,.12);g.lock=.8;g.then=()=>keep?(g.lock=0):g.again()};
  g.hurt=(s='Autsch!')=>{if(g.lock||g.over)return;g.lives--;g.streak=0;sBad();g.say(s,'#ff8f8f');g.shake=.35;g.lock=1;if(!demo)hud(g);g.then=()=>g.lives<=0?g.finish():g.again()};
  g.soft=(s='Das ist nicht die Lösung')=>{if(g.lock||g.over)return;g.slip=true;g.streak=0;g.say(s,'#ffd27a');beep(180,.12);if(!g.missed.includes(g.w))g.missed.push(g.w);if(!demo)hud(g)};
  g.go=()=>{if(!g.def.free&&g.done>=PER)g.finish();else g.next()};
  g.finish=(won,text)=>{if(g.over||demo)return;g.over=true;results(g,won,text)};
  g.words=(n,f=()=>true)=>{if(demo)return DEMO.slice(0,n);const seen=new Set(),k=w=>store.hit[keyOf(w)]?1:0;
    const from=l=>shuf(l.filter(w=>f(w)&&!g.known.includes(w))).sort((a,b)=>k(a)-k(b)),out=[];
    for(const l of[poolNow(),BYLF[store.set]||[],BYLF.LF1||[],poolNow().concat(BYLF.LF1||[]).filter(w=>g.known.includes(w))])for(const w of(l.some(w=>g.known.includes(w))&&l.every(w=>g.known.includes(w))?shuf(l.filter(f)):from(l))){const e=w.en.toLowerCase(),d=w.de.toLowerCase();if(out.length===n)return out;if(!seen.has(e)&&!seen.has(d)){seen.add(e);seen.add(d);out.push(w)}}
    return out};
  return g;
}
const DEMO=[['server','Server'],['router','Router (Gerät)'],['backup','Sicherung'],['firewall','Schutzwall'],['password','Kennwort'],['update','Aktualisierung'],['keyboard','Tastatur'],['screen','Bildschirm']].map(([en,de])=>({en,de,ci:0,def:'',clue:'',sen:'',s:'demo'}));
function tickG(g,raw){
  g.t+=raw;g.rt+=raw;if(g.shake>0)g.shake-=raw;
  const sp=[.72,1,1.3][store.diff]*(g.read>0?.35:1);g.read=Math.max(0,g.read-raw);
  g.def.step&&g.def.step(g,g.demo?raw:raw*sp);
  for(const q of g.tms)q.t-=raw;const due=g.tms.filter(q=>q.t<=0);g.tms=g.tms.filter(q=>q.t>0);for(const q of due)if(!g.over)q.f();
  if(g.lock>0){g.lock-=raw;if(g.lock<=0){g.lock=0;const f=g.then;g.then=null;f&&f()}}
  for(const p of g.pops){p.x+=p.vx*raw;p.y+=p.vy*raw;p.vy+=500*raw;p.l-=raw}g.pops=g.pops.filter(p=>p.l>0);
  for(const t of g.toasts)t.l-=raw;g.toasts=g.toasts.filter(t=>t.l>0);
}
function drawG(g,ctx){C=ctx;C.save();if(g.shake>0&&!calm)C.translate(rf(-6,6),rf(-6,6));g.def.draw(g,ctx);C.restore();
  for(const p of g.pops){C.globalAlpha=Math.min(1,p.l*2);circ(p.x,p.y,p.r,p.c)}C.globalAlpha=1;
  for(const t of g.toasts){C.globalAlpha=Math.min(1,t.l*2.5);C.font='700 46px Outfit,sans-serif';const w=C.measureText(t.s).width+44;box(g.W/2-w/2,g.H*.4-38,w,76,'#041018d9',16);txt(t.s,g.W/2,g.H*.4+2,46,t.c)}C.globalAlpha=1}

/* ---------- screen ---------- */
const ME={g:null,def:null,run:false,pause:false};
const cv=$('cv');let sc=1,ox=0,oy=0;
const YT=w=>'https://www.youtube.com/results?search_query='+encodeURIComponent(w+' explained');
const duck=t=>'https://duck.ai/?q='+encodeURIComponent(`Erkläre den IT-Fachbegriff "${t}" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu.`);
function hud(g){$('hS').textContent=g.score.toLocaleString('de-DE');$('hC').textContent=g.streak;const free=g.def.free||g.def.dom;$('hWb').hidden=$('hLb').hidden=!!free;$('hW').textContent=Math.min(g.done+(g.res?0:1),PER)+'/'+PER;$('hL').textContent=g.lives}
function showQ(g){const w=g.w,m=store.mode,def=m==='def'&&w.clue,gap=m==='gap'&&w.sen,side=m==='en'?'de':'en';
  $('ask').className='';$('qh').textContent=m==='en'?'Was bedeutet das auf Deutsch?':def?'Welcher Begriff passt zur Erklärung?':gap?'Welcher Begriff fehlt? ('+w.de+')':'Wie heißt das auf Englisch?';
  $('q').textContent=m==='en'?w.en:def?w.clue:gap?w.sen.replace('{}','_____'):w.de;$('q').lang=m==='en'||def||gap?'en':'de';$('q').className=def||gap?'long':'';
  const tag=g.def.chips?'button':'div';$('ans').lang=side;$('ans').className=g.def.chips?'chips':'';
  $('ans').innerHTML=g.opts.map((o,i)=>`<li><${tag} class="o" data-i="${i}" style="--k:${COL[i]}"><i>${LET[i]}</i><span>${esc(o[side])}</span></${tag}></li>`).join('');hud(g)}
function tell(g,h,t){$('ask').className='tell';$('qh').textContent=h;$('q').textContent=t;$('q').lang='de';$('q').className='long';$('ans').innerHTML=''}
function markQ(g){document.querySelectorAll('#ans .o').forEach((e,i)=>{e.classList.toggle('ok',i===g.ok);e.classList.toggle('no',!g.res.good&&i===g.res.i);e.classList.toggle('dim',i!==g.ok&&i!==g.res.i)})}
function last(good,w){const l=$('last');l.hidden=false;l.innerHTML=`<p><b class="${good?'ok':'no'}">${good?'Richtig':'Merken'}</b> <strong><span lang="en">${esc(w.en)}</span> = ${esc(w.de)}</strong></p>${w.def?`<p lang="en">${esc(w.def)}</p>`:''}${w.sen?`<p lang="en">Example: ${esc(w.sen.replace('{}',w.en))}</p>`:''}<p class="ln"><a href="${esc(duck(w.en))}" target="_blank" rel="noopener">Mehr Infos bei Duck.ai</a><a href="${esc(YT(w.en))}" target="_blank" rel="noopener">YouTube</a></p>`}
function fit(){if(!ME.g||ME.def.dom)return;const b=$('stage').getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=b.width*d;cv.height=b.height*d;sc=Math.min(cv.width/ME.g.W,cv.height/ME.g.H);ox=(cv.width-ME.g.W*sc)/2;oy=(cv.height-ME.g.H*sc)/2}
function paint(){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle='#040c13';c.fillRect(0,0,cv.width,cv.height);c.setTransform(sc,0,0,sc,ox,oy);c.save();c.beginPath();c.rect(0,0,ME.g.W,ME.g.H);c.clip();drawG(ME.g,c);c.restore()}
let prev=0;
function loop(n){requestAnimationFrame(loop);const dt=Math.min(.034,(n-prev)/1000||0);prev=n;if(ME.hold||!ME.g||!ME.run||ME.pause||ME.g.over)return;step(dt)}
function step(dt){const g=ME.g;if(!g||g.over)return;tickG(g,dt);if(!g.over&&!ME.def.dom)paint()}

async function open(id){
  const def=GAMES.find(d=>d.id===id);if(!def||def.href)return lobby();
  stop();ME.def=def;document.body.classList.add('playing');$('lobby').hidden=true;$('play').hidden=false;$('play').classList.toggle('dom',!!def.dom);$('gName').textContent=def.n;$('gHow').textContent=def.h;$('over').hidden=true;$('last').hidden=true;
  $('cv').hidden=!!def.dom;$('dom').hidden=!def.dom;$('dom').innerHTML='';$('ask').hidden=false;tell(null,'','Wörter werden geladen …');
  document.title=def.n+' · Spielhalle';ME.fresh=true;scrollTo(0,0);
  try{await need()}catch(e){tell(null,'Keine Wörter','Die Wörter konnten nicht geladen werden. Bitte lade die Seite neu.');return}
  if(ME.def!==def)return;start();
}
function start(){$('play').classList.toggle('haspad',!!ME.def.pad);const def=ME.def,b=$('stage').getBoundingClientRect(),a=b.width/Math.max(1,b.height);
  let W,H;if(a>=1){H=540;W=clamp(540*a,640,1080)}else{W=540;H=clamp(540/a,540,860)}
  const g=ME.g=makeG(def,W|0,H|0);ME.pause=false;ME.run=true;$('over').hidden=true;$('last').hidden=true;$('bPause').textContent='Pause';$('bPause').hidden=!!def.dom&&!def.step;
  $('pad').innerHTML=(def.pad||[]).map(k=>`<button data-k="${k}" aria-label="${{left:'links',right:'rechts',up:'hoch',down:'runter',fire:'Aktion'}[k]}">${{left:'◀',right:'▶',up:'▲',down:'▼',fire:def.fire||'●'}[k]}</button>`).join('');
  hud(g);fit();if(def.dom){tell(g,'So geht’s',def.h);$('dom').innerHTML='';def.start(g,$('dom'))}else{def.init&&def.init(g);if(def.manual)def.begin(g);else g.next();paint();cv.focus({preventScroll:true})}
  if(ME.fresh&&innerWidth<861)scrollTo(0,$('play').getBoundingClientRect().top+scrollY);ME.fresh=false;
}
function stop(){if(ME.g){ME.g.over=true;ME.def.end&&ME.def.end(ME.g)}ME.g=null;ME.run=false}
function results(g,won,text){ME.run=false;ME.def.end&&ME.def.end(g);const id=ME.def.id,old=store.best[id],rec=old===undefined||g.score>old;if(rec)store.best[id]=g.score;save();
  const bad=[...new Set(g.missed)];
  $('over').innerHTML=`<div><h2 tabindex="-1">${esc(text||(won===false||(g.lives<=0&&!g.def.dom&&!g.def.free)?'Runde vorbei':'Geschafft!'))}</h2><p class="pts">${g.score.toLocaleString('de-DE')} Punkte</p><p>${rec&&g.score>0?'Neuer Rekord!':'Dein Rekord: '+(old||0).toLocaleString('de-DE')}</p>${bad.length?`<h3>Diese Wörter noch einmal ansehen</h3><ul>${bad.slice(0,8).map(w=>`<li><span lang="en">${esc(w.en)}</span> = ${esc(w.de)}</li>`).join('')}</ul>`:g.right?'<p>Kein Fehler. Stark!</p>':''}<div class="bt"><button class="go" id="oA">Noch einmal</button><button id="oR">Anderes Spiel (Zufall)</button><button id="oL">Alle Spiele</button></div></div>`;
  $('over').hidden=false;$('oA').onclick=start;$('oR').onclick=rnd;$('oL').onclick=()=>go('');$('over').querySelector('h2').focus({preventScroll:true});if(won!==false&&g.right)[523,659,784,1047].forEach((f,i)=>beep(f,.2,'triangle',.08,i*.11))}

/* ---------- input ---------- */
const KEY={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',Enter:'fire'};
/* Aktion: Enter, dazu Pfeil hoch in Spielen, die ihn nicht zum Steuern brauchen. Die Leertaste ist die Pause (pause.js). */
const keyOfEvent=e=>{const k=KEY[e.key]||KEY[e.key.toLowerCase()],p=ME.def&&ME.def.pad;if(k==='up'&&p&&p.includes('fire')&&!p.includes('up'))return'fire';return ME.def&&ME.def.id==='fighter'&&e.key.toLowerCase()==='f'?'fire':k};
const live=()=>ME.g&&ME.run&&!ME.pause&&!ME.g.over;
function press(k){const g=ME.g;if(!live())return;g.keys[k]=true;if(!g.lock&&ME.def.press)ME.def.press(g,k)}
addEventListener('keydown',e=>{if($('play').hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='p'&&!ME.def.dom)return togglePause();if(ME.def.dom){live()&&ME.def.key&&ME.def.key(ME.g,e);return}
  if(e.target.closest&&e.target.closest('button,a,summary')&&(e.key===' '||e.key==='Enter'))return;if(e.key===' ')return e.preventDefault();
  const n='1234'.indexOf(e.key);if(n>=0&&e.key&&live()&&!e.repeat){if(ME.def.num)return void(!ME.g.lock&&ME.def.num(ME.g,n));if(ME.def.chips&&!ME.g.quiet)return ME.g.answer(n)}
  if(!e.repeat&&live()&&ME.def.raw&&ME.def.raw(ME.g,e.key.toLowerCase()))return;
  const k=keyOfEvent(e);if(!k)return;e.preventDefault();if(!e.repeat)press(k)});
addEventListener('keyup',e=>{const k=keyOfEvent(e);if(k&&ME.g){ME.g.keys[k]=false;if(k==='fire'&&live()&&!ME.g.lock&&ME.def.let)ME.def.let(ME.g)}});
const pos=e=>{const b=cv.getBoundingClientRect(),d=cv.width/b.width;return[((e.clientX-b.left)*d-ox)/sc,((e.clientY-b.top)*d-oy)/sc]};
cv.addEventListener('pointerdown',e=>{if(!live())return;const g=ME.g,[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}Object.assign(g.ptr,{x,y,on:true,down:true});if(!g.lock&&ME.def.tap)ME.def.tap(g,x,y)});
cv.addEventListener('pointermove',e=>{if(!ME.g)return;const[x,y]=pos(e);Object.assign(ME.g.ptr,{x,y,on:true})});
const pup=e=>{if(!ME.g||!ME.g.ptr.down)return;ME.g.ptr.down=false;const[x,y]=pos(e);if(live()&&!ME.g.lock&&ME.def.up)ME.def.up(ME.g,x,y)};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);
/* screen buttons: each finger holds its own button, so steering and speed work together */
const fing={};
$('pad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();if(b.hasPointerCapture&&b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);fing[e.pointerId]=b;b.classList.add('on');press(b.dataset.k)}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{const b=fing[e.pointerId];if(!b)return;delete fing[e.pointerId];b.classList.remove('on');if(ME.g){ME.g.keys[b.dataset.k]=false;if(b.dataset.k==='fire'&&live()&&!ME.g.lock&&ME.def.let)ME.def.let(ME.g)}},true);
$('pad').addEventListener('contextmenu',e=>e.preventDefault());
$('ans').addEventListener('click',e=>{const b=e.target.closest('button.o');if(b){cv.focus({preventScroll:true});if(live()&&!ME.g.quiet)ME.g.answer(+b.dataset.i)}});
/* the game waits while a student reads at Duck.ai or YouTube */
$('last').addEventListener('click',e=>{if(e.target.closest('a')&&live())togglePause(true)});
function togglePause(v){if(!ME.g||!ME.run)return;ME.pause=v===undefined?!ME.pause:v;ME.g.keys={};$('bPause').textContent=ME.pause?'Weiter':'Pause'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live()&&!ME.def.dom)togglePause(true)});
addEventListener('blur',()=>{if(ME.g)ME.g.keys={}});
new ResizeObserver(()=>{fit();if(ME.g&&!ME.def.dom&&!ME.g.over)paint()}).observe($('stage'));
