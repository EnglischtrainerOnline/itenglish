/* IT-Karten: page and table. Rules: engine.js, connection: net.js. */
(()=>{
"use strict";
const $=i=>document.getElementById(i),{Table,ri}=TCEngine,{Host,Guest,ticker,rid}=TCNet;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const H=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h;return true}};
const get=(s,k)=>{try{return JSON.parse(s.getItem(k))||null}catch(e){return null}},put=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,JSON.stringify(v))}catch(e){}};
const store={nick:'',play:true,set:'LF1',cat:'all',own:'',snd:false,say:false,opts:{},...get(localStorage,'techCards1')};const save=()=>put(localStorage,'techCards1',store);
store.opts={game:'last',mode:'en',q:'all',time:60,talk:true,hand:5,...store.opts};
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',newCode=()=>Array.from({length:5},()=>ABC[ri(ABC.length)]).join('');
/* ---------- words (same files as the Spielhalle) ---------- */
let BANK=[];const LF={},jobs={};
const getJ=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r.json()};
const load=id=>LF[id]?Promise.resolve():jobs[id]=jobs[id]||getJ('../tech-arcade/w/'+id+'.json').then(r=>{LF[id]=r.map(([en,de,ci,def,clue,sen])=>({en,de,ci,def,clue,sen,s:id}))}).catch(e=>{delete jobs[id];throw e});
const ownWords=()=>{const s=new Set();return store.own.split('\n').map(l=>l.split('=').map(x=>x.trim())).filter(p=>p[0]&&p[1]&&!s.has(p[0])&&s.add(p[0])).map(p=>({en:p[0].slice(0,60),de:p[1].slice(0,60),ci:0,def:'',clue:'',sen:'',s:'own'}))};
async function wordSet(){
  if(store.set==='own'){const w=ownWords();if(w.length<8)throw Error('own');return{w,all:w,n:'Eigene Wörter'}}
  if(store.set==='all'){await Promise.all(BANK.map(b=>load(b.id)));const w=BANK.flatMap(b=>LF[b.id]);return{w,all:w,n:'Alle Lernfelder gemischt'}}
  await load(store.set);const b=BANK.find(b=>b.id===store.set),all=LF[store.set],c=b.cats[+store.cat],w=store.cat!=='all'&&c?all.filter(x=>x.ci===+store.cat):all,short=w.length<8;
  return{w:short?all:w,all,n:lfN(b)+(c&&store.cat!=='all'?' · '+c[0]:'')}}
const lfN=b=>b.id==='BM'||b.id==='ZQ'?b.name:b.id+': '+b.name;
/* ---------- sound ---------- */
let ac;const tone=(f,t=0,d=.12,v=.06,y='triangle')=>{if(!store.snd)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=y;o.frequency.value=f;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}catch(e){}};
const SFX={turn(){tone(660);tone(880,.1)},play(){tone(240,0,.07,.09,'square')},good(){tone(784);tone(1047,.09)},bad(){tone(196,0,.25,.07,'sawtooth')},last(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.07))},win(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.12,.25))}};
const say=t=>{if(!store.say||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.92;speechSynthesis.speak(u)};
/* ---------- cards ---------- */
const SH=['<circle cx="12" cy="12" r="9"/>','<path d="M12 2.5 22 20.5H2z"/>','<path d="M3 3h18v18H3z"/>','<path d="M12 1l10 11-10 11L2 12z"/>'];
const shape=c=>`<svg class="sh" viewBox="0 0 24 24" aria-hidden="true">${SH[c]||''}</svg>`;
const CN=['Türkis','Gelb','Pink','Grün'],SHN=['Kreis','Dreieck','Quadrat','Raute'];
const IC={fw:'<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M5 9h38v30H5zM5 19h38M5 29h38M18 9v10M31 9v10M12 19v10M25 19v10M37 19v10M18 29v10M31 29v10"/></svg>',rb:'<svg class="ic" viewBox="0 0 48 48" aria-hidden="true"><path d="M9 21a16 16 0 0 1 29-6M39 27a16 16 0 0 1-29 6M39 6v10H29M9 42V32h10"/></svg>'};
const NM={fw:'Firewall',rb:'Reboot',dl:'Download',wc:'Wildcard',dd:'DDoS'},BIG={dl:'+2',wc:'*',dd:'+4'};
const label=k=>/^\d$/.test(k)?k:k?NM[k]+(k==='dl'?' +2':k==='dd'?' +4':''):'';
const fs=t=>{const w=Math.max(...t.split(/[\s-]+/).map(x=>x.length)),a=t.length>34?8.2:t.length>22?9.4:11;return Math.max(7.4,Math.min(a,86/(w*.57))).toFixed(1)};
const term=(x,l)=>`<span class="lb" lang="${l}" style="--f:${fs(x)}cqw">${esc(x)}</span>`;
const face=(c,l)=>{const g=c.k?(IC[c.k]||`<b>${BIG[c.k]||c.k}</b>`):shape(c.c),co=c.k?(IC[c.k]||`<b>${BIG[c.k]||c.k}</b>`)+(c.c<4?shape(c.c):''):shape(c.c);
  return `<span class="fc s${c.c}"><span class="cn">${co}</span>${term(c.x,l)}<span class="art">${g}</span>${NM[c.k]?`<span class="nm" lang="en">${NM[c.k]}</span>`:''}</span>`};
const BACK='<span class="fc bk"><i></i><em>IT<br>ENGLISH</em></span>';
const aria=(c,l)=>`${c.x}${c.k?', '+label(c.k):''}${c.c<4&&c.k?', '+CN[c.c]:''}`;

/* ---------- state ---------- */
let role=null,V=null,host=null,net=null,code='',token='',online=false,dl=0,sel=null,hidden=false,peek=false,wild=null,sent=0,lastTurn=null,logN=0,lastN=0,msg='';
const isHost=()=>role==='h',pl=id=>V.players.find(p=>p.id===id),nm=id=>{const p=pl(id);return p?p.nick:'Jemand'};
const show=s=>{const ch=$(s).hidden;['home','lobby','table'].forEach(i=>$(i).hidden=i!==s);$('game').classList.toggle('idle',s==='home');$('game').classList.toggle('run',s==='table');$('bX').hidden=s==='home';$('aX').hidden=s!=='home';if(ch)$('game').scrollIntoView({block:s==='table'?'start':'nearest'})};
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(()=>e.hidden=true,4200)}
/* ---------- the computer that opens the table ---------- */
async function applyWords(){const T=host.T;try{const w=await wordSet();T.topic=w.n;T.setWords(w.w,w.all);return true}catch(e){toast(e.message==='own'?'Eigene Wörter: Mindestens acht Zeilen sind nötig.':'Die Wörter konnten nicht geladen werden.');return false}}
async function openTable(old){
  role='h';code=old?old.code:newCode();const T=new Table();host={T,tok:old?old.tok:{},me:null};
  T.opts={...T.opts,...store.opts};
  if(old){T.players=old.players.map(p=>({...p,on:!!(p.bot||p.id===old.me),offAt:Date.now()}));host.me=old.me}
  else if(store.play)host.me=T.join(store.nick||'Trainer',{host:true}).id;
  T.onchange=()=>{if(host.q)return;host.q=1;queueMicrotask(()=>{if(!host)return;host.q=0;cast()})};
  net=host.net=new Host(code,{state:u=>{online=u;draw()},msg:fromGuest});host.stop=ticker(hostTick);
  cast();await applyWords();if(old)toast('Der Tisch ist wieder offen. Die Runde muss neu gegeben werden.')}
