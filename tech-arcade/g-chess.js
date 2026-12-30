/* Schach dem Virus: real chess, and every move needs an IT answer first.
   Right answer = any piece may move. Wrong answer = "Notbetrieb", only pawns and king may move (any piece if they cannot).
   Rules and computer opponent: chess-core.js. Quiz questions: the Gateway's Lernfeld questions (../gateway/q-*.json). */
{
const X=ChessCore,LV=[{d:1,noise:90,blind:.35,ms:300},{d:2,noise:30,blind:0,ms:700},{d:7,ms:900}];
const PN=[,['pawn','Bauer','moves one square forward'],['knight','Springer','jumps in an L-shape'],['bishop','Läufer','moves diagonally'],['rook','Turm','moves in straight lines'],['queen','Dame','moves in all directions'],['king','König','moves one square at a time']];
const WORTH=[0,1,3,3,5,9,0],COST={hint:1,undo:3,back:6},EMAX=8,LIM=[15,30,0];
const cfg=()=>store.chess=Object.assign({lv:0,len:1,q:'quiz',t:''},store.chess);
const pts=v=>Math.abs(v)+(Math.abs(v)===1?' Figurenpunkt':' Figurenpunkte');
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>4));

/* ---------- pieces: drawn once on a 100 x 100 grid ---------- */
const SH=[,'M50 19a14 14 0 0 1 9 24.5h7v7h-8c1 13 7 19 13 25H29c6-6 12-12 13-25h-8v-7h7A14 14 0 0 1 50 19z',
 'M29 75.5c0-15 15-20 18-33-6 4-10 9-17 10-6 1-11-5-9-11 4-8 11-12 15-19l1-12 10 8c19-1 31 14 31 37 0 9-3 13-2 20z',
 'M50 9a5.5 5.5 0 0 1 4 9.5c9 7 15 15 15 24 0 6-4 10-8 12h5v7h-8c1 6 5 10 11 14H31c6-4 10-8 11-14h-8v-7h5c-4-2-8-6-8-12 0-9 6-17 15-24A5.5 5.5 0 0 1 50 9z',
 'M26 17h12v8h7v-8h10v8h7v-8h12v19l-8 7 3 26 5 6.5H26l5-6.5 3-26-8-7z',
 'M31 75.5c4-5 6-9 6-14L20 30l17 13 3-25 10 21 10-21 3 25 17-13-17 31.5c0 5 2 9 6 14z',
 'M46.5 6h7v6.5H60v7h-6.5V27C68 22 81 28 81 41c0 9-8 14-13 20 0 6 2 10 5 14.5H27c3-4.5 5-8.5 5-14.5-5-6-13-11-13-20 0-13 13-19 27.5-14v-7.5H40v-7h6.5z'];
const PIC={};
function pic(p){if(PIC[p])return PIC[p];const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),z=p&7,w=!(p&8);x.scale(2,2);
  const body=new Path2D(SH[z]);body.roundRect(23,76,54,7,3);body.roundRect(18,83,64,10,4);const l=x.createLinearGradient(25,0,78,0);(w?[[0,'#ffffff'],[.55,'#f4efe2'],[1,'#bfb39a']]:[[0,'#8c2f49'],[.5,'#5a1a30'],[1,'#2c0a17']]).forEach(q=>l.addColorStop(...q));
  x.lineJoin='round';x.strokeStyle=w?'#1b2229':'#ffb3c1';x.lineWidth=w?5:4.5;x.stroke(body);x.fillStyle=l;x.fill(body);x.strokeStyle=w?'#3a3f44':'#ffb3c1';x.lineWidth=2;x.lineCap='round';
  const s=d=>x.stroke(new Path2D(d)),dot=(a,b,r)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=l;x.fill();x.stroke()};
  s('M24 83h52');if(z===1||z===3)s(z===1?'M36 50h28':'M35 61h30');if(z===2){x.beginPath();x.arc(43,31,3,0,TAU);x.fillStyle=w?'#1b2229':'#ffd9df';x.fill();s('M55 24c10 7 14 18 13 32')}if(z===3)s('M50 28v14M43 35h14');if(z===4)s('M34 43h32M31 69h38');if(z===5){dot(20,28,5);dot(40,16,5);dot(60,16,5);dot(80,28,5);s('M37 62h26')}if(z===6)s('M32 62h36M50 30v30');
  return PIC[p]=c}
const put=(p,x,y,z)=>C.drawImage(pic(p),x-z/2,y-z/2,z,z);

