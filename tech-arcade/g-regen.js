/* Begriffsregen: the "Begriffe" of every Themenpool topic fall from the sky as glowing asteroids.
   A hit breaks a term into its words, all words shot = term complete, then it lights up below with a short cue to think about.
   No questions, no wrong answers. Entspannt (nothing can be lost), Arcade (shields, faster waves), Sofa-Modus (the ship plays alone).
   Data: begriffe/index.json = [Lernfeld, group, title, [[c|e|h, topic], ...]], begriffe/<LF>.json = per topic 100 terms, "english" or "english=deutsch".
   Same order in both. Selection and settings: store.regen in techArcade1. All drawing is code. */
{
const SET=Object.assign({lf:'LF1',sel:[],off:[],mode:'ruhe',len:20,cue:true},store.regen);store.regen=SET;
const NEON=['#5fe3f3','#ff7eb6','#ffdc5c','#8fe388','#c9b2ff','#ff9d4d'],SUB={c:'Kernthemen',e:'Verwandte Zusatzthemen',h:'Computergeschichte'};
const MODES={ruhe:['Entspannt','Zurücklehnen und schießen. Du kannst nichts verlieren.'],arcade:['Arcade','Fünf Schilde. Jede Welle wird schneller.'],sofa:['Sofa-Modus','Das Schiff spielt allein. Du schaust zu und denkst mit.']};
const CUE=['Say it out loud.','Explain it in simple words.','What is it in German?','Think of an example.','Make a short sentence with it.','Where is it used in IT?','What comes to mind first?','When do people use this term?','Which other terms belong to it?','Explain it to a customer.','Describe it in three words.'];
const POW={tri:['Dreifachschuss','3','#5fe3f3'],rap:['Schnellfeuer','S','#ffdc5c'],slo:['Zeitlupe','Z','#c9b2ff'],shi:['Schild +1','+','#8fe388']};
const DEMOT=['firewall rules','cloud storage','service desk','data backup plan','network switch','user account','open source','access control list'];
const pick=a=>a[ri(a.length)],MC=document.createElement('canvas').getContext('2d'),wide=(s,z)=>{MC.font=`700 ${z}px Outfit,sans-serif`;return MC.measureText(s).width};
let IX=null,POOL=[],fresh=true,setEl=null;
const jobs={},lfData=id=>jobs[id]=jobs[id]||getJ('begriffe/'+id+'.json').catch(e=>{delete jobs[id];throw e});
const index=async()=>IX=IX||await getJ('begriffe/index.json');
const mk=(s,k)=>{const[w,de]=s.split('=');return{w,de:de||'',k}};
/* short explanation: one sentence (label empty) or up to three building blocks of the term, see tools/build_begriffe_info.py */
const inf={},infoData=l=>inf[l]=inf[l]||getJ('begriffe/info/'+l+'.json').catch(e=>{delete inf[l];throw e});
const topicOf=k=>{const[l,i]=k.split('|'),b=IX&&IX.find(b=>b[0]===l);return b&&b[3][i]?b[3][i][1]:''};
async function load(){await index();SET.sel=SET.sel.filter(topicOf);const out=[],seen=new Set(),off=new Set(SET.off);
  for(const k of SET.sel){const[l,i]=k.split('|');for(const[j,s]of(await lfData(l))[i].entries()){const t=mk(s,k),q=t.w.toLowerCase();if(!seen.has(q)&&!off.has(k+'|'+t.w)){seen.add(q);t.j=j;out.push(t)}}}
  return POOL=out}
/* sofa: after the last term the next topic follows, Lernfeld after Lernfeld */
async function further(){const[l,i]=SET.sel[SET.sel.length-1].split('|'),b=IX.findIndex(b=>b[0]===l),k=+i+1<IX[b][3].length?l+'|'+(+i+1):IX[(b+1)%IX.length][0]+'|0';SET.sel=[k];save();return load()}

/* ---------- sound ---------- */
let NB=null;const boom=(d,f,v)=>{if(!store.snd||!AC)return;try{if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1}
  const s=AC.createBufferSource(),l=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime;s.buffer=NB;l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(70,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(a).connect(AC.destination);s.start(t,R()*.4,d)}catch(e){}};
const NOTE=[262,294,330,392,440,523,587,659,784,880];

/* ---------- terms and rocks ---------- */
const SMALL=/^(of|and|for|the|to|in|a|an|or|with|by|on|at|from|vs\.?|versus|as|per|&|\/|-|–|\+)$/i;
function words(w){const out=[];let pre='';for(const x of w.split(' ')){pre=pre?pre+' '+x:x;if(!SMALL.test(x)){out.push(pre);pre=''}}if(pre)out.length?out[out.length-1]+=' '+pre:out.push(pre);return out}
const wrapT=(s,n)=>{const l=[];for(const x of s.split(' ')){const p=l[l.length-1];if(p!==undefined&&(p+' '+x).length<=n)l[l.length-1]=p+' '+x;else l.push(x)}return l};
const small=g=>g.W<700,line0=g=>g.H-112,shipY=g=>g.H-88;
function rockOf(g,T,text,i,x,y){let z=small(g)?25:22;const boss=i==='boss';if(boss)z+=5;const lines=wrapT(text,boss?18:13),max=g.W*(boss?.5:small(g)?.4:.27);let w=Math.max(...lines.map(l=>wide(l,z)));if(w>max){z=Math.max(15,z*max/w);w=Math.max(...lines.map(l=>wide(l,z)))}
  const rx=Math.max(38,w/2*1.1+16),ry=Math.max(32,lines.length*z*.6*1.25+13),n=12;
  return{T,i,lines,z,x:clamp(x,rx+4,g.W-rx-4),y,vx:rf(-12,12),vy:0,rx,ry,o:rf(0,TAU),p:Array.from({length:n},(_,k)=>[Math.cos(k/n*TAU),Math.sin(k/n*TAU),rf(1,1.17)]),c:T.c,hp:boss?(SET.mode==='sofa'?4:10):T.n===1&&i<0?2:1,mx:0,fl:0,born:g.t}}
const live2=s=>new Set(s.r.map(r=>r.T)).size;
function speed(g){const s=g.s;return s.auto?25:SET.mode==='arcade'?Math.min(72,28+s.wave*4):25}
function nextTerm(g){const s=g.s;if(!s.q.length){if(s.demo)s.q=shuf(DEMOT).map(w=>({w,de:'',k:''}));else return null}return s.q.shift()}
function spawn(g,y){const s=g.s,t=nextTerm(g);if(!t)return false;const p=words(t.w),T={t,p,n:p.length,got:0,out:0,ord:0,ok:true,c:NEON[s.col++%NEON.length]};
  const near=s.r.filter(r=>r.y<190);let bx=g.W/2,bd=-1;for(let k=0;k<14;k++){const x=rf(90,g.W-90),d=Math.min(999,...near.map(r=>Math.abs(r.x-x)));if(d>bd){bd=d;bx=x}}
  const r=rockOf(g,T,t.w,-1,bx,0);r.y=y===undefined?-r.ry-6:y;s.r.push(r);return true}
const float=(g,s,x,y,c='#fff',z=22)=>g.s.fx.push({s,x:clamp(x,90,g.W-90),y,c,z,l:1.1});
const wave=(g,x,y,c,m=120)=>g.s.rg.push({x,y,c,r:12,m,l:1});
function shards(g,r,n=9){const s=g.s;if(calm)n=4;for(let i=0;i<n;i++){const a=rf(0,TAU),v=rf(50,210);s.sh.push({x:r.x+Math.cos(a)*r.rx*.6,y:r.y+Math.sin(a)*r.ry*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:rf(0,6),w:rf(-6,6),z:rf(8,20),c:r.c,l:rf(.4,.9)})}}

/* ---------- hits ---------- */
function hit(g,r,strong){const s=g.s;if(r.dead)return;if(r.i!=='boss'){s.last=r.T.t;if(!s.demo)infoData(s.last.k.split('|')[0]).catch(()=>{})}r.fl=1;r.hp-=strong?5:1;const T=r.T;
  if(r.hp>0){beep(r.i==='boss'?120+r.hp*18:240,.07,'square',.035);shards(g,r,3);r.vy=-24;return}
  r.dead=true;shards(g,r);boom(.28,1100,.13);
  if(r.i==='boss'){g.score+=s.auto?0:500;float(g,s.auto?'Geschafft!':'+500',r.x,r.y,'#ffdc5c',34);wave(g,r.x,r.y,r.c,420);boom(.9,700,.22);g.shake=.3;drop(g,r.x,r.y);nextWave(g);return tally(g)}
  if(r.i<0&&T.n>1){ /* break into words, mixed up from left to right */
    if(!s.auto)g.score+=10;beep(330,.08,'triangle',.05);
    const slots=shuf(T.p.map((_,k)=>k)),step=Math.min(g.W/(T.n+.4),small(g)?150:190);
    T.p.forEach((w,k)=>{const j=slots[k],q=rockOf(g,T,w,k,r.x+(j-(T.n-1)/2)*step,r.y+(j%2?20:-14));q.vx=(j-(T.n-1)/2)*26;q.vy=-46;q.born=g.t;s.r.push(q)});return tally(g)}
  /* one word */
  if(r.i===T.ord)T.ord++;else if(r.i>=0)T.ok=false;T.got++;wave(g,r.x,r.y,r.c,90);beep(NOTE[Math.min(9,2+T.got+Math.min(4,g.streak))],.14,'triangle',.07);if(!s.auto)g.score+=20;
  T.got+T.out===T.n&&(T.out?lost(g,T):done(g,T,r));tally(g)}
function done(g,T,r){const s=g.s,bonus=T.n>1&&T.ok;g.streak++;g.right++;s.k++;const p=Math.round(100*(bonus?1.5:1)*(1+Math.min(g.streak-1,10)*.1));
  if(!s.auto){g.score+=p;float(g,bonus?`+${p} Reihenfolge!`:'+'+p,r.x,r.y-20,bonus?'#ffdc5c':'#7dffb0',24)}
  g.missed=g.missed.filter(m=>m.t!==T.t);s.log.unshift(T.t);s.cap={t:T.t,c:T.c,l:0,q:CUE[s.cq++%CUE.length]};
  [0,1,2].forEach(i=>beep(NOTE[Math.min(9,3+i*2)],.16,'triangle',.06,.06+i*.07));if(!s.auto&&s.nova<1)s.nova=Math.min(1,s.nova+1/6);
  if(!s.demo)side(g);
  if(s.auto||s.demo)return;if(g.right>=Math.min(SET.len,s.total))s.end=1.6}
function lost(g,T){const s=g.s;g.streak=0;s.k++;s.q.splice(Math.min(s.q.length,6),0,T.t);if(!g.missed.some(m=>m.t===T.t))g.missed.push({en:T.t.w,de:T.t.de,t:T.t})}
function land(g,r){const s=g.s,T=r.T;r.dead=true;for(let i=0;i<(calm?3:12);i++)s.sh.push({x:r.x+rf(-r.rx,r.rx),y:line0(g),vx:rf(-30,30),vy:rf(-120,-20),a:0,w:3,z:rf(5,12),c:r.c,l:rf(.4,.9)});
  s.lineL=1;if(r.i==='boss'){hurt(g);nextWave(g);return}
  const first=!T.out;T.out+=r.i<0?T.n:1;if(first)hurt(g);if(T.got+T.out>=T.n)lost(g,T);tally(g)}
function hurt(g){if(SET.mode!=='arcade'||g.s.auto||g.s.demo||g.lives<=0)return;g.lives--;g.shake=.35;sBad();float(g,'Schild getroffen',g.W/2,line0(g)-30,'#ff8f8f',26);if(g.lives<=0)g.s.end=.9}
const tally=g=>{if(!g.demo)hud(g)};
function nextWave(g){const s=g.s;s.wave++;s.k=0;s.boss=false;s.ban={s:'Welle '+s.wave,l:1.8};s.sp=1.6}
function drop(g,x,y){if(g.s.auto)return;const k=['tri','rap','slo'];if(SET.mode==='arcade'&&g.lives<LIVES)k.push('shi','shi');g.s.pw.push({x,y,k:pick(k)})}
function nova(g){const s=g.s;if(s.nova<1||s.ph!=='play'||s.end)return;s.nova=0;wave(g,g.W/2,shipY(g),'#ffdc5c',Math.hypot(g.W,g.H));boom(1,900,.25);beep(110,.7,'sawtooth',.06);g.shake=.25;
  for(const r of[...s.r])if(r.y>r.ry*.95)hit(g,r,true)}

/* ---------- ship ---------- */
function shoot(g,a,tgt){const s=g.s,y=shipY(g);for(const d of s.on.tri>0&&!tgt?[-.17,0,.17]:[0]){const b=a+d;s.b.push({x:s.x+Math.sin(b)*34,y:y-Math.cos(b)*34,vx:Math.sin(b)*1050,vy:-Math.cos(b)*1050,a:b,tgt,l:1.2})}s.kick=1;beep(720,.05,'square',.018);boom(.06,4200,.04)}
const angle=(g,x,y)=>clamp(Math.atan2(x-g.s.x,shipY(g)-y),-1.25,1.25);
function fire(g){const s=g.s;if(s.cd>0||s.ph!=='play'||s.end)return;s.cd=s.on.rap>0?.11:.21;shoot(g,s.a)}
function auto(g,dt){const s=g.s;s.think-=dt;let t=null,v=-1e9;for(const r of s.r){if(r.dead||r.y<r.ry+(g.demo?0:20)||g.t-r.born<.5)continue;const k=(r.i===r.T.ord?2000:r.i>=0?-3000:0)+(r.i>=0?1000:0)+r.y;if(k>v){v=k;t=r}}
  if(!t){s.a*=.95;return}const d=Math.hypot(t.x-s.x,t.y-shipY(g))/1050,x=t.x+t.vx*d,y=t.y+t.vy*d,w=clamp((t.x-g.W/2)*.75+g.W/2,40,g.W-40);s.x+=clamp(w-s.x,-170*dt,170*dt);const a=angle(g,x,y);s.a+=clamp(a-s.a,-3*dt,3*dt);
  if(s.think<0&&Math.abs(a-s.a)<.03){shoot(g,a,t);s.think=g.demo||s.ph==='set'?.5:t.i==='boss'?.45:t.i<0?1.4:t.T.got+1>=t.T.n?4.5:.9}} /* sofa: time to read and think */

/* ---------- side panel: the terms that were hit ---------- */
function side(g){const s=g.s,t=s.log[0];if(!t)return;$('ask').className='tell';$('qh').textContent=SET.cue&&s.cap?s.cap.q:'Getroffen';$('qh').lang=SET.cue?'en':'de';$('q').className='';$('q').lang='en';$('q').textContent=t.w;
  $('ans').innerHTML=(t.de?`<li lang="de">${esc(t.de)}</li>`:'')+`<li class="rgT" lang="en">${esc(topicOf(t.k))}</li>`;
  const l=$('last');l.hidden=false;l.innerHTML=`<p class="ln"><a href="${esc(duck(t.w))}" target="_blank" rel="noopener">Mehr Infos bei Duck.ai</a><a href="${esc(YT(t.w))}" target="_blank" rel="noopener">YouTube</a></p>${s.log.length>1?`<p class="rgH">Vorher getroffen</p><ul class="rgL">${s.log.slice(1,9).map(t=>`<li><a lang="en" href="${esc(duck(t.w))}" target="_blank" rel="noopener">${esc(t.w)}</a></li>`).join('')}</ul>`:''}<p class="rgB"><button type="button" id="rgNew">Andere Begriffe</button><button type="button" id="rgEnd">Runde beenden</button></p>`;
  $('rgNew').onclick=()=>{fresh=true;start()};$('rgEnd').onclick=()=>over(g)}
function over(g,won=true,text){if(g.over)return;const s=g.s;if(s.auto)g.score=0;const mis=g.missed.map(m=>m.t);g.finish(won,text||'Runde beendet');const box=$('over').firstElementChild;
  box.querySelectorAll('h3,ul').forEach(e=>e.remove());box.querySelectorAll('p').forEach(e=>{if(/Kein Fehler/.test(e.textContent)||s.auto&&/Punkte|Rekord/.test(e.textContent))e.remove()});
  const li=t=>`<li><a lang="en" href="${esc(duck(t.w))}" target="_blank" rel="noopener">${esc(t.w)}</a>${t.de?' = '+esc(t.de):''}</li>`,seen=[...new Set(s.log)].reverse();
  box.querySelector('.bt').insertAdjacentHTML('beforebegin',`<div class="rgO">${seen.length?`<h3>${seen.length===1?'1 Begriff':seen.length+' Begriffe'} getroffen. Welche kannst du erklären?</h3><ul>${seen.map(li).join('')}</ul>`:''}${mis.length?`<h3>Durchgefallen</h3><ul>${mis.map(li).join('')}</ul>`:''}</div>`);
  const b=document.createElement('button');b.textContent='Andere Begriffe';b.onclick=()=>{fresh=true;start()};$('oA').after(b)}

/* ---------- pause card: read up on the term that was shot last (also when it is not complete yet) ---------- */
const FINGER=matchMedia('(hover:none)').matches,SP=FINGER?'':' <kbd>Leertaste</kbd>';let card=null;const noCard=()=>{if(card)card.remove();card=null},noInfo=()=>{noCard();['rgI','rgT'].forEach(i=>{const b=$(i);if(b)b.remove()})};
function infoBtn(){noInfo();const b=document.createElement('button');b.type='button';b.id='rgI';b.title='Spiel anhalten und den letzten Begriff nachlesen (Leertaste)';b.innerHTML='Pause + Info'+SP;b.onclick=()=>togglePause(true);$('stage').appendChild(b);
  /* Themen wechseln (1.1.2027, Kips Wunsch): aus der laufenden Runde zurück zur Themenauswahl */
  const t=document.createElement('button');t.type='button';t.id='rgT';t.title='Runde beenden und andere Lernfelder und Themen wählen';t.textContent='Themen wechseln';t.onclick=()=>{fresh=true;$('bRe').click()};$('stage').appendChild(t)}
function showCard(){noCard();const s=ME.g.s,t=s.last,old=s.log.filter(x=>x!==t).slice(0,4),el=card=document.createElement('div');el.id='rgP';el.setAttribute('role','dialog');el.setAttribute('aria-label','Pause');
  const ext=(u,c,h,l)=>`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener"${l?' lang="en"':''}>${h}</a>`;
  el.innerHTML=`<div>${t?`<p class="k">Pause. Zuletzt getroffen:</p><h2 lang="en">${esc(t.w)}</h2>${t.de?`<p class="de">${esc(t.de)}</p>`:''}<p class="tp" lang="en">${esc(topicOf(t.k))}</p><div class="ex" lang="en" hidden></div><div class="b">${ext(duck(t.w),'go','Bei Duck.ai nachlesen')}${ext(YT(t.w),'','YouTube')}</div>`:'<h2>Pause</h2><p class="tp">Triff einen Begriff. Danach kannst du ihn hier nachlesen.</p>'}<button type="button">Weiterspielen${SP}</button>
  ${old.length?`<p class="k">Davor getroffen (öffnet Duck.ai)</p><p class="rgV">${old.map(x=>ext(duck(x.w),'',esc(x.w),1)).join('')}</p>`:''}</div>`;
  $('stage').appendChild(el);
  if(t){const[l,i]=t.k.split('|');infoData(l).then(d=>{const b=el.querySelector('.ex'),x=d.t[i][t.j].map(n=>d.d[n]);if(x.length){b.innerHTML=x.map(([w,e])=>`<p>${w&&!e.toLowerCase().replace(/^(an?|the) /,'').startsWith(w.toLowerCase())?`<b>${esc(w)}:</b> `:''}${esc(e)}${/[.!?]$/.test(e)?'':'.'}</p>`).join('');b.hidden=false}}).catch(()=>{})}
  el.querySelector('button').onclick=()=>{togglePause(false);cv.focus({preventScroll:true})};(el.querySelector('a.go')||el.querySelector('button')).focus({preventScroll:true})}
const tp0=togglePause;togglePause=function(v){tp0(v);if(!ME.g||!ME.def||ME.def.id!=='regen'||ME.g.s.ph!=='play')return;if(ME.pause&&ME.run)showCard();else noCard()};
/* space bar = pause and go on, so it does not shoot here (up arrow or Enter shoot). Buttons outside the playfield keep their space bar. */
addEventListener('keydown',e=>{if(e.key!==' '||e.ctrlKey||e.metaKey||e.altKey||!ME.g||!ME.def||ME.def.id!=='regen'||ME.g.s.ph!=='play'||ME.g.over||!ME.run)return;
  const t=e.target;if(/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t.closest&&t.closest('button,a,summary')&&!t.closest('#stage'))return;e.preventDefault();e.stopPropagation();if(!e.repeat&&!ME.hold)togglePause()},true);

/* ---------- selection ---------- */
const css=document.createElement('style');css.textContent=`
body:has(#play[data-g=regen]:not([hidden])) #pick>label:not(:last-child){display:none}
@media(min-width:861px){#play[data-g=regen]{grid-template-columns:minmax(230px,300px) minmax(0,1fr)}}
[data-g=regen] #ans li{font-size:18px;color:var(--ink)}[data-g=regen] #ans .rgT{font-size:14px;color:var(--soft)}
.rgH{color:var(--soft);font-size:14px;margin:12px 0 4px!important}.rgL{list-style:none;margin:0;padding:0;display:grid;gap:2px}.rgL a,.rgO a{display:inline-block;padding:3px 0}.rgB{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0!important}
#rgT{position:absolute;left:12px;top:62px;z-index:2;min-height:36px;font-size:14px;opacity:.9;border-radius:999px;background:#0b1130d9;border-color:#5fe3f3;color:#dffaff;padding:4px 16px}
#rgI{position:absolute;left:12px;top:12px;z-index:2;min-height:44px;border-radius:999px;background:#0b1130d9;border-color:#5fe3f3;color:#dffaff;padding:4px 16px}
#rgI kbd,#rgP kbd{font:600 13px/1 Outfit,sans-serif;border:1px solid currentColor;border-bottom-width:3px;border-radius:6px;padding:3px 7px;margin-left:7px;opacity:.85}
#rgP{position:absolute;inset:0;z-index:6;display:grid;place-items:center;overflow:auto;padding:14px;background:#050b18d9;text-align:center}#rgP>div{width:min(620px,100%);background:#0b1626;border:2px solid var(--k);border-radius:22px;padding:20px 24px 22px}
#rgP p{margin:0}#rgP .k{color:var(--soft);font-size:15px}#rgP h2{font-size:clamp(26px,3.6vw,44px);color:#fff;margin:4px 0 6px;overflow-wrap:anywhere}#rgP .de{font-size:20px}#rgP .tp{color:var(--soft);font-size:15px;margin-bottom:12px}
#rgP .ex{text-align:left;margin:4px auto 0;padding:12px 16px;border-radius:12px;background:#12283a;color:#eaf6f9;font-size:18px;line-height:1.4;display:grid;gap:7px}#rgP .ex[hidden]{display:none}#rgP .b{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:14px 0 10px}#app #rgP .b a{display:inline-flex;align-items:center;min-height:50px;padding:6px 24px;border-radius:12px;border:1px solid var(--cy);font-weight:700;text-decoration:none;font-size:18px}#app #rgP .b a.go{background:var(--cy);color:#03202a}
#rgP .rgV{display:flex;flex-wrap:wrap;justify-content:center;gap:0 18px}#rgP .rgV a{padding:7px 0}#rgP button{margin:0 0 14px;padding:6px 28px}
@media(max-width:560px){#rgP{padding:10px}#rgP>div{padding:12px 14px 14px}#rgP h2~.tp:has(~.b){display:none}#rgP .ex{font-size:16px;padding:10px 12px}#app #rgP .b a{padding:4px 14px;font-size:16px;min-height:44px}#rgP .b{gap:8px;margin:10px 0 8px}}
.rgO{max-height:max(130px,calc(100vh - 650px));overflow:auto;margin-top:8px;text-align:left}.rgO ul{columns:2 200px;column-gap:24px}.rgO li{break-inside:avoid}
#rgSet{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;background:#050b18ea;text-align:left}
#rgSet .bd{flex:1;overflow:auto;padding:18px 22px 8px}#rgSet h2{font-size:clamp(24px,2.6vw,34px);margin:0 0 12px;color:#fff}
#rgSet .f{display:grid;grid-template-columns:1.5fr 1fr;gap:10px 14px}#rgSet .f label{font-size:14px;color:var(--soft);display:grid;gap:3px}
#rgSet .tl{list-style:none;margin:12px 0 0;padding:0;border-top:1px solid var(--line)}#rgSet .tl>li{border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;align-items:center;gap:0 10px}
#rgSet .tl>.sb{color:var(--cy2);font-weight:600;font-size:14px;padding:12px 0 6px}
#rgSet .tl label,#rgSet .ck{flex:1 1 200px;display:flex;align-items:center;gap:12px;min-height:46px;cursor:pointer;line-height:1.3}
#app #rgSet input[type=checkbox]{flex:none;width:22px;height:22px;min-height:0;padding:0;accent-color:var(--cy)}
#rgSet .tl small{color:var(--soft);font-size:13px}
#rgSet .tl button{min-height:38px;padding:3px 12px;font-size:14px}
#rgSet .ch{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px;padding:4px 0 14px}#rgSet .ch p{flex:1 1 100%;margin:0;color:var(--soft);font-size:14px}
#rgSet .ch button{border-radius:999px;font-weight:500}#rgSet .ch button[aria-pressed=false]{opacity:.55;text-decoration:line-through}
#rgSet .md{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#rgSet .md button{text-align:left;padding:9px 13px}#rgSet .md b{display:block;font-size:17px}#rgSet .md span{font-weight:400;font-size:13.5px;line-height:1.3;color:var(--soft);display:block}#rgSet .md button[aria-pressed=true] span{color:#d3eef4}
#rgSet .ft{border-top:1px solid var(--line);background:#0b1626;padding:12px 22px;display:grid;gap:10px}
#rgSet .rw{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}#rgSet .rw p{margin:0 auto 0 0;font-weight:600}#rgSet .rw select{width:auto!important}#rgSet .rw .ck{flex:0 0 auto}
#rgSet .go{font-size:19px;padding:8px 30px}#rgSet .go:disabled{opacity:.45;cursor:default}
@media(max-width:860px){#play.rgS #stage{height:auto!important}#rgSet{position:relative;inset:auto}#rgSet .bd{max-height:52vh;padding:14px 14px 6px}#rgSet .ft{padding:12px 14px}#rgSet .f{grid-template-columns:1fr}#play.rgS #ask,#play.rgS #last{display:none}#rgSet .md{grid-template-columns:1fr}#rgSet .go{flex:1 1 100%}}
@media(max-width:860px){#rgSet .md button{padding:6px 12px}#play[data-g=regen] #ask{display:none}}`;
document.head.appendChild(css);
const closeSet=()=>{if(setEl)setEl.remove();setEl=null;$('play').classList.remove('rgS')};
async function setup(){closeSet();const el=setEl=document.createElement('div');el.id='rgSet';el.innerHTML='<div class="bd"><p>Themen werden geladen …</p></div>';$('stage').appendChild(el);$('play').classList.add('rgS');$('last').hidden=true;tell(null,'So geht’s','Schieße den Begriff ab, dann zerfällt er in seine Wörter. Triff alle Wörter, am besten in der richtigen Reihenfolge.');
  try{await index()}catch(e){el.innerHTML='<div class="bd"><p>Die Begriffe konnten nicht geladen werden. Bitte lade die Seite neu.</p></div>';return}
  if(setEl!==el)return;SET.sel=SET.sel.filter(topicOf);if(!IX.some(b=>b[0]===SET.lf))SET.lf='LF1';
  const gr=[...new Set(IX.map(b=>b[1]))],off=new Set(SET.off);
  el.innerHTML=`<div class="bd"><h2>Welche Begriffe sollen fallen?</h2><div class="f"><label>Lernfeld<select id="rgLf">${gr.map(n=>`<optgroup label="${esc(n)}">${IX.filter(b=>b[1]===n).map(b=>`<option value="${b[0]}">${b[0]}: ${esc(b[2])}</option>`).join('')}</optgroup>`).join('')}</select></label><label>Thema suchen (alle Lernfelder)<input type="search" id="rgQ" placeholder="zum Beispiel firewall" autocomplete="off"></label></div><ul class="tl"></ul></div>
  <div class="ft"><div class="md" role="group" aria-label="Spielart">${Object.entries(MODES).map(([k,[n,d]])=>`<button type="button" data-m="${k}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
  <div class="rw"><label class="ck"><input type="checkbox" id="rgC"${SET.cue?' checked':''}>Denkanstöße zeigen</label><select id="rgN" aria-label="Länge der Runde"><option value="20">20 Begriffe</option><option value="50">50 Begriffe</option><option value="99999">Alle Begriffe</option></select></div>
  <div class="rw"><p aria-live="polite"></p><button type="button" id="rgX">Auswahl leeren</button><button type="button" id="rgR">Zufälliges Thema</button><button type="button" class="go" id="rgGo">Los</button></div></div>`;
  const q=s=>el.querySelector(s),ul=q('.tl');q('#rgLf').value=SET.lf;q('#rgN').value=SET.len;
  const sum=()=>{const n=SET.sel.length,o=SET.off.filter(x=>SET.sel.some(k=>x.startsWith(k+'|'))).length,c=n*100-o;q('.rw p').textContent=n?`${n} ${n===1?'Thema':'Themen'}, ${c.toLocaleString('de-DE')} Begriffe`:'Wähle ein oder mehrere Themen.';q('#rgGo').disabled=!c;q('#rgX').disabled=!n;q('#rgN').disabled=SET.mode==='sofa';el.querySelectorAll('.md button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===SET.mode));
    const a=q('#rgAll');if(a){const ks=[...ul.querySelectorAll('[data-k]')].map(e=>e.dataset.k);a.checked=ks.length>0&&ks.every(k=>SET.sel.includes(k))}save()};
  const row=(k,t,l)=>`<li><label><input type="checkbox" data-k="${k}"${SET.sel.includes(k)?' checked':''}><span><span lang="en">${esc(t)}</span>${l?` <small>${l}</small>`:''}</span></label><button type="button" data-o="${k}" aria-expanded="false" aria-label="Begriffe zeigen: ${esc(t)}">Begriffe</button></li>`;
  const list=()=>{const f=q('#rgQ').value.trim().toLowerCase();
    if(f){const ws=f.split(/\s+/),h=IX.flatMap(b=>b[3].map((t,i)=>[b[0]+'|'+i,t[1],b[0]])).filter(x=>ws.every(w=>(x[1]+' '+x[2]).toLowerCase().includes(w)));ul.innerHTML=h.length?h.slice(0,80).map(x=>row(...x)).join('')+(h.length>80?`<li class="sb">${h.length-80} weitere. Suche genauer.</li>`:''):'<li class="sb">Kein Thema gefunden. Die Themen haben englische Titel.</li>'}
    else{const b=IX.find(b=>b[0]===SET.lf);let p='';ul.innerHTML=`<li><label><input type="checkbox" id="rgAll"><b>Alle ${b[3].length} Themen aus ${b[0]}</b></label></li>`+b[3].map((t,i)=>(t[0]!==p?(p=t[0],b[3].some(x=>x[0]!=='c')?`<li class="sb">${SUB[p]}</li>`:''):'')+row(b[0]+'|'+i,t[1])).join('')}sum()};
  const tick=(k,on)=>{SET.sel=SET.sel.filter(x=>x!==k);if(on)SET.sel.push(k)};
  q('#rgLf').onchange=e=>{SET.lf=e.target.value;q('#rgQ').value='';list();lfData(SET.lf).catch(()=>{})};q('#rgQ').oninput=list;
  q('#rgC').onchange=e=>{SET.cue=e.target.checked;save()};q('#rgN').onchange=e=>{SET.len=+e.target.value;save()};
  ul.onchange=e=>{const c=e.target;if(c.id==='rgAll')ul.querySelectorAll('[data-k]').forEach(x=>{x.checked=c.checked;tick(x.dataset.k,c.checked)});else tick(c.dataset.k,c.checked);sum()};
  /* single terms can be switched off and on again */
  ul.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.t!==undefined){const id=b.dataset.t,on=off.has(id);on?off.delete(id):off.add(id);b.setAttribute('aria-pressed',on);SET.off=[...off];return sum()}
    const li=b.parentNode,k=b.dataset.o,old=li.querySelector('.ch');b.setAttribute('aria-expanded',!old);if(old)return old.remove();const[l,i]=k.split('|'),d=document.createElement('div');d.className='ch';d.textContent='Wird geladen …';li.appendChild(d);
    try{const t=(await lfData(l))[i];d.innerHTML='<p>Klicke auf einen Begriff, um ihn auszulassen.</p>'+t.map(s=>{const w=s.split('=')[0];return`<button type="button" lang="en" data-t="${esc(k+'|'+w)}" aria-pressed="${!off.has(k+'|'+w)}">${esc(w)}</button>`}).join('')}catch(x){d.textContent='Konnte nicht geladen werden. Bitte noch einmal versuchen.'}};
  q('.md').onclick=e=>{const b=e.target.closest('button');if(b){SET.mode=b.dataset.m;sum()}};
  q('#rgX').onclick=()=>{SET.sel=[];list()};
  q('#rgR').onclick=()=>{const b=pick(IX),i=ri(b[3].length);SET.lf=b[0];SET.sel=[b[0]+'|'+i];q('#rgLf').value=b[0];q('#rgQ').value='';list();const c=ul.querySelector(`[data-k="${SET.sel[0]}"]`);if(c)c.closest('li').scrollIntoView({block:'center'})};
  q('#rgGo').onclick=async e=>{const b=e.currentTarget;b.disabled=true;b.textContent='Lädt …';try{await load()}catch(x){b.disabled=false;b.textContent='Los';q('.rw p').textContent='Laden hat nicht geklappt. Bitte noch einmal versuchen.';return}if(setEl!==el)return;if(!POOL.length){b.textContent='Los';return sum()}fresh=false;closeSet();start();if(innerWidth<861)$('stage').scrollIntoView({block:'center'})};
  list()}

/* ---------- the game ---------- */
game({id:'regen',n:'Begriffsregen',cat:'Action',clear:true,manual:true,free:true,pre:150,d:'Schieße die fallenden Begriffe aus dem Themenpool ab.',
 h:'Ziele mit der Maus oder dem Finger und halte gedrückt, um zu schießen. Mit der Tastatur: links und rechts steuern, Pfeil hoch oder Enter schießen. Ein Treffer zerlegt den Begriff in seine Wörter. Triff alle Wörter in der richtigen Reihenfolge für Extrapunkte. Taste E oder ein Tipp auf den Stern: Nova. Ist ein Begriff unklar? Die Leertaste oder „Pause + Info“ hält das Spiel an, dort kannst du ihn bei Duck.ai nachlesen.',
 init(g){g.s={ph:'demo',demo:g.demo,x:g.W/2,a:0,r:[],b:[],sh:[],fx:[],rg:[],pw:[],on:{},q:[],log:[],col:ri(6),cq:ri(12),cd:0,think:.4,sp:.2,nova:0,wave:1,k:0,kick:0,lineL:0,uf:null,ut:rf(16,26),cap:null,ban:null,total:0};g.lives=5},
 begin(g){const s=g.s;if(g.demo){s.auto=true;for(const y of[60,190,300])spawn(g,y);return}
  if(ME.fresh)fresh=true;if(fresh||!POOL.length){s.ph='set';s.demo=s.auto=true;setup();return}
  s.ph='play';infoBtn();s.auto=SET.mode==='sofa';s.q=shuf(POOL);s.total=POOL.length;s.ban={s:s.auto?'Sofa-Modus':'Welle 1',l:1.8};$('last').hidden=true;tell(null,MODES[SET.mode][0],SET.sel.length===1?topicOf(SET.sel[0]):SET.sel.length+' Themen, '+POOL.length.toLocaleString('de-DE')+' Begriffe');tally(g)},
 swap(){},end(){closeSet();noInfo()},
 raw(g,k){if(k==='i'&&g.s.ph==='play'){togglePause(true);return true}if(k==='e'){nova(g);return true}},
 tap(g,x,y){const s=g.s;if(!s.auto&&s.nova>=1&&dist(x,y,g.W-40,line0(g)-36)<44){nova(g);g.ptr.down=false;return}if(!s.auto){s.a=angle(g,x,y);fire(g)}},
 step(g,dt0){const s=g.s;if(g.over)return;if(s.ph==='play'&&SET.mode==='sofa'&&!g.demo&&!s.demo&&window.GWSofaBeat)GWSofaBeat();const slow=s.on.slo>0?.45:1,dt=dt0*slow,L=line0(g);
  for(const k in s.on)s.on[k]-=dt0;s.cd-=dt0;s.kick=Math.max(0,s.kick-dt0*7);s.lineL=Math.max(0,s.lineL-dt0*2);
  if(s.auto)auto(g,dt0);else{const px=s.x;s.x=slide(g,s.x,520,dt0,34);let a=0;if(g.ptr.on)a=angle(g,g.ptr.x,Math.min(g.ptr.y,shipY(g)-40));else{let bd=.2;for(const r of s.r){const b=angle(g,r.x,r.y);if(r.y>0&&Math.abs(b)<bd){bd=Math.abs(b);a=b}}}
   s.a+=clamp(a-s.a,-14*dt0,14*dt0);s.tilt=clamp((s.x-px)/Math.max(dt0,.001)/520,-1,1);if(g.keys.fire||g.keys.up||g.ptr.down)fire(g)}
  /* new terms */
  if(s.ph==='play'&&!s.end&&!s.auto||s.ph!=='play'||s.auto){s.sp-=dt;const n=live2(s),max=s.demo?3:s.auto?2:SET.mode==='arcade'?Math.min(small(g)?4:6,3+(s.wave>>1)):small(g)?2:3;
   if(s.boss){}else if(!s.demo&&s.k>=8){if(!n&&!s.end){s.boss=true;const t=s.log[0]||POOL[0],T={t,p:[],n:1,got:0,out:0,c:'#ff6b98'},r=rockOf(g,T,topicOf(t.k)||'Themenpool','boss',g.W/2,0);r.y=-r.ry;s.r.push(r);s.ban={s:'Themen-Komet',l:1.8};beep(90,.6,'sawtooth',.05)}}
   else if(s.sp<0&&n<max&&s.k+n<(s.demo?1e9:8)){if(spawn(g))s.sp=(s.auto?3.2:SET.mode==='arcade'?Math.max(1.2,3-s.wave*.2):2.6)*rf(.8,1.2);
    else if(!n&&!s.end){if(s.auto){if(!s.wait){s.wait=true;further().then(()=>{s.wait=false;if(g.over)return;s.q=shuf(POOL);s.log=[];s.ban={s:topicOf(SET.sel[0]),l:2.6}},()=>{s.wait=false;over(g)})}}else s.end=1}}}
  /* rocks */
  const v0=speed(g);for(const r of s.r){const v=v0*(r.i==='boss'?.62:r.i>=0?.8:1);r.vy+=(v-r.vy)*Math.min(1,dt*1.8);r.vx*=1-Math.min(1,dt*(r.i>=0?.9:.05));r.x+=r.vx*dt;r.y+=r.vy*dt;r.fl=Math.max(0,r.fl-dt0*5);if(r.i>=0&&r.y<r.ry+6){r.y=r.ry+6;r.vy=Math.max(0,r.vy)}if(r.x<r.rx+3){r.x=r.rx+3;r.vx=Math.abs(r.vx)}if(r.x>g.W-r.rx-3){r.x=g.W-r.rx-3;r.vx=-Math.abs(r.vx)}}
  for(let i=0;i<s.r.length;i++)for(let j=i+1;j<s.r.length;j++){const a=s.r[i],b=s.r[j],ox=a.rx+b.rx+6-Math.abs(a.x-b.x),oy=a.ry+b.ry+4-Math.abs(a.y-b.y);if(ox>0&&oy>0){if(ox<oy*1.6){const d=(a.x<b.x?1:-1)*Math.min(ox,90*dt);a.x-=d/2;b.x+=d/2}else{const d=(a.y<b.y?1:-1)*Math.min(oy,60*dt);if(d>0)a.y-=d;else b.y+=d}}}
  for(const r of[...s.r])if(!r.dead&&r.y+r.ry*.7>L)land(g,r);
  /* shots */
  for(const b of s.b){b.x+=b.vx*dt0;b.y+=b.vy*dt0;b.l-=dt0;if(s.uf&&!b.tgt&&Math.abs(b.x-s.uf.x)<44&&Math.abs(b.y-s.uf.y)<24){b.l=0;g.pop(s.uf.x,s.uf.y,'#8fe388');boom(.4,900,.14);drop(g,s.uf.x,s.uf.y);g.score+=50;float(g,'+50',s.uf.x,s.uf.y,'#8fe388');s.uf=null;s.ut=rf(18,30);tally(g);continue}
   for(const r of s.r){if(r.dead||b.tgt&&!b.tgt.dead&&b.tgt!==r||g.t-r.born<.16||r.y<r.ry*.95)continue; /* first readable, then hittable */const dx=(b.x-r.x)/(r.rx*1.08),dy=(b.y-r.y)/(r.ry*1.08);if(dx*dx+dy*dy<1){b.l=0;g.pop(b.x,b.y,r.c,4);hit(g,r);break}}if(g.over)return}
  s.b=s.b.filter(b=>b.l>0&&b.y>-20&&b.x>-20&&b.x<g.W+20);s.r=s.r.filter(r=>!r.dead);
  /* supply ship and extras */
  if(!s.auto){if(s.uf){s.uf.x+=s.uf.v*dt;if(s.uf.x<-60||s.uf.x>g.W+60){s.uf=null;s.ut=rf(18,30)}}else if((s.ut-=dt)<0){const l=R()<.5;s.uf={x:l?-50:g.W+50,y:rf(50,110),v:(l?1:-1)*rf(75,110)}}
   for(const p of s.pw){p.y+=95*dt0;const d=dist(p.x,p.y,s.x,shipY(g));if(d<170||p.y>L-20){p.x+=(s.x-p.x)*Math.min(1,dt0*5);if(p.y>shipY(g))p.y=shipY(g)}if(d<40){p.d=1;if(p.k==='shi')g.lives=Math.min(LIVES,g.lives+1);else s.on[p.k]=p.k==='slo'?7:9;float(g,POW[p.k][0],s.x,L-24,POW[p.k][2],24);sGood()}}s.pw=s.pw.filter(p=>!p.d)}
  for(const q of s.sh){q.x+=q.vx*dt0;q.y+=q.vy*dt0;q.a+=q.w*dt0;q.l-=dt0}s.sh=s.sh.filter(q=>q.l>0);for(const f of s.fx){f.y-=34*dt0;f.l-=dt0}s.fx=s.fx.filter(f=>f.l>0);
  for(const w of s.rg){w.r+=(w.m-w.r)*Math.min(1,dt0*4);w.l-=dt0*1.5}s.rg=s.rg.filter(w=>w.l>0);if(s.cap)s.cap.l+=dt0;if(s.ban&&(s.ban.l-=dt0)<0)s.ban=null;
  if(s.end&&(s.end-=dt0)<=0){if(g.lives<=0)return over(g,false,'Alle Schilde verbraucht');over(g,true,'Geschafft!')}},
 draw(g){const s=g.s,{W,H}=g,L=line0(g);
  const l=C.createLinearGradient(0,0,0,L);l.addColorStop(0,'#050817');l.addColorStop(.62,'#101540');l.addColorStop(1,'#43205f');C.fillStyle=l;C.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){const z=1+i%3,x=(i*137.5)%W,y=((i*i*31.7)%L+(calm?0:g.t*4*z))%L;C.globalAlpha=.2+z*.17;box(x,y,z*.8+.4,z*.8+.4,'#e2f3ff')}C.globalAlpha=1;
  /* retro sun and grid */
  C.save();C.beginPath();C.rect(0,0,W,L);C.clip();const sr=Math.min(W*.2,120),sg=C.createLinearGradient(0,L-sr,0,L);sg.addColorStop(0,'#ffcf6b66');sg.addColorStop(1,'#ff5fa266');circ(W/2,L+8,sr,sg);for(let i=0;i<5;i++)box(W/2-sr,L-12-i*17,sr*2,7-i,'#2a1a50');C.restore();
  box(0,L,W,H-L,'#0a0a24');C.save();C.beginPath();C.rect(0,L,W,H-L);C.clip();C.globalAlpha=.5;for(let i=-14;i<15;i++)line(W/2+i*34,L,W/2+i*130,H,'#7b4fd0',1.2);for(let i=0;i<7;i++){const k=((i+(calm?0:g.t*.35)%1)/7)**2;line(0,L+k*(H-L),W,L+k*(H-L),'#7b4fd0',1.2)}C.restore();
  const sc=SET.mode==='arcade'&&!s.demo&&g.lives<2?'#ff6b7e':'#5fe3f3';C.globalAlpha=.25+s.lineL*.4;line(0,L,W,L,sc,9);C.globalAlpha=1;line(0,L,W,L,sc,2.5);
  for(const w of s.rg){C.globalAlpha=Math.max(0,w.l)*.7;ring(w.x,w.y,w.r,w.c,4)}C.globalAlpha=1;
  for(const q of s.sh){C.globalAlpha=Math.min(1,q.l*2);const x=Math.cos(q.a)*q.z/2,y=Math.sin(q.a)*q.z/2;line(q.x-x,q.y-y,q.x+x,q.y+y,q.c,2.5)}C.globalAlpha=1;
  if(s.uf){const{x,y}=s.uf;ell(x,y-8,20,15,'#bff5ff66');ell(x,y,42,13,'#1c4a3a');C.strokeStyle='#8fe388';C.lineWidth=3;C.beginPath();C.ellipse(x,y,42,13,0,0,TAU);C.stroke();for(let k=-1;k<2;k++)circ(x+k*22,y+2,3.5,(g.t*4+k|0)%2?'#ffdc5c':'#8fe388')}
  /* rocks: neon outline, dark inside, upright text */
  for(const r of s.r){const a=calm?0:Math.sin(g.t*.7+r.o)*.09,boss=r.i==='boss';C.save();C.translate(r.x,r.y);C.save();C.rotate(a);C.beginPath();r.p.forEach(([x,y,k],i)=>C[i?'lineTo':'moveTo'](x*r.rx*k,y*r.ry*k));C.closePath();C.fillStyle=r.fl>0?'#33406e':'#0b1130f2';C.fill();C.lineJoin='round';C.strokeStyle=r.c;C.globalAlpha=.22;C.lineWidth=boss?16:11;C.stroke();C.globalAlpha=1;C.lineWidth=boss?5:3;C.stroke();
   if(r.hp===1&&r.T.n===1&&r.i===-1||boss&&r.hp<6){C.globalAlpha=.45;line(-r.rx*.7,-r.ry*.72,-r.rx*.4,-r.ry*.86,r.c,2);line(r.rx*.35,r.ry*.8,r.rx*.72,r.ry*.7,r.c,2);C.globalAlpha=1}C.restore();
   r.lines.forEach((t,i)=>txt(t,0,(i-(r.lines.length-1)/2)*r.z*1.14+1,r.z,'#fff'));if(boss){const m=SET.mode==='sofa'?4:10;box(-60,r.ry*1.2+12,120,8,'#0b1130',4);box(-60,r.ry*1.2+12,120*Math.max(0,r.hp/m),8,r.c,4)}C.restore()}
  for(const b of s.b)at(b.x,b.y,b.a,()=>{box(-5,-15,10,30,'#5fe3f344',5);box(-2,-13,4,26,'#eaffff',2)});
  for(const p of s.pw){const[,i,c]=POW[p.k];circ(p.x,p.y,20,'#0b1130');ring(p.x,p.y,20,c,3.5);txt(i,p.x,p.y+1,22,c)}
  /* ship */
  const y=shipY(g)+s.kick*4;at(s.x,y,s.a*.8,()=>{if(!calm)poly([-8,18,0,34+R()*12,8,18],'#ff9d4d');C.globalAlpha=.25;C.strokeStyle='#5fe3f3';C.lineWidth=10;C.lineJoin='round';const P=()=>{C.beginPath();C.moveTo(0,-32);C.lineTo(25,22);C.lineTo(0,11);C.lineTo(-25,22);C.closePath()};P();C.stroke();C.globalAlpha=1;P();C.fillStyle='#0d2c3f';C.fill();C.lineWidth=3.5;C.stroke();circ(0,-4,5,'#eaffff')});
  /* caption: the last complete term */
  const c=s.cap;if(c&&s.ph!=='set'&&!g.demo){const k=Math.min(1,c.l*5),o=clamp((s.auto?14:9)-c.l,0,1);if(o>0){C.globalAlpha=o;let z=32;const m=W-40,w=wide(c.t.w,z);if(w>m)z*=m/w;const sub=[SET.cue?c.q:'',c.t.de].filter(Boolean).join('   ·   ');let z2=18;const w2=wide(sub,z2);if(w2>m)z2*=m/w2;box(0,H-62,W,62,'#070b1ed9');at(W/2,H-(sub?41:31),0,()=>{C.scale(.8+.2*k,.8+.2*k);txt(c.t.w,0,0,z,c.c)});if(sub)txt(sub,W/2,H-15,z2,'#dbe8f5','center',500);C.globalAlpha=1}}
  if(!c&&s.ph==='play'){box(0,H-62,W,62,'#070b1ed9');txt((FINGER?'„Pause + Info“ oben links':'Leertaste')+': Pause',W/2,H-41,26,'#5fe3f3');txt('Begriff unklar? In der Pause kannst du ihn nachlesen.',W/2,H-15,18,'#dbe8f5','center',500)}
  if(s.ph==='play'&&!s.auto){const x=W-40,q=L-36,f=s.nova>=1,R0=f?24+Math.sin(g.t*5)*2:20;C.save();C.translate(x,q);const st=r=>{C.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*TAU/10,d=i%2?r*.45:r;C[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)}C.closePath()};st(R0);C.fillStyle='#0b1130cc';C.fill();C.save();C.clip();box(-30,R0-R0*2*s.nova,60,60,'#ffdc5c');C.restore();st(R0);C.strokeStyle='#ffdc5c';C.lineWidth=2.5;C.stroke();C.restore();if(f)txt('Nova (E)',x-34,q+2,17,'#ffdc5c','right');
   if(SET.mode==='arcade')for(let i=0;i<LIVES;i++){C.globalAlpha=i<g.lives?1:.22;ring(26+i*24,L-24,8,'#5fe3f3',4)}C.globalAlpha=1;
   const n=Math.min(SET.len,s.total);txt(g.right+' / '+n,W-16,22,18,'#dbe8f5','right',600);let yy=small(g)?96:84;for(const k in s.on)if(s.on[k]>0){txt(POW[k][0],16,yy,17,POW[k][2],'left');box(16,yy+13,90*Math.min(1,s.on[k]/9),4,POW[k][2],2);yy+=34}}
  for(const f of s.fx){C.globalAlpha=Math.min(1,f.l*2);txt(f.s,f.x,f.y,f.z,f.c)}C.globalAlpha=1;
  if(s.ban&&s.ph==='play'){C.globalAlpha=Math.min(1,s.ban.l*2);let z=54;const w=wide(s.ban.s,z);if(w>W-60)z*=(W-60)/w;txt(s.ban.s,W/2,H*.38,z,'#ffdc5c');C.globalAlpha=1}}});
}