function viewFor(id){const v=host.T.view(id);v.code=code;v.lead=host.me===null;return v}
function cast(){for(const s of host.net.ses.values())if(s.pid)host.net.send(s,{t:'v',v:viewFor(s.pid)});keep();got(viewFor(host.me))}
function keep(){put(sessionStorage,'ttcT',{r:'h',code,tok:host.tok,me:host.me,players:host.T.players.filter(p=>!p.left).map(({id,nick,bot,pts,wins,host})=>({id,nick,bot,pts,wins,host}))})}
function fromGuest(s,m){const T=host.T,n=host.net;
  if(m.t==='join'){let p=T.P(host.tok[m.tok]);if(p&&p.left)p=null;if(p){T.online(p.id,true)}else{p=T.join(m.nick);if(!p)return n.send(s,{t:'no',why:'full'});host.tok[m.tok]=p.id}
    for(const o of n.ses.values())if(o!==s&&o.pid===p.id)n.drop(o);s.pid=p.id;s.hid=false;T.online(p.id,true);n.send(s,{t:'v',v:viewFor(p.id)});return}
  if(!s.pid)return;if(!T.P(s.pid)){n.send(s,{t:'no',why:'out'});s.pid=null;return}
  if(m.t==='ping'){s.hid=!!m.hid;T.online(s.pid,true);n.send(s,m.rev===T.rev?{t:'k'}:{t:'v',v:viewFor(s.pid)})}
  else if(m.t==='act'){T.online(s.pid,true);if(!T.act(s.pid,m.m))n.send(s,{t:'v',v:viewFor(s.pid)})}
  else if(m.t==='bye'){T.leave(s.pid);n.drop(s)}}
function hostTick(){if(!host)return;const T=host.T,t=Date.now();host.net.tick();const live=new Map();for(const s of host.net.ses.values())if(s.pid)live.set(s.pid,Math.max(live.get(s.pid)||0,(s.seen||0)+(s.hid?25000:14000)));
  T.players.forEach(p=>{if(!p.bot&&p.id!==host.me&&p.on&&!(live.get(p.id)>t))T.online(p.id,false)});T.tick();clock()}
/* ---------- a player who joins ---------- */
function joinTable(c,old){role='g';code=c;token=old||rid(12);V=null;put(sessionStorage,'ttcT',{r:'g',code,token});
  net=new Guest(code,{open:()=>net.send({t:'join',nick:store.nick||'Gast',tok:token}),msg:m=>{
    if(m.t==='v'){if(!V||m.v.rev>=V.rev||m.v.rev<V.rev-50)got(m.v)}else if(m.t==='no'){leave(m.why==='full'?'Der Tisch ist voll (höchstens acht Personen).':'Du bist nicht mehr an diesem Tisch.')}else if(m.t==='end')leave('Der Tisch wurde geschlossen.')}});
  let lp=0;net.stop=ticker(()=>{if(!net||role!=='g')return;net.tick();const t=Date.now();if(net.key&&t-lp>4000){lp=t;V?net.send({t:'ping',rev:V.rev,hid:document.hidden}):net.send({t:'join',nick:store.nick||'Gast',tok:token})}if(online!==net.ok){online=net.ok;draw()}if(!V&&t-net.t0>14000&&!net.key)H($('lbWait'),'Noch keine Antwort. Stimmt der Code? Ist der Tisch schon offen? Die Suche läuft weiter.');clock()});draw()}