/* ---------- the virus thinks in a worker; without one it thinks here ---------- */
let wk=null,wid=0;const wait={};
function think(s,o,f){const id=++wid;if(wk===null)try{wk=new Worker('chess-core.js');wk.onmessage=e=>{const h=wait[e.data.id];delete wait[e.data.id];h&&h.f(e.data.m)};wk.onerror=()=>{wk=false;for(const k in wait){const h=wait[k];delete wait[k];h.f(X.best(h.s,h.o))}}}catch(e){wk=false}
  if(!wk)return void setTimeout(()=>f(X.best(s,{...o,ms:Math.min(o.ms,400)})),30);wait[id]={f,s,o};wk.postMessage({id,s,o})}

/* ---------- quiz questions of the Gateway ---------- */
const QU='../gateway/',QF={},SEEN=new Set();let QI=null;
const loadQ=id=>QF[id]=QF[id]||getJ(QU+'q-'+id+'.json').then(d=>d.topics||[]).catch(e=>{delete QF[id];throw e});
const qi=()=>QI=QI||getJ(QU+'qindex.json').then(d=>d.lfs).catch(e=>{QI=null;throw e});
/* LF1 to LF12b have one file each; BM, ZQ and "all" stand for many files, so three random ones are taken per game */
const setsOf=(l,id)=>{const own=l.filter(x=>x.id===id);return own.length?own:l.filter(x=>id==='all'||x.id.startsWith(id))};
async function pool(){const l=setsOf(await qi(),store.set),one=l.length===1,c=cfg(),pick=one?l:shuf(l).slice(0,3);if(!l.length)throw 0;
  const T=await Promise.all(pick.map(x=>loadQ(x.id)));let ts=T.flat();const some=one&&c.t&&ts.filter(t=>t.s+'|'+t.n===c.t);if(some&&some.length)ts=some;
  return{l:ts.flatMap(t=>t.q.filter(q=>q&&q.q&&Array.isArray(q.o)&&q.o.length===4&&q.o[q.a]!=null&&new Set(q.o).size===4).map(q=>({q:q.q,o:q.o,a:q.a,e:q.e||'',t:t.t}))),topics:one?l[0].topics:null}}
const quizOn=()=>cfg().q==='quiz'&&store.set!=='own';
const duckQ=(q,a)=>'https://duck.ai/?q='+encodeURIComponent(`Quizfrage aus dem IT-Bereich: "${q}" Richtige Antwort: "${a}". Erkläre kurz und verständlich auf dem Sprachniveau A2–B1, warum diese Antwort richtig ist. Zuerst auf Englisch (English), danach auf Deutsch (Deutsch), jeweils mit einem kurzen Beispiel.`);
async function refill(g){const s=g.s,n=s.load=(s.load||0)+1;s.pool=null;if(quizOn())try{const p=await pool();if(n!==s.load||g.over)return false;if(p.l.length<4)throw 0;s.pool=p;s.bag=[]}catch(e){if(n!==s.load||g.over)return false;g.say('Quizfragen nicht erreichbar: Vokabeln','#ffd27a')}
  document.body.classList.toggle('chessQ',!!s.pool);topicList(g);return true}
function quizNext(g){const s=g.s;if(!s.bag.length){const f=s.pool.l.filter(q=>!SEEN.has(q.q));if(!f.length)s.pool.l.forEach(q=>SEEN.delete(q.q));s.bag=shuf(f.length?f:s.pool.l)}
  const q=s.bag.pop();SEEN.add(q.q);g.w={en:q.q,de:q.o[q.a],ci:0,def:'',clue:'',sen:'',s:'quiz',ex:q.e,top:q.t};
  const o=shuf(q.o.map((t,i)=>({en:t,de:t,r:i===q.a})));g.opts=o;g.ok=o.findIndex(x=>x.r);Object.assign(g,{res:null,lock:0,slip:false,read:0,then:null});
  showQ(g);$('qh').textContent=q.t;$('q').textContent=q.q;$('q').lang='en';$('q').className='long';$('ans').lang='en';g.def.ask(g)}
function told(g,good){const w=g.w;if(w.s!=='quiz')return;delete store.hit[keyOf(w)];save();
  $('last').innerHTML=`<p><b class="${good?'ok':'no'}">${good?'Richtig':'Merken'}</b> <strong lang="en">${esc(w.de)}</strong></p><p lang="en">${(window.GWCQ||String)(esc(w.en))}</p>${w.ex?`<p lang="en">${esc(w.ex)}</p>`:''}<p class="ln"><a href="${esc(duckQ(w.en,w.de))}" target="_blank" rel="noopener">Mehr Infos bei Duck.ai</a><a href="${esc(YT(w.top))}" target="_blank" rel="noopener">YouTube</a></p>`}