document.addEventListener('visibilitychange',()=>{if(role==='g'&&net&&net.key&&V)net.send({t:'ping',rev:V.rev,hid:document.hidden})});
function act(m){if(!V)return;if(isHost())host.T.act(host.me,m);else{if(Date.now()-sent<250)return;sent=Date.now();net.send({t:'act',m})}}
function leave(why){const g=role==='g',n=net;if(host){for(const s of host.net.ses.values())host.net.send(s,{t:'end'});host.stop();host.net.close();host=null}else if(n){if(!why)n.send({t:'bye'});n.stop&&n.stop();n.close()}
  IK.hide();mineP=false;words=[];$('bInfo').hidden=true;net=null;role=null;V=null;online=false;lastTurn=null;wild=sel=null;put(sessionStorage,'ttcT',null);document.title='IT-Karten';closeBox();show('home');if(document.fullscreenElement)document.exitFullscreen();if(why)toast(why)}
/* ---------- Pause + Info: Karte aus ../tech-arcade/infokarte.js. Sitzt nur eine Person am Tisch (gegen den Computer), hält das Spiel an; sonst läuft es für alle weiter. ---------- */
let words=[],mineP=false;
const alone=()=>isHost()&&V&&V.players.filter(p=>!p.bot).length<2;
function info(){if(IK.on())return infoOff();if(!V||!V.g||V.g.phase==='end')return;if(alone()&&!V.paused){mineP=true;host.T.pause(true)}
  IK.show({in:$('table'),last:words[0],old:words.slice(1),go:infoOff,note:alone()?'':'Das Spiel am Tisch läuft weiter.'});infoLab()}
function infoOff(){IK.hide();if(mineP&&host&&V&&V.paused)host.T.pause(false);mineP=false;infoLab()}
const infoLab=()=>{const b=$('bInfo'),on=!!(V&&V.g&&V.g.phase!=='end');b.hidden=!on;if(on)b.innerHTML=IK.on()?'Weiter':IK.label(false).replace('Pause + ',alone()?'Pause + ':'');else if(IK.on())infoOff()};
/* ---------- new view ---------- */
function got(v){const o=V,g=v.g;V=v;dl=g&&g.left!=null?Date.now()+g.left:0;
  if(!g||!o||!o.g||o.g.no!==g.no){sel=wild=null;logN=0;lastN=0;words=[];seen.clear();$('hand').innerHTML=''}
  if(g&&g.phase==='end'&&o&&o.g&&o.g.no===g.no&&o.g.phase!=='end'&&g.end&&window.GWRang)GWRang.game('ka',g.end.mine.filter(m=>m.ok).length*10+(g.end.win===v.me?30:0));
  if(g){const my=g.turn&&g.turn===v.me;
    if(my&&lastTurn!==g.no+g.turn+g.log.length&&(!o||!o.g||o.g.turn!==v.me))SFX.turn();
    if(!my||g.phase!=='turn')wild=null;
    const nw=g.log.filter(l=>l.n>logN);if(logN)nw.forEach(l=>{if(l.t==='play'||l.t==='pair')SFX.play();if(l.t==='last')SFX.last();if(l.t==='win')SFX.win()});if(g.log.length)logN=g.log[g.log.length-1].n;
    if(g.last&&g.last.n!==lastN){words=[g.last.w,...words.filter(w=>w.en!==g.last.w.en)].slice(0,6);if(lastN){if(g.last.p===v.me&&g.last.ok!==null)SFX[g.last.ok?'good':'bad']();say(g.last.w.en)}lastN=g.last.n}}
  document.title=(g&&g.turn&&g.turn===v.me?'● Du bist dran! ':'')+'IT-Karten';draw();infoLab()}
/* ---------- drawing ---------- */
const net1=()=>online?'<span class="on">verbunden</span>':isHost()?'<span class="off">Verbindung wird aufgebaut … Spiele gegen den Computer gehen schon.</span>':'<span class="off">Verbindung wird gesucht …</span>';
const link=()=>location.origin+location.pathname+'?tisch='+code;
function draw(){
  if(!role)return show('home');
  if(V&&V.g){show('table');return drawTable()}
  show('lobby');H($('lbCode'),esc(code));H($('lbNet'),net1());$('lbHost').hidden=!isHost();$('lbGuest').hidden=isHost();$('lbShare').hidden=!isHost();
  if(!V){H($('lbWait'),`Tisch ${esc(code)} wird gesucht …`);H($('lbPl'),'');return}
  if(!isHost())H($('lbWait'),`Du sitzt am Tisch. ${esc(gameN(V.opts.game))} startet gleich. Thema: <b lang="en">${esc(V.topic)}</b>`);
  H($('lbPl'),V.players.map(p=>`<li class="${p.on?'':'gone'}"><span class="av">${p.bot?'⌁':esc(p.nick.slice(0,2).toUpperCase())}</span><b>${esc(p.nick)}</b><small>${[p.id===V.me?'du':'',p.host?'Tisch':'',p.bot?'Computer':'',p.on?'':'nicht verbunden',p.wins?p.pts+' Punkte':''].filter(Boolean).join(', ')}</small>${isHost()&&p.id!==V.me?`<button data-kick="${p.id}" aria-label="${esc(p.nick)} entfernen">Entfernen</button>`:''}</li>`).join('')||'<li class="none">Noch niemand am Tisch.</li>');
  if(isHost()){$('bGo').disabled=V.players.length<2||!host.T.words.length;H($('lbHint'),V.players.length<2?'Es fehlen Mitspieler: Teile den Code oder setze einen Computer an den Tisch.':V.players.length+' Personen am Tisch. Höchstens acht.');H($('lbTop'),`${gameN(V.opts.game)} · <span lang="en">${esc(V.topic)||'…'}</span>`)}}