/* ---------- settings below the question ---------- */
const css=document.createElement('style');css.textContent=`#pick .chL{display:none}#pick:has(~ #play:not([hidden])[data-g=schach]) .chL{display:grid}#pick:has(~ #play:not([hidden])[data-g=schach]) label:has(#sDiff){display:none}
#pick:has(~ #play:not([hidden])[data-g=schach]){grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
body.chessQ #lCat,body.chessQ #pick label:has(#sMode){display:none!important}body:not(.chessQ) #pick #chT{display:none!important}
#chP{color:var(--soft);font-size:15px;line-height:1.45}#chP summary{cursor:pointer;font-weight:600;color:var(--ink);padding:6px 0}#chP ul{margin:0;padding-left:18px}#chP b{color:var(--ink)}
@media(max-width:700px){#pick:has(~ #play:not([hidden])[data-g=schach]){grid-template-columns:1fr 1fr}}@media(max-width:860px){#chP{order:6;margin:0 12px 8px}}`;document.head.appendChild(css);
const opt=(o,v)=>o.map(([a,b])=>`<option value="${esc(a)}"${String(v)===String(a)?' selected':''}>${esc(b)}</option>`).join('');
/* the choices sit in the bar above the game; CSS shows them only while this game is open */
function panel(g){if(!$('chP')){const p=document.createElement('div');p.id='chP';p.innerHTML=`<details><summary>Schachregeln in Kürze</summary><ul>${PN.slice(1).map((q,i)=>`<li><b><span lang="en">${q[0]}</span> = ${q[1]}:</b> ${['ein Feld vor, am Anfang auch zwei; schlägt schräg nach vorn','springt zwei Felder gerade und eins zur Seite','zieht schräg, so weit er will','zieht gerade, so weit er will','zieht gerade und schräg, so weit sie will','ein Feld in jede Richtung'][i]}</li>`).join('')}<li><b><span lang="en">check</span> = Schach:</b> Der König wird angegriffen und muss gerettet werden.</li><li><b><span lang="en">checkmate</span> = Schachmatt:</b> Der König ist nicht mehr zu retten. Das gewinnt die Partie.</li></ul></details>`;$('last').after(p);
  for(const[k,n,o]of[['t','Thema der Quizfragen',[['','Alle Themen']]],['q','Fragen',[['quiz','IT-Quizfragen'],['voc','Vokabeln']]],['lv','Gegner',[[0,'Virus: leicht'],[1,'Virus: mittel'],[2,'Virus: stark'],[3,'Zu zweit an einem Gerät']]],['len','Partie',[[0,'Kurz: 15 Züge'],[1,'Mittel: 30 Züge'],[2,'Ganz: bis zum Matt']]]]){const l=document.createElement('label');l.className='chL';if(k==='t')l.id='chT';l.innerHTML=`${n}<select>${opt(o,cfg()[k])}</select>`;$('pick').append(l);
   l.firstElementChild.onchange=e=>{const old=cfg().lv,g=ME.g;cfg()[k]=k==='lv'||k==='len'?+e.target.value:e.target.value;save();e.target.blur();if(!g||g.def!==D||g.over)return;if(k==='lv'&&(old===3)!==(cfg().lv===3))$('bRe').click();if(k==='q'||k==='t')D.swap(g)}}}
  $('chP').hidden=false}
function topicList(g){const t=g.s.pool&&g.s.pool.topics;if(t&&!t.some(x=>x.s+'|'+x.n===cfg().t))cfg().t='';$('chT').querySelector('select').innerHTML=opt([['','Alle Themen'],...(t||[]).map(x=>[x.s+'|'+x.n,x.t])],t?cfg().t:'')}
/* the rules belong to this game only */
const st1=stop;stop=function(){const p=$('chP');if(p)p.hidden=true;document.body.classList.remove('chessQ');st1()};