const gameN=g=>g==='mem'?'Memory Match':'Last Card';
const LOG={start:l=>`${nm(l.p)} beginnt.`,play:l=>`${nm(l.p)} legt ${label(l.k)} (${CN[l.c]}).`,skip:l=>`Die Firewall blockiert ${nm(l.p)}.`,pen:l=>`${nm(l.p)} zieht ${l.x} Karten und setzt aus.`,ask:l=>`${nm(l.p)} spielt eine Karte und löst die Aufgabe.`,miss:l=>`Falsch: ${nm(l.p)} behält die Karte${l.x?' und zieht eine dazu':''}.`,draw:l=>`${nm(l.p)} zieht eine Karte.`,last:l=>`${nm(l.p)}: “Last card!”`,catch:l=>`${nm(l.p)} hat ${nm(l.v)} erwischt: zwei Karten Strafe.`,pair:l=>`${nm(l.p)} findet das Paar zu Karte ${l.x}.`,nomatch:l=>`${nm(l.p)}: Karte ${l.x} passt nicht.`,none:l=>`${nm(l.p)} hat nichts zu Karte ${l.x}.`,time:l=>`Die Zeit von ${nm(l.p)} ist um.`,win:l=>`${nm(l.p)} gewinnt die Runde.`,set:()=>'Neues Thema: Die Karten haben neue Begriffe.'};
const TALK=[e=>`Explain “${e}” in one or two sentences.`,e=>`Make a sentence with “${e}”.`,e=>`Give an example with “${e}”.`];
const duck=t=>'https://duck.ai/?q='+encodeURIComponent(`Erkläre den IT-Fachbegriff "${t}" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Verwende einfache Sätze, bleibe fachlich korrekt und füge in jeder Sprache einen kurzen Beispielsatz hinzu.`);
const links=w=>`<a href="${esc(duck(w.en))}" target="_blank" rel="noopener">Mehr Infos (Duck.ai)</a><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(w.en+' explained IT')}" target="_blank" rel="noopener">YouTube</a>`;
const wbox=(w,h)=>`<p class="wt"><b lang="en">${esc(w.en)}</b> = ${esc(w.de)}</p>${h||''}${w.def?`<p lang="en">${esc(w.def)}</p>`:''}${w.sen?`<p class="ex" lang="en">${esc(w.sen.replace('{}',w.en))}</p>`:''}<p class="lk">${links(w)}</p>`;
function drawTable(){
  const g=V.g,me=V.me,mine=g.turn===me&&!V.paused,inG=g.order.includes(me),two=g.t==='last';
  $('table').className=g.t+(mine?' mine':'')+(g.hand.length?'':' nohand');
  /* seats: everybody else, starting with the next player */
  const i0=Math.max(0,g.order.indexOf(me)),ot=g.order.map((_,k)=>g.order[(i0+k)%g.order.length]).filter(i=>i!==me);
  H($('seats'),ot.map(id=>{const p=pl(id)||{nick:'?',n:0},n=p.n||0;return `<li class="${g.turn===id?'now':''}${p.on?'':' gone'}"><span class="mini" aria-hidden="true">${Array.from({length:Math.min(n,9)},(_,k)=>`<i style="--a:${(k-(Math.min(n,9)-1)/2)*7}deg"></i>`).join('')}</span><b>${esc(p.nick)}</b><small>${n} ${n===1?'Karte':'Karten'}${p.on||p.bot?'':' · spielt automatisch'}</small>${g.open===id&&inG?`<button class="catch" data-catch="${id}">Erwischt!</button>`:''}</li>`}).join(''));
  /* middle */
  $('mid').hidden=!two;$('grid').hidden=two;
  if(two){const can=mine&&g.phase==='turn'&&!g.drawn;
    if(H($('pile'),`<span class="stk">${BACK}</span><small>${g.pile} im Stapel</small>`));$('pile').disabled=!can;$('pile').classList.toggle('hot',can&&!g.hand.some(c=>c.ok));
    const tw=g.side==='en'?g.top.de:g.top.en;
    if($('disc')._id!==g.top.id+g.col){const nw=$('disc')._id;$('disc')._id=g.top.id+g.col;$('disc').innerHTML=`<span class="cd${nw?' drop':''}">${face(g.top,g.side)}</span>`;}
    H($('colr'),`<span class="c${g.col}">${shape(g.col)}</span><span>Farbe: <b>${CN[g.col]}</b><br><span class="tr"><b lang="en">${esc(g.top.en)}</b> = ${esc(g.top.de)}</span></span>`);
    H($('dir'),`Richtung ${g.dir>0?'→':'←'}`)}
  else{$('grid').style.setProperty('--n',g.cols);$('grid').style.setProperty('--rows',Math.ceil(g.tab.length/g.cols));const can=mine&&g.phase==='flip';
    H($('grid'),g.tab.map((c,i)=>c.by?`<div class="tc won"><small>${esc(nm(c.by))}</small><b lang="en">${esc(c.en)}</b><span>${esc(c.de)}</span></div>`:c.up?`<div class="tc up${i===g.shown?' cur':''}"><b lang="${g.side==='en'?'de':'en'}">${esc(c.x)}</b><i>${i+1}</i></div>`:`<button class="tc" data-flip="${i}" ${can?'':'disabled'} aria-label="Karte ${i+1} aufdecken"><b>${i+1}</b></button>`).join(''))}
  /* question / colour */
  const q=mine&&g.phase==='ask'?g.ask:null;let h='';
  if(V.paused)h=`<div class="pn"><h2>Pause</h2><p>${isHost()?'':'Der Tisch macht gleich weiter.'}</p>${isHost()?'<button class="go" data-do="pause">Weiter spielen</button>':''}</div>`;
  else if(q)h=`<div class="pn ask"><small>${q.k==='en'?'Was bedeutet der Begriff auf Deutsch?':q.k==='de'?'Wie heißt der Begriff auf Englisch?':'Welcher Begriff passt in die Lücke?'}</small><h2 lang="${q.k==='de'?'de':'en'}" class="${q.q.length>40?'long':''}">${esc(q.q)}</h2><ol>${q.o.map((o,i)=>`<li><button data-ans="${i}"><i>${'ABCD'[i]}</i><span lang="${q.k==='en'?'de':'en'}">${esc(o)}</span></button></li>`).join('')}</ol></div>`;
  else if(wild)h=`<div class="pn"><h2>Welche Farbe soll gelten?</h2><div class="cols">${CN.map((c,i)=>`<button class="c${i}" data-col="${i}">${shape(i)}${c}</button>`).join('')}</div><button data-do="nowild">Andere Karte wählen</button></div>`;
  else if(g.phase==='end')h=endBox(g);
  $('pop').hidden=!h;$('pop').classList.toggle('full',g.phase==='end');if(H($('pop'),h)&&q){const b=$('pop').querySelector('button');b&&document.activeElement===document.body&&b.focus({preventScroll:true})}
  /* line above the hand */
  let s='';const who=esc(nm(g.turn));
  if(g.phase==='end')s='';else if(!inG)s=`<b>${V.lead&&isHost()?'Du leitest den Tisch.':'Du schaust zu und spielst ab der nächsten Runde mit.'}</b> Jetzt: ${who}`;
  else if(!mine)s=`<b>${who}</b> ${g.phase==='ask'?'löst eine Aufgabe …':g.phase==='claim'?'überlegt, ob die Karte passt …':'ist dran …'}`;
  else if(two)s=q?'<b>Löse die Aufgabe,</b> dann liegt deine Karte.':g.drawn?'<b>Die gezogene Karte passt.</b> Lege sie oder behalte sie.':g.hand.some(c=>c.ok)?`<b>Du bist dran.</b> Lege ${CN[g.col]}${NM[g.top.k]?' oder '+NM[g.top.k]:' oder eine '+g.top.k}, oder zieh eine Karte.`:'<b>Du bist dran.</b> Keine Karte passt: Zieh eine vom Stapel.';
  else s=g.phase==='flip'?'<b>Du bist dran.</b> Decke eine Karte auf dem Tisch auf.':'<b>Hast du das passende Gegenstück?</b> Tippe es in deiner Hand an.';
  H($('line'),s);
  H($('acts'),inG&&g.phase!=='end'?`${mine&&g.drawn&&g.phase==='turn'?'<button data-do="pass">Karte behalten</button>':''}${mine&&g.phase==='claim'?'<button data-do="none">Ich habe keine passende</button>':''}${two&&g.mayLast?'<button class="shout" data-do="last" lang="en">Last card!</button>':''}${g.said&&two?'<span class="said" lang="en">Last card!</span>':''}<button data-do="hide" aria-pressed="${hidden}" title="Praktisch, wenn du deinen Bildschirm teilst">${hidden?'Karten zeigen':'Karten verdecken'}</button>${hidden?'<button data-peek>Kurz ansehen (halten)</button>':''}`:'');
  drawHand(g,mine);
  /* side */
  const nt=g.note,lw=g.last;
  H($('word'),(g.talk?`<div class="talk"><small>Speaking: ${esc(nm(g.talk.p))}</small><p lang="en">${esc(TALK[g.talk.i](g.talk.en))}</p></div>`:'')+(nt&&(!lw||nt.n>lw.n)?`<h3>${nt.had?'Du hattest das Gegenstück':'Das passte nicht'}</h3>${wbox(nt.w,nt.had?'':'<p>Das ist die Lösung zu der Karte, die du gewählt hast.</p>')}`:lw?`<h3>${lw.ok===false?`<span class="no">Leider falsch</span> (${esc(nm(lw.p))})`:lw.ok?`<span class="ok">Richtig</span> (${esc(nm(lw.p))})`:'Letzter Begriff'}</h3>${wbox(lw.w)}`:'<h3>Begriffe</h3><p>Hier steht nach jeder Karte der Begriff mit Übersetzung, Erklärung und Beispiel.</p>'));
  H($('log'),g.log.slice(-7).reverse().map(l=>`<li>${esc(LOG[l.t](l))}</li>`).join(''));
  $('hostbar').hidden=!isHost();H($('hbCode'),`Tisch <b>${esc(code)}</b> ${online?'':'· <span class="off">offline</span>'}`);$('tbNet').hidden=online||isHost();clock()}
const seen=new Set();
function drawHand(g,mine){
  const box=$('hand'),n=g.hand.length,cover=hidden&&!peek;$('table').classList.toggle('nohand',!n);const W=box.clientWidth||900,cw=box.clientHeight/.95*.685||150;
  const sp=n>1?Math.min(cw*.84,(W-cw*(1.5))/(n-1)):0,ang=n>1?Math.min(5,34/n):0,ids=new Set(g.hand.map(c=>c.id));
  [...box.children].forEach(e=>{if(!ids.has(e.dataset.id)){e.remove()}});
  g.hand.forEach((c,i)=>{let e=box.querySelector(`[data-id="${c.id}"]`);
    if(!e){e=document.createElement('button');e.className='cd new';e.dataset.id=c.id;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.remove('new')))}
    if(box.children[i]!==e)box.insertBefore(e,box.children[i]||null);
    const d=i-(n-1)/2,can=c.ok&&!V.paused;e.style.cssText=`--x:${(d*sp).toFixed(1)}px;--y:${(d*d*Math.min(5,60/(n*n)*4)).toFixed(1)}px;--r:${(d*ang).toFixed(2)}deg;z-index:${i+1}`;
    H(e,cover?BACK:face(c,g.side));e.classList.toggle('can',can&&!cover);e.classList.toggle('dim',mine&&!c.ok&&!cover&&g.phase==='turn');e.classList.toggle('sel',sel===c.id);e.classList.toggle('drawn',g.drawn===c.id);
    e.setAttribute('aria-label',cover?'Verdeckte Karte':aria(c,g.side)+(can?', spielbar':''));e.setAttribute('aria-disabled',cover||!can)});
  $('glove').style.opacity=n?1:0}