/* ---------- the game ---------- */
const legalNow=g=>{const s=g.s;let l=X.legal(s.st);s.esc=false;if(!s.full){const n=l.filter(m=>(m.p&7)===1||(m.p&7)===6);if(n.length)l=n;else s.esc=true}return l};
const two=g=>!g.demo&&g.s.two;
const me=g=>g.s.st.t?1:0;
const D={id:'schach',n:'Schach dem Virus',cat:'Brett & Duell',d:'Echtes Schach, aber jeder Zug braucht IT-Wissen.',h:'Vor jedem Zug kommt eine Frage. Richtig: Du darfst mit jeder Figur ziehen und bekommst Energie. Falsch: Nur Bauern und König dürfen ziehen. Mit Energie kaufst du einen Tipp, nimmst einen Zug zurück oder holst eine Figur aus dem Backup.',chips:true,hold:true,free:true,manual:true,clear:true,pre:20,
 init(g){const st=X.fen(g.demo?'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5':X.START);
  g.s={st,keys:[X.key(st)],ph:'load',full:true,sel:-1,cu:100,n:0,en:[0,0],lost:[[],[]],hist:[],lm:null,an:null,log:'',cap:0,two:cfg().lv===3,dt:.6,bt:[]};if(g.demo)return;
  panel(g);const gd=g.good,bd=g.bad,nx=g.next;g.good=(w,p)=>{const r=gd(w,p);told(g,true);return r};g.bad=w=>{bd(w);told(g,false)};
  g.next=()=>g.s.pool?g.over||quizNext(g):nx()},
 async begin(g){if(g.demo)return;g.quiet=true;tell(g,'','Fragen werden geladen …');if(await refill(g)&&!g.over)g.next()},
 async swap(g){const s=g.s;if(!await refill(g)||g.over)return;if((s.ph==='ask'||s.ph==='load')&&!g.res)g.next()},
 end(g){g.s.dead=true},
 ask(g){if(g.demo)return;g.quiet=false;g.s.ph='ask';g.s.hint=null;if(two(g))$('qh').textContent=(me(g)?'Rot':'Weiß')+' antwortet · '+$('qh').textContent},
 after(g,ok){const s=g.s;s.full=ok;if(ok)s.en[me(g)]=Math.min(EMAX,s.en[me(g)]+1);g.quiet=true;s.ph='move';s.l=legalNow(g);
  if(s.sel>=0&&!s.l.some(m=>m.f===s.sel))s.sel=-1;if(!ok)g.say(s.esc?'Notausgang: jede Figur':'Notbetrieb: Bauern und König','#ffd27a')},
 /* one move on the board, then nx() */
 play(g,m,nx){const s=g.s,b=s.st.b,t=s.st.t,xs=m.k===1?m.t+(t?-16:16):m.t;s.an={l:[{p:m.p,f:m.f,t:m.t}],x:m.x?{p:m.x,i:xs}:null,k:0,nx};if(m.k===2){const y=m.t&112,r=(m.t&7)===6;s.an.l.push({p:4+t,f:y+(r?7:0),t:y+(r?5:3)})}
  if(m.x)s.lost[m.x&8?1:0].push(m.x&7);X.make(s.st,m);s.keys.push(X.key(s.st));s.lm=[m.f,m.t];s.sel=-1;s.hint=null;s.ph='anim';
  const ch=X.check(s.st),who=two(g)?(t?'Red':'White'):t?'The virus':'You',nm=PN[m.p&7][0];
  s.log=m.k===2?`${who} castle${who==='You'?'':'s'}.`:m.x?`${who}: ${nm} takes ${PN[m.x&7][0]} on ${sqn(m.t)}.`:`${who}: ${nm} to ${sqn(m.t)}.`;if(m.q)s.log+=` It becomes a ${PN[m.q&7][0]}.`;s.ch=ch;
  if(m.x&&(!t||two(g))){const p=WORTH[m.x&7]*20;s.cap+=p;g.score+=p}if(!g.demo){beep(m.x?300:480,.08);hud(g)}},
 landed(g){const s=g.s,a=s.an;s.an=null;if(a.x)g.pop(...this.xy(g,a.x.i),a.x.p&8?'#ff8a9b':'#ffffff',16);a.nx()},
 over(g){const s=g.s,e=X.end(s.st,s.keys);if(e){const t=s.st.t;s.ph='end';if(e==='mate'){g.say('Schachmatt!',t||two(g)?'#7dffb0':'#ff8f8f');const w=two(g)?true:!!t;if(w)g.score+=1000+cfg().lv%3*500;hud(g);g.later(1.8,()=>this.fin(g,w,two(g)?(t?'Weiß':'Rot')+' gewinnt durch Schachmatt!':t?'Schachmatt! Du hast gewonnen!':'Schachmatt: Der Virus gewinnt'))}
   else g.later(1,()=>this.fin(g,true,{stale:'Unentschieden: Patt',few:'Unentschieden: zu wenig Figuren',fifty:'Unentschieden: 50 Züge ohne Schlagen',three:'Unentschieden: dreimal dieselbe Stellung'}[e]));return true}
  const L=LIM[cfg().len];if(L&&s.n>=L&&!s.st.t){const v=X.material(s.st);s.ph='end';if(v>0&&!two(g))g.score+=300+v*20;hud(g);g.later(1,()=>this.fin(g,v>=0||two(g),v===0?'Unentschieden: gleich starke Figuren':two(g)?`${v>0?'Weiß':'Rot'} gewinnt: ${pts(v)} mehr`:v>0?`Gewonnen: ${pts(v)} Vorsprung!`:`Der Virus hat ${pts(v)} mehr`));return true}
  if(s.ch)g.say('Schach!','#ffd27a');return false},
 /* two players on one device: no personal record */
 fin(g,won,text){const id=this.id,b=store.best[id],q=g.missed.filter(w=>w.s==='quiz').length;g.finish(won,text);if(two(g)){if(b===undefined)delete store.best[id];else store.best[id]=b;save();const p=$('over').querySelector('.pts');if(p){p.nextElementSibling.remove();p.textContent=g.right+' richtige Antworten zusammen'}}
  if(q){const u=$('over').querySelector('ul');if(u){u.previousElementSibling.textContent='Diese Fragen noch einmal ansehen';u.innerHTML=[...new Set(g.missed)].slice(-5).map(w=>`<li lang="en">${(window.GWCQ||String)(esc(w.en))}<br><b>${esc(w.de)}</b></li>`).join('');u.style.cssText='display:grid;gap:8px;text-align:left;font-size:15px'}}},
 mine(g,m){const s=g.s;if(!two(g)){s.hist.push({st:X.copy(s.st),keys:[...s.keys],n:s.n,lost:s.lost.map(l=>[...l]),cap:s.cap,lm:s.lm,log:s.log});if(s.hist.length>30)s.hist.shift()}
  const w=!s.st.t;if(w)s.n++;this.play(g,m,()=>this.turn(g))},
 turn(g){const s=g.s;if(this.over(g))return;if(two(g)||!s.st.t)return g.next();this.bot(g)},
 bot(g){const s=g.s;s.ph='bot';s.bt0=g.t;think(X.copy(s.st),{...LV[Math.min(2,cfg().lv)],keys:s.keys},m=>{if(!s.dead&&!g.over)s.bm=m})},
 use(g,k){const s=g.s,p=me(g);if(s.ph!=='move')return g.say(s.ph==='ask'?'Erst die Frage beantworten':'Bitte warten','#ffd27a');if(!this.can(g,k))return g.say(s.en[p]<COST[k]?'Zu wenig Energie':k==='undo'?'Kein Zug zum Zurücknehmen':X.check(s.st)?'Nicht im Schach möglich':'Keine Figur im Backup','#ffd27a');
  s.en[p]-=COST[k];sTick();
  if(k==='hint'){s.ph='hint';return think(X.copy(s.st),{d:4,ms:600,only:s.l.map(({f,t,q})=>({f,t,q})),keys:s.keys},m=>{if(s.ph!=='hint'||s.dead)return;s.ph='move';s.hint=m;s.sel=m.f})}
  if(k==='undo'){const h=s.hist.pop();g.score-=s.cap-h.cap;Object.assign(s,{st:h.st,keys:h.keys,n:h.n,lost:h.lost,cap:h.cap,lm:h.lm,log:'You took your move back.',sel:-1,hint:null,ch:X.check(h.st)});s.l=legalNow(g);hud(g);return}
  /* backup: the best lost piece returns to its home square or another free one; this is the move */
  const [z,i]=this.spare(g),t=s.st.t,l=s.lost[p];if(!two(g))s.hist.push({st:X.copy(s.st),keys:[...s.keys],n:s.n,lost:s.lost.map(l=>[...l]),cap:s.cap,lm:s.lm,log:s.log});
  l.splice(l.indexOf(z),1);s.st.b[i]=z+t;s.st.t^=8;s.st.e=-1;s.st.h=0;s.keys=[X.key(s.st)];s.lm=[i,i];s.sel=-1;s.hint=null;s.ch=X.check(s.st);s.log=`Backup restored: ${PN[z][0]} on ${sqn(i)}.`;if(!t)s.n++;s.ph='anim';g.pop(...this.xy(g,i),'#7dffb0',30);sGood();g.later(.8,()=>this.turn(g))},
 spare(g){const s=g.s,t=s.st.t,y=t?0:112,l=s.lost[t?1:0].filter(z=>z>1).sort((a,b)=>WORTH[b]-WORTH[a]);if(!l.length)return null;const z=l[0],h=[,,[1,6],[2,5],[0,7],[3]][z],i=[...h,3,2,5,1,6,0,7,4].map(x=>y+x).find(i=>!s.st.b[i]);return i===undefined?null:[z,i]},
 can(g,k){const s=g.s;return s.ph==='move'&&s.en[me(g)]>=COST[k]&&(k==='hint'||(k==='undo'?!two(g)&&s.hist.length>0:!X.check(s.st)&&!!this.spare(g)))},
 step(g,dt){const s=g.s;if(s.an){s.an.k+=dt/.32;if(s.an.k>=1)this.landed(g);return}
  if(g.demo){s.dt-=dt;if(s.dt<=0){s.dt=1.1;if(X.end(s.st,s.keys)||s.keys.length>70)this.init(g);const m=X.best(s.st,{d:1,noise:25,ms:60});m&&this.play(g,m,()=>{})}return}
  if(s.ph==='bot'&&s.bm&&g.t-s.bt0>.7){const m=s.bm;s.bm=null;this.play(g,m,()=>this.turn(g))}},
 /* ---------- geometry: board left with the panel beside it, or board on top with the panel below ---------- */
 geo(g){const side=g.W-g.H>=200;const z=side?Math.min((g.H-34)/8,(g.W-250)/8):Math.min((g.W-34)/8,(g.H-188)/8),x=side?26:(g.W-z*8)/2+8,y=side?(g.H-z*8)/2-6:10;return side?{side,z,x,y,px:x+z*8+20,py:y,pw:g.W-x-z*8-34,ph:z*8}:{side,z,x,y,px:14,py:y+z*8+38,pw:g.W-28,ph:g.H-y-z*8-46}},
 xy(g,i){const o=this.geo(g);return[o.x+((i&7)+.5)*o.z,o.y+((i>>4)+.5)*o.z]},
 at(g,x,y){const o=this.geo(g),i=Math.floor((x-o.x)/o.z),j=Math.floor((y-o.y)/o.z);return i<0||j<0||i>7||j>7?-1:j*16+i},
 pick(g,i){const s=g.s,b=s.st.b;if(s.pr)return;if(s.ph==='move'&&s.sel>=0){const l=s.l.filter(m=>m.f===s.sel&&m.t===i);if(l.length){if(l.length>1){s.pr={l,i:0};return}return this.mine(g,l[0])}}
  const p=b[i];if(p&&(p&8)===s.st.t){if(s.ph==='move'&&!s.full&&!s.esc&&(p&7)!==1&&(p&7)!==6)g.say('Notbetrieb: nur Bauern und König','#ffd27a');s.sel=i}else{if(s.sel>=0&&s.ph==='move'&&!p)beep(180,.06);s.sel=-1}s.look=p?p&7:0},
 tap(g,x,y){const s=g.s;if(s.pr){const k=this.prBox(g).findIndex(([a,b,z])=>x>a&&x<a+z&&y>b&&y<b+z),l=s.pr.l;s.pr=null;if(k>=0)this.mine(g,l[k]);return}
  for(const[k,a,b,w,h]of s.bt)if(x>a&&x<a+w&&y>b&&y<b+h)return this.use(g,k);if(!['ask','move','bot'].includes(s.ph))return;const i=this.at(g,x,y);if(i<0){s.sel=-1;return}s.cu=i;s.kb=false;const was=s.sel;this.pick(g,i);s.dg=s.sel===i&&s.ph==='move'?{i,was}:null;s.dx=[x,y]},
 up(g,x,y){const s=g.s,d=s.dg;s.dg=null;if(!d||s.ph!=='move'||s.pr)return;const i=this.at(g,x,y);if(i>=0&&i!==d.i&&s.sel===d.i&&s.l.some(m=>m.f===d.i&&m.t===i))this.pick(g,i);else if(i===d.i&&d.was===i)s.sel=-1},
 press(g,k){const s=g.s;if(s.pr){const n=s.pr.l.length;if(k==='left')s.pr.i=(s.pr.i+n-1)%n;if(k==='right')s.pr.i=(s.pr.i+1)%n;if(k==='fire'){const m=s.pr.l[s.pr.i];s.pr=null;this.mine(g,m)}return}
  s.kb=true;let x=s.cu&7,y=s.cu>>4;if(k==='fire'){if(['ask','move','bot'].includes(s.ph))this.pick(g,s.cu);return}x=clamp(x+(k==='right')-(k==='left'),0,7);y=clamp(y+(k==='down')-(k==='up'),0,7);s.cu=y*16+x},
 raw(g,k){const a={t:'hint',z:'undo',b:'back'}[k];if(!a||g.lock)return false;this.use(g,a);return true},
 prBox(g){const o=this.geo(g),z=o.z*1.45,n=4,x=o.x+(o.z*8-n*(z+8)+8)/2,y=o.y+o.z*3.3;return[0,1,2,3].map(i=>[x+i*(z+8),y,z])},
 draw(g){const s=g.s,o=this.geo(g),{z,x,y}=o,b=s.st.b,t=s.st.t;sky(g,'#1b1030','#0a1422');
  for(let i=0;i<9;i++)line(0,g.H*(.62+i*i*.006),g.W,g.H*(.62+i*i*.006),'#ff5fa21c',1.5);
  box(x-20,y-8,z*8+28,z*8+30,'#0a0f1a',12);frame(x-20,y-8,z*8+28,z*8+30,'#ff8c62',2.5,12);
  const open=s.ph==='move'||s.ph==='hint',ls=s.sel>=0&&!g.demo?(open?s.l:X.legal(s.st)).filter(m=>m.f===s.sel):[],kc=s.ch&&!s.an?X.king(s.st,t):-1;
  for(let i=0;i<120;i++){if(i&0x88)continue;const a=x+(i&7)*z,c=y+(i>>4)*z,l=((i>>4)+i)%2===0;box(a,c,z+.5,z+.5,l?'#a9bcc9':'#4a6b80');if(s.lm&&s.lm.includes(i))box(a,c,z,z,'#ffd65c66');if(i===kc)box(a,c,z,z,'#ff3b4fb0');if(i===s.sel)box(a,c,z,z,open?'#5df0a4a0':'#ffffff66');if(s.hint&&(i===s.hint.f||i===s.hint.t))frame(a+3,c+3,z-6,z-6,'#ffd65c',5,6);
   if((i&7)===0)txt(8-(i>>4),x-11,c+z/2,13,'#c2cee2');if(i>=112)txt('abcdefgh'[i&7],a+z/2,y+z*8+11,13,'#c2cee2')}
  const mv=s.an?s.an.l.map(q=>q.t):[],off=q=>open&&!s.full&&!s.esc&&q&&(q&8)===t&&(q&7)!==1&&(q&7)!==6;
  for(let i=0;i<120;i++){const p=(i&0x88)?0:b[i];if(!p||mv.includes(i))continue;if(s.dg&&s.dg.i===i&&g.ptr.down&&dist(g.ptr.x,g.ptr.y,...s.dx)>8)continue;if(off(p))C.globalAlpha=.38;put(p,x+((i&7)+.5)*z,y+((i>>4)+.5)*z,z*.98);C.globalAlpha=1}
  for(const m of ls){const a=x+((m.t&7)+.5)*z,c=y+((m.t>>4)+.5)*z;C.globalAlpha=open?1:.5;if(m.x)ring(a,c,z*.43,open?'#0d8a4c':'#ffffff',5);else{circ(a,c,z*.17,open?'#0d8a4c':'#ffffff');if(open)circ(a,c,z*.11,'#7dffb0')}C.globalAlpha=1}
  if(s.an){const e=clamp(s.an.k,0,1),q=e*e*(3-2*e);if(s.an.x){C.globalAlpha=1-q;const[a,c]=this.xy(g,s.an.x.i);put(s.an.x.p,a,c,z*.98);C.globalAlpha=1}for(const m of s.an.l){const[a,c]=this.xy(g,m.f),[d,f]=this.xy(g,m.t);put(m.p,a+(d-a)*q,c+(f-c)*q-Math.sin(q*Math.PI)*z*.18,z*1.04)}}
  if(s.kb&&!g.demo){const[a,c]=this.xy(g,s.cu);frame(a-z/2+2,c-z/2+2,z-4,z-4,'#ffffff',4,5)}
  if(s.dg&&g.ptr.down&&dist(g.ptr.x,g.ptr.y,...s.dx)>8)put(b[s.dg.i],g.ptr.x,g.ptr.y,z*1.25);
  this.info(g,o);
  if(s.pr){box(x,y,z*8,z*8,'#040c13b8');const l=this.prBox(g);txt('Dein Bauer wird zu:',x+z*4,l[0][1]-26,24);s.pr.l.forEach((m,i)=>{const[a,c,w]=l[i];box(a,c,w,w,'#a9bcc9',10);if(s.kb&&i===s.pr.i)frame(a,c,w,w,'#ffd65c',5,10);put(m.q,a+w/2,c+w/2,w*.9);txt(PN[m.q&7][0],a+w/2,c+w+16,17)})}},
 fitT(s,x,y,z,f,w,al='left'){C.font=`700 ${z}px Outfit,sans-serif`;const m=C.measureText(s).width;txt(s,x,y,m>w?z*w/m:z,f,al)},
 info(g,o){const s=g.s,{side,px,py,pw,ph}=o,p=me(g),t2=two(g),L=LIM[cfg().len],nm=t2?(p?'Rot':'Weiß')+': ':'';s.bt=[];
  const[h,f]=g.demo?['Schach dem Virus','#ffb79b']:s.ph==='bot'||(s.ph==='anim'&&s.st.t&&!t2)?['Der Virus denkt …','#ff9aa8']:s.ph==='ask'||s.ph==='load'?[nm+'Erst die Frage, dann der Zug','#ffd65c']:open1(s)?s.full?[nm+'Alle Figuren sind frei','#7dffb0']:s.esc?[nm+'Notausgang: jede Figur','#ffd27a']:[nm+'Nur Bauern und König','#ffd27a']:s.ph==='hint'?['Tipp wird berechnet …','#ffd65c']:['','#fff'];
  const taken=(l,x,y,w,c)=>{const q=[...l].sort((a,b)=>b-a),d=Math.min(20,w/Math.max(1,q.length));q.forEach((z,i)=>put(z+c,x+12+i*d,y,27))},v=X.material(s.st);
  const cells=(x,y,w,hh)=>{const c=w/EMAX;for(let i=0;i<EMAX;i++)box(x+i*c+1.5,y,c-3,hh,i<s.en[p]?'#ffd65c':'#2a2f45',3)};
  const btn=(k,n,x,y,w,hh)=>{const on=this.can(g,k);box(x,y+3,w,hh,'#05070d',10);box(x,y,w,hh,on?'#ffd65c':'#262c42',10);this.fitT(n,x+10,y+hh/2,17,on?'#1a1405':'#aab4cc',w-52);box(x+w-36,y+hh/2-12,28,24,on?'#1a1405':'#141828',7);txt(COST[k],x+w-22,y+hh/2+1,16,on?'#ffd65c':'#aab4cc');s.bt.push([k,x,y,w,hh])};
  if(side){let y=py+12;this.fitT(h,px,y,22,f,pw);y+=32;txt(L?`Zug ${Math.min(L,s.n+(s.st.t?0:1))} von ${L}`:`Zug ${s.n+(s.st.t?0:1)}`,px,y,17,'#c2cee2','left');txt(v?`${v>0?'Weiß':'Rot'} +${Math.abs(v)}`:'gleich stark',px+pw,y,17,v>0?'#ffffff':v<0?'#ff9aa8':'#c2cee2','right');
   y+=20;box(px,y,pw,72,'#0a0f1a',10);txt('Geschlagen',px+10,y+13,13,'#93a0ba','left');taken(s.lost[1],px+4,y+32,pw-20,8);taken(s.lost[0],px+4,y+56,pw-20,0);
   y+=88;if(!g.demo){txt('Energie',px,y,16,'#ffd65c','left');txt(s.en[p]+'/'+EMAX,px+pw,y,16,'#ffd65c','right');cells(px,y+13,pw,13);y+=40;const bh=clamp((py+ph-y-112)/3-8,34,46);for(const[k,n]of[['hint','Tipp (T)'],['undo','Zug zurück (Z)'],['back','Backup: Figur (B)']]){btn(k,n,px,y,pw,bh);y+=bh+9}y+=16}
   const q=s.sel>=0&&PN[s.st.b[s.sel]&7];if(q&&!g.demo){this.fitT(`${q[0]} = ${q[1]}`,px,y,20,'#ffffff',pw);this.fitT('It '+q[2]+'.',px,y+24,16,'#c2cee2',pw)}else if(s.log){this.fitT(s.log,px,y,18,'#ffffff',pw)}if(s.ch&&!s.an&&!g.demo)this.fitT('Check! Protect the king.',px,y+48,18,'#ff9aa8',pw)
  }else{let y=py+4;const q=s.sel>=0&&PN[s.st.b[s.sel]&7];this.fitT(h,px,y,20,f,pw*.62);txt((L?`Zug ${Math.min(L,s.n+(s.st.t?0:1))}/${L}`:`Zug ${s.n+(s.st.t?0:1)}`)+(v?` · ${v>0?'Weiß':'Rot'} +${Math.abs(v)}`:''),px+pw,y,17,'#c2cee2','right');y+=27;this.fitT(q?`${q[0]} = ${q[1]}: it ${q[2]}.`:s.ch&&!s.an?'Check! Protect the king.':s.log||'Tap a piece to see its moves.',px,y,17,s.ch&&!q?'#ff9aa8':'#ffffff',pw);
   y+=22;txt('Energie '+s.en[p]+'/'+EMAX,px,y,16,'#ffd65c','left');cells(px+112,y-6,pw-112,12);y+=16;const w=(pw-16)/3,bh=clamp(py+ph-y-2,40,54);[['hint','Tipp'],['undo','Zurück'],['back','Backup']].forEach(([k,n],i)=>btn(k,n,px+i*(w+8),y,w,bh))}}};
const open1=s=>s.ph==='move';
game(D);
}