function endBox(g){const e=g.end,l=V.players.slice().sort((a,b)=>b.pts-a.pts),me=e.mine,bad=me.filter(m=>!m.ok),good=me.length-bad.length,li=a=>`<ul class="rec">${a.map(w=>`<li><b lang="en">${esc(w.en)}</b> = ${esc(w.de)}</li>`).join('')}</ul>`;
  const uniq=a=>a.filter((w,i)=>a.findIndex(x=>x.en===w.en)===i);
  return `<div class="pn end"><h2>${e.win===V.me?'Du gewinnst die Runde!':esc(nm(e.win))+' gewinnt die Runde!'}</h2><p>${e.gain} Punkte für die Karten, die die anderen noch hatten.</p>
  <table><thead><tr><th>Name</th><th>Runden</th><th>Punkte</th></tr></thead><tbody>${l.map(p=>`<tr class="${p.id===V.me?'me':''}"><td>${esc(p.nick)}</td><td>${p.wins}</td><td>${p.pts}</td></tr>`).join('')}</tbody></table>
  <div class="row">${isHost()?'<button class="go" data-do="again">Nächste Runde</button><button data-do="lobby">Zurück zum Tisch</button>':'<p>Die nächste Runde startet, sobald der Tisch bereit ist.</p>'}</div>
  ${me.length?`<h3>Deine Aufgaben: ${good} von ${me.length} richtig</h3>${bad.length?'<p>Diese Begriffe noch einmal ansehen:</p>'+li(uniq(bad)):''}`:''}
  ${e.seen.length?`<details ${me.length?'':'open'}><summary>Alle Begriffe dieser Runde (${e.seen.length})</summary>${li(e.seen)}</details>`:''}</div>`}
function clock(){if(!V||!V.g)return;const b=$('bar'),o=V.opts.time*1000,on=dl&&o&&!V.paused&&V.g.phase!=='end';b.hidden=!on;if(on){const l=Math.max(0,dl-Date.now());b.firstElementChild.style.width=(l/o*100)+'%';b.classList.toggle('hurry',l<10000);b.dataset.s=Math.ceil(l/1000)}}
/* ---------- playing ---------- */
function playCard(id){const g=V.g,c=g.hand.find(c=>c.id===id);if(!c||V.paused)return;
  if(!c.ok){if(g.turn===V.me&&g.phase==='turn')toast('Diese Karte passt nicht: gleiche Farbe, gleiche Zahl, gleiches Symbol oder eine schwarze Karte.');return}
  sel=null;if(g.t==='mem')return act({a:'claim',c:id});if(c.c===4){wild=id;return drawTable()}act({a:'play',c:id})}
let ptr='mouse';addEventListener('pointerdown',e=>{ptr=e.pointerType},true);
$('hand').addEventListener('click',e=>{const b=e.target.closest('.cd');if(!b||!V||!V.g)return;const id=b.dataset.id;if(hidden&&!peek){toast('Deine Karten sind verdeckt. Tippe auf „Karten zeigen“.');return}
  /* touch: first tap lifts the card, second tap plays it */
  if(ptr!=='mouse'&&sel!==id&&e.detail){sel=id;drawHand(V.g,V.g.turn===V.me);return}playCard(id)});
$('pile').onclick=()=>act({a:'draw'});
const DO={pass:()=>act({a:'pass'}),none:()=>act({a:'claim',c:null}),last:()=>act({a:'last'}),nowild(){wild=null;drawTable()},hide(){hidden=!hidden;peek=false;drawTable()},
  pause(){host.T.pause(!host.T.paused)},again:()=>startRound(),lobby(){host.T.stop()},settings:()=>box('set'),x:()=>closeBox(),
  end(){box(`<h2>Runde abbrechen?</h2><p>Alle kommen zurück zum Tisch. Diese Runde zählt nicht.</p><div class="row"><button class="go" data-do="lobby2">Runde abbrechen</button><button data-do="x">Weiter spielen</button></div>`)},lobby2(){closeBox();host.T.stop()},
  quit(){closeBox();leave()}};
$('game').addEventListener('click',e=>{const t=e.target.closest('[data-do],[data-ans],[data-col],[data-flip],[data-catch],[data-kick]');if(!t)return;const d=t.dataset;
  if(d.do)DO[d.do]();else if(d.ans)act({a:'ans',i:+d.ans});else if(d.col){const c=wild;wild=null;act({a:'play',c,col:+d.col});drawTable()}else if(d.flip)act({a:'flip',i:+d.flip});else if(d.catch)act({a:'catch',p:d.catch});
  else if(d.kick){for(const s of host.net.ses.values())if(s.pid===d.kick){host.net.send(s,{t:'no',why:'out'});s.pid=null}for(const k in host.tok)if(host.tok[k]===d.kick)delete host.tok[k];host.T.leave(d.kick)}});
const pk=on=>{if(peek!==on){peek=on;if(V&&V.g)drawHand(V.g,V.g.turn===V.me)}};
$('acts').addEventListener('pointerdown',e=>{if(e.target.closest('[data-peek]')){e.preventDefault();pk(true)}});['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,()=>{if(hidden)pk(false)}));
addEventListener('keydown',e=>{if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='escape'&&!$('dlg').hidden)return closeBox();if(!V||!V.g)return;const g=V.g,mine=g.turn===V.me;
  if(mine&&g.phase==='ask'){const i='abcd'.indexOf(k)>=0?'abcd'.indexOf(k):'1234'.indexOf(k);if(i>=0&&k){e.preventDefault();act({a:'ans',i})}return}
  if((e.target.closest&&e.target.closest('button,a,summary'))&&/^(enter| )$/.test(k))return;
  if(k==='z'&&mine&&g.phase==='turn')act({a:'draw'});else if(k==='l')act({a:'last'});else if(k==='v')DO.hide();
  else if((k==='arrowleft'||k==='arrowright')&&g.hand.length){e.preventDefault();const l=[...$('hand').children],i=l.indexOf(document.activeElement);l[i<0?0:(i+(k==='arrowright'?1:-1)+l.length)%l.length].focus()}});
$('bInfo').onclick=()=>{info();if(!IK.on())$('bInfo').blur()};IK.space(()=>!!(V&&V.g&&V.g.phase!=='end')&&$('dlg').hidden,info,()=>$('table'));
/* ---------- host: settings and start ---------- */
async function startRound(){const T=host.T;if(!T.words.length&&!await applyWords())return;if(!T.start())toast('Es fehlen Mitspieler oder das Thema hat zu wenige Begriffe.')}
$('bGo').onclick=startRound;$('bBot').onclick=()=>{if(!host.T.addBot())toast('Der Tisch ist voll.')};
function box(h){const d=$('dlg'),s=h==='set';$('dlgSet').hidden=!s;$('dlgTxt').hidden=s;if(!s)$('dlgTxt').innerHTML=h;d.hidden=false;if(s)$('dlgSet').querySelector('.slot').append($('opt'));const b=d.querySelector('button:not([hidden])');b&&b.focus()}
function closeBox(){$('dlg').hidden=true;$('optHome').append($('opt'))}
$('bLbSet').onclick=()=>box('set');
$('bX').onclick=()=>{if(isHost()&&V&&V.players.some(p=>!p.bot&&p.id!==V.me))box(`<h2>Tisch für alle schließen?</h2><p>Du hast diesen Tisch geöffnet. Wenn du gehst, endet das Spiel für alle.</p><div class="row"><button class="go" data-do="quit">Tisch schließen</button><button data-do="x">Bleiben</button></div>`);else leave()};
function catList(){const b=BANK.find(b=>b.id===store.set);$('lCat').hidden=!b;$('lOwn').hidden=store.set!=='own';if(b)$('sCat').innerHTML='<option value="all">Alle Themen</option>'+b.cats.map(([n,k],i)=>k?`<option value="${i}">${esc(n)} (${k})</option>`:'').join('');$('sCat').value=store.cat;if(!$('sCat').value){store.cat='all';$('sCat').value='all'}}
const F={sGame:['game'],sMode:['mode'],sQ:['q'],sTime:['time',1],sHand:['hand',1]};
function opts(){for(const i in F)$(i).value=store.opts[F[i][0]];$('cTalk').checked=store.opts.talk;$('lQ').hidden=$('lHand').hidden=store.opts.game==='mem'}
async function changed(w){save();if(!host)return;const T=host.T;Object.assign(T.opts,store.opts);if(w)await applyWords();else T.bump();
  if(T.G&&T.G.phase!=='end')toast(w&&T.G.t==='last'?'Alle Karten haben jetzt neue Begriffe.':'Gilt ab der nächsten Aufgabe oder Runde.')}
for(const i in F)$(i).onchange=()=>{const[k,n]=F[i];store.opts[k]=n?+$(i).value:$(i).value;opts();changed()};
$('cTalk').onchange=()=>{store.opts.talk=$('cTalk').checked;changed()};
$('sSet').onchange=()=>{store.set=$('sSet').value;store.cat='all';catList();if(store.set!=='own'||ownWords().length>=8)changed(1);else save()};$('sCat').onchange=()=>{store.cat=$('sCat').value;changed(1)};
$('own').value=store.own;const ownN=()=>{const n=ownWords().length;$('ownMsg').textContent=n+(n===1?' Wort':' Wörter')+' erkannt'+(n<8?', mindestens acht sind nötig.':'.')};$('own').oninput=()=>{store.own=$('own').value;save();ownN()};$('own').onchange=()=>{if(ownWords().length>=8)changed(1)};ownN();
/* ---------- start page ---------- */
const nick=()=>{store.nick=($('nA').value||'').trim().slice(0,14);save()};
['nA','nB'].forEach(i=>{$(i).value=store.nick;$(i).oninput=()=>{const o=i==='nA'?'nB':'nA';$(o).value=$(i).value;nick()}});
$('rPlay').checked=store.play;$('rLead').checked=!store.play;[$('rPlay'),$('rLead')].forEach(r=>r.onchange=()=>{store.play=$('rPlay').checked;save()});
$('fOpen').onsubmit=e=>{e.preventDefault();nick();openTable()};
$('fJoin').onsubmit=e=>{e.preventDefault();nick();const c=$('cIn').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==5)return toast('Der Code hat fünf Zeichen.');joinTable(c)};
$('bCopy').onclick=async()=>{const b=$('bCopy');try{await navigator.clipboard.writeText(link());b.textContent='Link kopiert ✓'}catch(e){prompt('Link zum Tisch:',link())}setTimeout(()=>b.textContent='Link kopieren',2500)};
const tog=(b,k)=>{const f=()=>$(b).setAttribute('aria-pressed',!!store[k]);f();$(b).onclick=()=>{store[k]=!store[k];save();f();if(k==='snd')SFX.good();$(b).blur()}};tog('bSnd','snd');tog('bSay','say');$('bSay').hidden=!window.speechSynthesis;
$('bFull').hidden=!document.fullscreenEnabled;$('bFull').onclick=()=>{$('bFull').blur();document.fullscreenElement?document.exitFullscreen():$('game').requestFullscreen().catch(()=>{})};document.addEventListener('fullscreenchange',()=>{$('bFull').textContent=document.fullscreenElement?'Vollbild beenden':'Vollbild'});
document.querySelector('#game h1').onclick=()=>{if(!role)location.reload()};
addEventListener('beforeunload',e=>{if(host&&host.T.G&&host.T.G.phase!=='end'&&host.T.players.some(p=>!p.bot&&p.id!==host.me))e.preventDefault()});
new ResizeObserver(()=>{if(V&&V.g)drawHand(V.g,V.g.turn===V.me)}).observe($('hand'));
$('demo').innerHTML=[{c:0,k:'7',x:'patch cable'},{c:1,k:'fw',x:'data backup'},{c:4,k:'wc',x:'user account'},{c:2,k:'dl',x:'access point'},{c:3,k:'3',x:'source code'}].map((c,i)=>`<span class="cd" style="--x:${(i-2)*92}px;--y:${(i-2)**2*7}px;--r:${(i-2)*7}deg">${face(c,'en')}</span>`).join('');
(async()=>{show('home');opts();
  try{BANK=await getJ('../tech-arcade/w/index.json')}catch(e){toast('Die Wörter konnten nicht geladen werden. Bitte lade die Seite neu.');return}
  $('sSet').innerHTML=BANK.map(b=>`<option value="${b.id}">${esc(lfN(b))}</option>`).join('')+'<option value="all">Alle Lernfelder gemischt</option><option value="own">Eigene Wörter</option>';if(![...$('sSet').options].some(o=>o.value===store.set))store.set='LF1';$('sSet').value=store.set;catList();
  const q=(new URLSearchParams(location.search).get('tisch')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),o=get(sessionStorage,'ttcT');
  if(o&&(!q||q===o.code)){o.r==='h'?openTable(o):joinTable(o.code,o.token)}
  else if(q){$('cIn').value=q;$('home').classList.add('inv');$('nB').focus({preventScroll:true})}
  $('home').classList.remove('wait')})();
})();
