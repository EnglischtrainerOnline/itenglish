/* Stapelspeicher: falling hardware blocks (block-stacking game). Fill rows to free memory.
   After every third block the game stands still and asks a word. Right = energy for "Defrag" and one defective
   row is repaired; wrong = a defective row pushes up from below and the word comes back later.
   Words: Lernfeld files as in all games, plus acronyms, verbs and nouns from stapel-words.js. All drawing is code. */
(()=>{'use strict';
const CO=9,RO=16,EVERY=3,GOAL=20,CELLS=3,BACKUPS=2,BAD=99;
/* block kinds: label, colour, dark edge, shape */
const SH=[['RAM','#35c9e0','#0d6f80',['1111']],['CPU','#ffc857','#93690c',['11','11']],['GPU','#c08cff','#6034a4',['010','111']],['SSD','#ff9d4d','#97490f',['001','111']],
 ['USB','#6ea8ff','#264f9c',['100','111']],['LAN','#6fe08a','#1f7a3c',['011','110']],['HDD','#ff7eb6','#98295f',['110','011']],['PIN','#dfe8ef','#6b7f8c',['11']],['IO','#ff7d6b','#96301f',['10','11']]]
 .map(([n,c,d,m])=>({n,c,d,m:m.map(r=>[...r].map(Number))}));
const turn=m=>m[0].map((_,x)=>m.map(r=>r[x]).reverse());
const cfg=()=>store.stapel=Object.assign({k:'mix',len:GOAL},store.stapel);
const KIND=[['mix','Alles gemischt'],['lf','Lernfeld-Begriffe'],['abk','Abkürzungen'],['verb','Verben'],['nom','Nomen (Wortbildung)']];
const SAY={row:['Memory freed!','Nice stack!','Clean code, clean stack!'],good:['Correct!','Well done!','Access granted!'],bad:['Oops! A defective row!','Error. Try again later!'],defrag:['Defrag complete!'],full:['Stack overflow!']};
const pick=a=>a[ri(a.length)];

/* ---------- extra words ---------- */
const rows=k=>STAPEL[k].trim().split('\n').map(l=>l.trim().split('|'));
const EX={
 abk:rows('abk').map(([a,r,x,y,z,de,def,lf])=>({s:'abk',en:a,de:r+' ('+de+')',def,sen:'',lf,h:'Wofür steht diese Abkürzung?',q:a,r,x:[x,y,z]})),
 verb:rows('verb').map(([p,r,x,y,z,de,sen,lf])=>({s:'verb',en:p.replace('___',r),de,def:'',sen:sen.replace('{}',r),lf,h:'Welches Verb passt? ('+de+')',q:p.replace('___','_____'),r,x:[x,y,z]})),
 nom:rows('nom').map(([v,r,de,x,y,z,sen,lf])=>({s:'nom',en:r,de,def:v+' (verb) → '+r+' (noun)',sen,lf,h:'Welches Nomen gehört zum Verb „'+v+'“? ('+de+')',q:sen.replace('{}','_____'),long:1,r,x:[x,y,z]}))};
const fits=w=>store.set==='all'||w.lf.split(',').includes(store.set);
/* chosen Lernfeld first, words not known yet before known ones */
function exWord(g,k){const s=g.s,b=s.bags[k];if(!b||!b.length){const v=w=>(g.known.includes(w)?4:0)+(fits(w)?0:2)+(store.hit[keyOf(w)]?1:0);s.bags[k]=shuf(EX[k]).sort((a,c)=>v(a)-v(c))}
  const q=s.bags[k];if(q[0]===g.w&&q.length>1)q.push(q.shift());return q.shift()}
function kind(g){const k=cfg().k,s=g.s;if(store.set==='own'||k==='lf')return'lf';if(k!=='mix')return k;if(!s.mix.length)s.mix=['lf',...shuf(['abk','verb','lf','nom'])];return s.mix.shift()}

/* ---------- the game ---------- */
const D={id:'stapel',n:'Stapelspeicher',cat:'Rätsel',clear:true,manual:true,free:true,hold:true,chips:true,pre:1,pad:['left','right','up','down','fire'],fire:'⤓',
 d:'Staple fallende Hardware-Blöcke, fülle Reihen und halte den Speicher mit richtigen Antworten sauber.',
 h:'Pfeiltasten links und rechts: schieben. Hoch: drehen. Runter: schneller. Leertaste: fallen lassen. Volle Reihen verschwinden. Nach jedem dritten Block kommt eine Frage, dabei steht das Spiel still (Tasten 1 bis 4). Drei richtige Antworten laden „Defrag“ (Taste E): Alle Lücken werden geschlossen. Smartphone: tippen dreht, wischen schiebt.',
 init(g){const s=g.s={b:Array.from({length:RO},()=>Array(CO).fill(0)),p:null,nx:[],ph:'go',pt:.5,cnt:2,en:0,bk:BACKUPS,rows:0,lv:0,cl:[],bags:{},mix:[],ban:null,bub:null,ft:0,das:0,lt:0,fl:[],qt:0,first:g.demo};
  g.quiet=true;const a0=g.answer,n0=g.next;
  g.answer=(i,p)=>{if(s.ph!=='q'||s.qt<.25||!g.opts[i])return;a0(i,p);g.toasts=[];if(g.res&&!g.demo)g.lock=g.res.good?.9:2.8};
  g.next=()=>{if(g.over)return;if(s.first){s.first=false;return}if(g.demo){n0();s.Q={h:'Wie heißt das auf Englisch?',q:g.w.de,o:g.opts.map(o=>o.en)};return}
   const k=kind(g);if(k==='lf'){g.w=g.newWord();const side=store.mode==='en'?'de':'en';g.opts=shuf([g.w,...wrong(g.w,side)]);g.ok=g.opts.indexOf(g.w);reset(g);showQ(g);s.Q={h:$('qh').textContent,q:$('q').textContent,long:$('q').className==='long',o:g.opts.map(o=>o[side])}}
   else{const w=g.w=exWord(g,k),o=shuf([w.r,...w.x]);g.ok=o.indexOf(w.r);g.opts=o.map(x=>({en:x,de:x}));reset(g);showQ(g);$('qh').textContent=w.h;$('q').textContent=w.q;$('q').lang=$('ans').lang='en';$('q').className=w.long?'long':'';s.Q={h:w.h,q:w.q,long:w.long,o}}
   D.ask(g)}},
 begin(g){const s=g.s;s.lt=g.t;geo(g);if(g.demo){s.nar=1;for(let i=0;i<14;i++){s.p=make(g);const m=plan(s);if(!m)break;s.p.m=m.m;s.p.x=m.x;s.p.y=m.y;stamp(s);const f=full(s);f.forEach(r=>{s.b.splice(r,1);s.b.unshift(Array(CO).fill(0))})}s.nar=0;spawn(g);s.p.y=3;return}
  const u=$('pad').querySelector('[data-k=up]');if(u){u.textContent='⟳';u.setAttribute('aria-label','drehen')}const f=$('pad').querySelector('[data-k=fire]');if(f)f.setAttribute('aria-label','fallen lassen');
  bar();ban(g,cfg().len?'Fülle '+cfg().len+' Reihen!':'Wie lange hältst du durch?','#ffe28a',1.6);wait(g)},
 swap(g){const s=g.s;s.bags={};s.mix=[];if(s.ph==='q'&&!g.res)g.next()},
 ask(g){const s=g.s;s.ph='q';s.qt=0;g.quiet=false;g.read=0;if(!g.demo)beep(880,.12,'sine',.05)},
 after(g,good){const s=g.s,w=g.w;g.res=null;g.quiet=true;s.cnt=EVERY;
  if(!good&&!g.demo){const q=w.r?s.bags[w.s]:g.queue;if(q&&!q.includes(w))q.splice(Math.min(2,q.length),0,w)}
  if(s.rescue){s.rescue=false;if(!good)return g.finish(false,'Stapelüberlauf!');s.b.splice(RO-7,7);while(s.b.length<RO)s.b.unshift(Array(CO).fill(0));ban(g,'Backup geladen: 7 Reihen frei!','#7dffb0',1.8)}
  else if(good){let r=-1;s.b.forEach((q,i)=>{if(q.includes(BAD))r=i});if(r>=0){spark(g,r,'#7dffb0');s.b.splice(r,1);s.b.unshift(Array(CO).fill(0));ban(g,'Defekte Reihe repariert!','#7dffb0',1.3)}}
  else{const gap=ri(CO);s.b.shift();s.b.push(Array.from({length:CO},(_,x)=>x===gap?0:BAD));g.shake=.2;yell(g,'bad');ban(g,'Defekte Reihe von unten!','#ff9b9b',1.4)}
  if(good){const was=s.en;s.en=Math.min(CELLS,s.en+1);yell(g,'good');if(s.en===CELLS&&was<CELLS)float(g,'Defrag bereit! (E)','#ffe28a')}
  wait(g);s.ph='go';s.pt=.35},
 press(g,k){const s=g.s;if(s.ph!=='fall')return;if(k==='left'||k==='right'){s.das=-.17;move(g,k==='left'?-1:1)}else if(k==='up')spin(g);else if(k==='fire')slam(g);else if(k==='down')s.ft=9},
 raw(g,k){if(k==='e'){defrag(g);return true}if(k==='y'||k==='z'){if(g.s.ph==='fall')spin(g,3);return true}return false},
 step(g,dt){const s=g.s,rd=clamp(g.t-s.lt,0,.05);s.lt=g.t;tick(g,Math.min(dt,.06),rd)},
 draw(g){paintS(g)}};
game(D);

const reset=g=>{g.res=null;g.lock=0;g.slip=false;g.read=0;g.then=null};
const lim=g=>g.demo?0:cfg().len;
const wait=g=>{if(!g.demo){const n=g.s.cnt;tell(g,n===1?'Nächste Frage nach diesem Block':'Nächste Frage nach '+n+' Blöcken','Fülle ganze Reihen. Vor der Frage steht das Spiel still.')}};
const ban=(g,t,c='#fff',l=1.5)=>g.s.ban={t,c,l,m:l};
const yell=(g,k)=>g.s.bub={t:pick(SAY[k]),l:2};
const float=(g,t,c)=>g.s.fl.push({t,c,l:1.5});
const hits=(s,m,x,y)=>m.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>=CO||y+j>=RO||y+j>=0&&s.b[y+j][x+i])));
const full=s=>s.b.map((r,i)=>r.every(Boolean)?i:-1).filter(i=>i>=0);
function make(g){const s=g.s;while(s.nx.length<3)s.nx.push(...shuf([0,1,2,3,4,5,6,ri(7),7+ri(2)]));const k=s.nx.shift(),m=SH[k].m;return{k,m,x:(CO-m[0].length)>>1,y:0}}
function spawn(g){const s=g.s;s.p=make(g);s.ft=0;s.ld=0;s.kick=0;s.plan=null;s.ph='fall';if(hits(s,s.p.m,s.p.x,0)){s.p=null;overflow(g)}}
function overflow(g){const s=g.s;if(g.demo){s.b=Array.from({length:RO},()=>Array(CO).fill(0));return spawn(g)}yell(g,'full');g.shake=.35;
  if(s.bk<=0){sBad();return g.finish(false,'Stapelüberlauf!')}s.bk--;s.rescue=true;g.next();ban(g,'Stapelüberlauf! Antworte richtig und lade ein Backup','#ff9b9b',2.4)}
function move(g,d){const s=g.s,p=s.p;if(hits(s,p.m,p.x+d,p.y))return false;p.x+=d;if(s.kick<12&&s.ld){s.ld=0;s.kick++}if(!g.demo)beep(300,.03,'square',.02);return true}
function spin(g,n=1){const s=g.s,p=s.p;let m=p.m;while(n--)m=turn(m);const c=(p.m[0].length-m[0].length)/2,o=c<0?Math.floor(c):c|0;
  for(const[a,b]of[[0,0],[1,0],[-1,0],[0,-1],[2,0],[-2,0],[1,-1],[-1,-1]])if(!hits(s,m,p.x+o+a,p.y+b)){p.m=m;p.x+=o+a;p.y+=b;if(s.kick<12&&s.ld){s.ld=0;s.kick++}if(!g.demo)beep(420,.04,'triangle',.04);return}}
const land=(s,m,x,y)=>{while(!hits(s,m,x,y+1))y++;return y};
function slam(g){const s=g.s,p=s.p,y=land(s,p.m,p.x,p.y);g.score+=y-p.y;p.y=y;if(!calm)g.shake=.07;lock(g)}
const stamp=s=>s.p.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&s.p.y+j>=0)s.b[s.p.y+j][s.p.x+i]=s.p.k+1}));
function lock(g){const s=g.s;stamp(s);s.p=null;s.cnt--;if(!g.demo){beep(140,.08,'triangle',.08);hud(g);if(s.cnt>0)wait(g)}check(g)}
function check(g){const s=g.s;s.cl=full(s);if(s.cl.length){s.ph='clear';s.pt=.4;s.cl.forEach(r=>spark(g,r,'#ffe28a'));if(!g.demo)[0,1,2,3].slice(0,s.cl.length+1).forEach(i=>beep(440*1.26**i,.12,'triangle',.07,i*.06))}else after1(g)}
/* what comes after a block: goal, question or the next block */
function after1(g){const s=g.s;if(lim(g)&&s.rows>=lim(g))return g.finish(true,'Speicher frei!');if(s.cnt<=0&&!s.p)g.next();else if(s.p)s.ph='fall';else spawn(g)}
function freed(g){const s=g.s,n=s.cl.length,pts=Math.round([0,100,250,450,700][Math.min(4,n)]*(1+Math.min(g.streak,10)*.1));for(const r of s.cl){s.b.splice(r,1);s.b.unshift(Array(CO).fill(0))}s.cl=[];s.rows+=n;g.score+=pts;float(g,(n>1?n+' Reihen! +':'Reihe frei! +')+pts,'#ffe28a');yell(g,'row');if(!g.demo)hud(g);
  const l=Math.floor(s.rows/7);if(l>s.lv){s.lv=l;if(!lim(g)||s.rows<lim(g))ban(g,'Level '+(l+1)+': etwas schneller','#8fdcff',1.3)}after1(g)}
function defrag(g){const s=g.s;if(s.ph!=='fall'||s.en<CELLS||g.demo)return;s.en=0;for(let x=0;x<CO;x++){const c=s.b.map(r=>r[x]).filter(Boolean);while(c.length<RO)c.unshift(0);c.forEach((v,y)=>s.b[y][x]=v)}
  const p=s.p;while(p.y>0&&hits(s,p.m,p.x,p.y))p.y--;yell(g,'defrag');ban(g,'Defrag: alle Lücken geschlossen!','#8fdcff',1.4);[330,440,550,660,880].forEach((f,i)=>beep(f,.1,'sine',.06,i*.05));
  if(hits(s,p.m,p.x,p.y)){s.p=null;return overflow(g)}check(g)}
function spark(g,r,c){const s=g.s;for(let x=0;x<CO;x+=calm?4:1)g.pop(s.ox+(x+.5)*s.z,s.oy+(r+.5)*s.z,c,calm?1:4)}

/* best place for a block: used by the demo in the arcade hall (and for tests) */
function plan(s){let best=null,m=s.p.m;for(let r=0;r<4;r++){for(let x=0;x<=CO-m[0].length-(s.nar||0);x++){if(hits(s,m,x,0))continue;const y=land(s,m,x,0),B=s.b.map(q=>[...q]);m.forEach((q,j)=>q.forEach((v,i)=>{if(v)B[y+j][x+i]=1}));const F=B.filter(q=>q.every(Boolean)).length,C=B.filter(q=>!q.every(Boolean));while(C.length<RO)C.unshift(Array(CO).fill(0));let H=[],h=0;for(let i=0;i<CO;i++){const t=C.findIndex(q=>q[i]);H.push(t<0?0:RO-t);if(t>=0)for(let j=t;j<RO;j++)if(!C[j][i])h++}
   const v=F*.76-H.reduce((a,b)=>a+b)*.51-h*.6-H.slice(1).reduce((a,b,i)=>a+Math.abs(b-H[i]),0)*.18;if(!best||v>best.v)best={v,m,x,y,r}}m=turn(m)}return best}
function bot(g,rd){const s=g.s;if(!s.plan)s.plan=plan(s)||{r:0,x:s.p.x};s.bw=(s.bw||0)-rd;if(s.bw>0)return;s.bw=.1;if(s.plan.r>0){spin(g);s.plan.r--}else if(s.p.x!==s.plan.x){if(!move(g,Math.sign(s.plan.x-s.p.x)))s.plan.x=s.p.x}else s.ft+=.5}

function tick(g,dt,rd){const s=g.s;s.qt+=rd;for(const k of['ban','bub'])if(s[k]&&(s[k].l-=rd)<=0)s[k]=null;for(const f of s.fl)f.l-=rd;s.fl=s.fl.filter(f=>f.l>0);
  if(s.ph==='go'){if((s.pt-=rd)<=0)s.cnt<=0?g.next():spawn(g);return}
  if(s.ph==='clear'){if((s.pt-=rd)<=0)freed(g);return}
  if(s.ph==='q'){if((g.demo||s.bot)&&!g.lock&&!g.res&&s.qt>1.8)g.answer(s.bot==='bad'?(g.ok+1)%4:g.ok);return}
  if(!s.p)return;if(g.demo||s.bot)bot(g,rd);if(s.ph!=='fall'||!s.p)return;
  const h=(g.keys.right?1:0)-(g.keys.left?1:0);if(h){s.das+=rd;while(s.das>.05){s.das-=.05;if(!move(g,h)){s.das=0;break}}}
  const sp=Math.max(.13,.8*.8**s.lv);s.ft+=dt;const iv=g.keys.down?Math.min(.05,sp):sp;const p=s.p;
  if(hits(s,p.m,p.x,p.y+1)){s.ft=0;s.ld+=rd;if(s.ld>(g.keys.down?.18:.5))lock(g);return}s.ld=0;
  if(s.ft>=iv){s.ft=0;p.y++;if(g.keys.down)g.score++}}

/* ---------- fingers and mouse: tap turns, sideways moves, a quick swipe down drops ---------- */
let dn=null;const inR=(r,x,y)=>r&&x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3];
cv.addEventListener('pointerdown',e=>{dn=null;if(ME.def!==D||!live())return;const[x,y]=pos(e);dn={x,y,x0:x,y0:y,t:ME.g.t,ph:ME.g.s.ph}});
cv.addEventListener('pointermove',e=>{const g=ME.g;if(!dn||ME.def!==D||!live()||g.s.ph!=='fall'||dn.ph!=='fall'||!g.s.p)return;const[x,y]=pos(e),z=g.s.z*.9;while(Math.abs(x-dn.x)>z&&Math.abs(x-dn.x0)>Math.abs(y-dn.y0)*.6){const d=Math.sign(x-dn.x);move(g,d);dn.x+=d*z;dn.m=1}
  if(y-dn.y>z&&g.t-dn.t>.24){dn.y=y;dn.m=1;g.s.ft=9}});
cv.addEventListener('pointerup',e=>{const o=dn;dn=null;if(!o||ME.def!==D||!live())return;const g=ME.g,s=g.s,[x,y]=pos(e);
  if(s.ph==='q'){if(o.ph==='q'&&!g.lock&&s.or){const i=s.or.findIndex(r=>inR(r,x,y)&&inR(r,o.x0,o.y0));if(i>=0)g.answer(i)}return}
  if(s.ph!=='fall'||o.ph!=='fall'||!s.p)return;if(inR(s.er,x,y)&&!o.m)return defrag(g);
  if(!o.m&&y-o.y0>45&&g.t-o.t<.35&&Math.abs(x-o.x0)<y-o.y0)return slam(g);if(!o.m&&dist(x,y,o.x0,o.y0)<16)spin(g)});

/* ---------- drawing ---------- */
function geo(g){const s=g.s,{W,H}=g;if(s.gw===W&&s.gh===H)return;s.gw=W;s.gh=H;s.tall=H>=690&&W<=H;s.top=s.tall?128:16;s.z=Math.floor(Math.min((H-s.top-16)/RO,(W-(s.tall?56:250))/CO));s.ox=Math.round((W-CO*s.z)/2);s.oy=Math.round(s.top+(H-s.top-12-RO*s.z)/2);
  const q=2,c=s.bg=document.createElement('canvas');c.width=W*q;c.height=H*q;const o=C;C=c.getContext('2d');C.scale(q,q);sky(g,'#0a1430','#120a26');
  /* circuit board */
  for(let i=0;i<26;i++){const x=(i*97)%W,y=(i*173)%H,l=50+(i*37)%120,a=i%2?1:-1;C.globalAlpha=.32;C.strokeStyle=['#1f5f8a','#4a3a8f','#1c6e66'][i%3];C.lineWidth=2.5;C.beginPath();C.moveTo(x,y);C.lineTo(x+l*a,y);C.lineTo(x+(l+24)*a,y+24);C.lineTo(x+(l+24)*a,y+24+l*.6);C.stroke();circ(x,y,4.5,C.strokeStyle);circ(x+(l+24)*a,y+24+l*.6,4.5,C.strokeStyle)}C.globalAlpha=1;
  const z=s.z,w=CO*z,h=RO*z;C.shadowColor='#55d6ff';C.shadowBlur=26*q;box(s.ox-9,s.oy-9,w+18,h+18,'#1b2c52',10);C.shadowBlur=0;frame(s.ox-9,s.oy-9,w+18,h+18,'#55d6ff',2.5,10);box(s.ox,s.oy,w,h,'#050914');
  for(let y=0;y<RO;y++)for(let x=0;x<CO;x++){if((x+y)%2)box(s.ox+x*z,s.oy+y*z,z,z,'#0a1122');circ(s.ox+(x+.5)*z,s.oy+(y+.5)*z,1.3,'#26345a')}
  if(!s.tall)for(let y=0;y<RO;y+=1)txt('0x'+(RO-1-y).toString(16).toUpperCase(),s.ox-28,s.oy+(y+.5)*z,12,'#7f93c4','center',600);
  C=o}
function cell(x,y,z,k,a=1){if(!k)return;C.globalAlpha*=a;const bad=k===BAD,S=bad?{n:'',c:'#5b3440',d:'#2c151d'}:SH[k-1],e=z*.1;box(x+.7,y+.7,z-1.4,z-1.4,S.d,z*.16);box(x+1.5,y+1.2,z-3,z-3-e,S.c,z*.14);
  if(bad){line(x+z*.3,y+z*.28,x+z*.7,y+z*.64,'#ff8f8f',z*.09);line(x+z*.7,y+z*.28,x+z*.3,y+z*.64,'#ff8f8f',z*.09)}
  else{box(x+z*.17,y+z*.2,z*.66,z*.5,'#081020d0',z*.07);box(x+z*.1,y+z*.07,z*.8,z*.06,'#ffffff80',2);txt(S.n,x+z/2,y+z*.47,z*.31,S.c,'center',700)}
  C.globalAlpha/=a}
const piece=(m,k,x,y,z,a)=>m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(x+i*z,y+j*z,z,k+1,a)));
const fitT=(t,x,y,z,f,w,al='center')=>{C.font=`700 ${z}px Outfit,sans-serif`;const k=C.measureText(t).width;txt(t,x,y,k>w?z*w/k:z,f,al)};
function wrap(t,z,w){C.font=`700 ${z}px Outfit,sans-serif`;const out=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(l&&C.measureText(n).width>w){out.push(l);l=p}else l=n}out.push(l);return out}
/* text in a box: smaller until it fits */
function para(t,x,y,w,h,z,f,al='center'){let L;for(;z>11;z--){L=wrap(t,z,w);if(L.length*z*1.18<=h&&L.every(l=>C.measureText(l).width<=w))break}L.forEach((l,i)=>txt(l,x,y+h/2+(i-(L.length-1)/2)*z*1.18+1,z,f,al))}
const plate=(x,y,w,h,t)=>{box(x,y,w,h,'#0b1530e6',12);frame(x,y,w,h,'#33518f',1.5,12);fitT(t,x+w/2,y+17,15,'#a9bdea',w-12)};
function battery(g,x,y,w,h){const s=g.s,on=s.en===CELLS;plate(x,y,w,h,on?'Defrag: E':'Defrag');if(on)frame(x,y,w,h,'#ffe28a',3,12);const bw=Math.min(w-28,96),bh=Math.min(30,h-42),a=x+(w-bw)/2-3,b=y+30+(h-36-bh)/2;frame(a,b,bw,bh,on?'#ffe28a':'#cfdcf5',2.5,6);box(a+bw+2,b+bh*.28,5,bh*.44,on?'#ffe28a':'#cfdcf5',2);for(let i=0;i<CELLS;i++)box(a+5+i*(bw-7)/CELLS,b+5,(bw-7)/CELLS-3,bh-10,i<s.en?on?'#ffe28a':'#7dffb0':'#1b2950',3);s.er=[x,y,w,h]}
function dots(g,x,y,w,h){const s=g.s;plate(x,y,w,h,'Frage in');const n=s.ph==='q'?0:Math.max(0,s.cnt);txt(n?n+(n===1?' Block':' Blöcken'):'Jetzt!',x+w/2,y+30+(h-36)/2,Math.min(22,w/6.2),n===1||!n?'#ffe28a':'#fff')}
function next1(g,x,y,w,h){const s=g.s,k=s.nx.length?s.nx[0]:0,m=SH[k].m;plate(x,y,w,h,'Nächster');const z=Math.min(26,(w-20)/4,(h-38)/2);piece(m,k,x+(w-m[0].length*z)/2,y+28+(h-34-m.length*z)/2,z)}
function goal(g,x,y,w,h){const s=g.s,l=lim(g);plate(x,y,w,h,'Reihen');txt(l?Math.min(s.rows,l)+' / '+l:String(s.rows),x+w/2,y+30+(h-36)/2-(l?5:0),Math.min(26,w/3.7),'#fff');if(l){box(x+12,y+h-15,w-24,6,'#1b2950',3);const q=(w-24)*Math.min(1,s.rows/l);if(q>3)box(x+12,y+h-15,q,6,'#7dffb0',3)}}
function backups(g,x,y,w,h){const s=g.s;plate(x,y,w,h,'Backups');for(let i=0;i<BACKUPS;i++){const a=x+w/2+(i-(BACKUPS-1)/2)*34-11,b=y+28+(h-34-22)/2,on=i<s.bk;C.globalAlpha=on?1:.22;box(a,b,22,22,'#8fdcff',3);box(a+5,b,12,7,'#17305e');box(a+4,b+11,14,11,'#e9f6ff');C.globalAlpha=1}}

function paintS(g){const s=g.s,{W,H}=g,t=g.t;geo(g);const z=s.z;C.drawImage(s.bg,0,0,W,H);
  C.save();C.beginPath();C.rect(s.ox,s.oy,CO*z,RO*z);C.clip();
  const cu=s.ph==='clear'?clamp(1-s.pt/.4,0,1):0;
  s.b.forEach((r,y)=>{const on=s.cl.includes(y);r.forEach((k,x)=>{if(k)cell(s.ox+x*z,s.oy+y*z,z,k,on?clamp(1.6-cu*1.6-x/CO*.6+.0,.02,1):1)});if(on)box(s.ox+cu*CO*z-z*.5,s.oy+y*z,z*.5,z,'#fff9d8cc',4)});
  if(s.p){const p=s.p,m=p.m,y=land(s,m,p.x,p.y);if(y>p.y)m.forEach((r,j)=>r.forEach((v,i)=>{if(v){C.globalAlpha=.16;box(s.ox+(p.x+i)*z+2,s.oy+(y+j)*z+2,z-4,z-4,SH[p.k].c,4);C.globalAlpha=.75;frame(s.ox+(p.x+i)*z+2.5,s.oy+(y+j)*z+2.5,z-5,z-5,SH[p.k].c,1.6,4);C.globalAlpha=1}}));piece(m,p.k,s.ox+p.x*z,s.oy+p.y*z,z)}
  C.restore();
  if(s.tall){const w=(W-24-4*8)/5;[next1,goal,dots,battery,backups].forEach((f,i)=>f(g,12+i*(w+8),12,w,96))}
  else{const sw=s.ox-9-(W>700?50:42),w=Math.min(sw-10,170),lx=Math.max(8,s.ox-50-w),rx=s.ox+CO*z+22,rw=Math.min(W-rx-8,170);
   next1(g,lx,22,w,104);goal(g,lx,138,w,88);txt('Level '+(s.lv+1),lx+w/2,244,17,'#8fdcff');
   dots(g,rx,22,rw,82);battery(g,rx,116,rw,92);backups(g,rx,220,rw,78);
   bit(rx+rw/2,H-66,1.35,Math.sin(t*.9),s.bub&&/Oops|Error|overflow/.test(s.bub.t)?'#d9657a':'#00b2ca');
   if(s.bub){const b=s.bub,L=wrap(b.t,15,rw-18),h=L.length*18+12,y=H-118-h;C.globalAlpha=Math.min(1,b.l*3);box(rx,y,rw,h,'#fffdf5',10);poly([rx+rw/2-6,y+h-1,rx+rw/2+6,y+h-1,rx+rw/2,y+h+8],'#fffdf5');L.forEach((l,i)=>txt(l,rx+rw/2,y+16+i*18,15,'#12303f'));C.globalAlpha=1}}
  s.fl.forEach((f,i)=>{C.globalAlpha=Math.min(1,f.l*2);C.font='700 23px Outfit,sans-serif';const w=C.measureText(f.t).width+24,y=s.oy+RO*z*.62-(1.5-f.l)*40+i*34;box(W/2-w/2,y-17,w,34,'#04101ae0',10);txt(f.t,W/2,y+1,23,f.c);C.globalAlpha=1});
  s.or=null;if(s.ph==='q'&&s.Q)ask1(g);
  if(s.ban&&!g.demo&&(s.ph!=='q'||s.rescue)){const b=s.ban;C.globalAlpha=Math.min(1,b.l*3);const y=s.ph==='q'?34:H*.3;box(18,y-28,W-36,56,'#04101af0',16);frame(18,y-28,W-36,56,b.c,2.5,16);fitT(b.t,W/2,y+2,30,b.c,W-70);C.globalAlpha=1}}
/* the question stands over the frozen game; the same question is in the panel beside it */
function ask1(g){const s=g.s,{W,H}=g,Q=s.Q,e=calm||g.demo?1:clamp(s.qt*6,0,1),wide=W>=620,pw=Math.min(W-24,820),ph=Math.min(H-(s.rescue?84:36),wide?400:510),x=(W-pw)/2,y=(H-ph)/2+(s.rescue?28:0);
  C.globalAlpha=.62*e;box(0,0,W,H,'#03060f');C.globalAlpha=e;box(x,y,pw,ph,'#0d1a3a',20);frame(x,y,pw,ph,s.rescue?'#ff9b9b':'#55d6ff',3,20);
  para(Q.h,W/2,y+10,pw-36,wide?36:50,wide?20:22,'#8fdcff');
  const foot=34,ot=wide?(ph-foot)*.46:ph*.36,oh=(ph-foot-ot-10)/(wide?2:4),ow=wide?(pw-36-12)/2:pw-32;para(Q.q,W/2,y+(wide?46:62),pw-44,ot-(wide?58:72),Q.long?28:42,'#fff');
  s.or=Q.o.map((o,i)=>{const a=x+(wide?18+(i%2)*(ow+12):16),b=y+ot+(wide?i>>1:i)*oh,h=oh-10,ok=g.res&&i===g.ok,no=g.res&&!g.res.good&&i===g.res.i,al=g.res&&!ok&&!no?.4:1;C.globalAlpha=e*al;box(a,b,ow,h,ok?'#0c4a2e':no?'#4a1d26':'#16264d',12);frame(a,b,ow,h,ok?'#7dffb0':no?'#ff6b6b':COL[i],2.5,12);circ(a+30,b+h/2,17,COL[i]);txt(LET[i],a+30,b+h/2+1,21,'#10202b');para(o,a+58,b+4,ow-70,h-8,24,'#fff','left');C.globalAlpha=e;return[a,b,ow,h]});
  if(g.res)fitT(g.res.good?'Richtig!':'Falsch. Die richtige Antwort ist grün.',W/2,y+ph-18,20,g.res.good?'#7dffb0':'#ff9b9b',pw-40);
  else fitT(s.rescue?'Richtig: 7 Reihen frei. Falsch: Spielende':'Richtig: 1 Zelle für Defrag. Falsch: eine defekte Reihe',W/2,y+ph-18,16,'#a9bdea',pw-40);C.globalAlpha=1}

/* ---------- the two choices in the bar above the game, visible only here ---------- */
const css=document.createElement('style');css.textContent=`#pick .stL{display:none}#pick:has(~ #play:not([hidden])[data-g=stapel]) .stL{display:grid}#pick:has(~ #play:not([hidden])[data-g=stapel]){grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
body.stX #pick label:has(#sMode){display:none}#play[data-g=stapel] .chips .o{min-height:52px}
@media(max-width:700px){#pick:has(~ #play:not([hidden])[data-g=stapel]){grid-template-columns:1fr 1fr}}
@media(max-width:860px){#play[data-g=stapel] #ask{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;border:0}}`;document.head.appendChild(css);
const mark=()=>document.body.classList.toggle('stX',ME.def===D&&!['mix','lf'].includes(cfg().k)&&store.set!=='own');
function bar(){if(!$('stK'))for(const[id,k,n,o]of[['stK','k','Wörter',KIND],['stN','len','Partie',[[10,'Kurz: 10 Reihen'],[GOAL,'Normal: '+GOAL+' Reihen'],[0,'Endlos']]]]){const l=document.createElement('label');l.className='stL';l.innerHTML=`${n}<select id="${id}">${o.map(([a,b])=>`<option value="${a}">${b}</option>`).join('')}</select>`;$('pick').append(l);
   l.lastElementChild.onchange=e=>{cfg()[k]=k==='len'?+e.target.value:e.target.value;save();mark();e.target.blur();const g=ME.g;if(k==='k'&&g&&g.def===D&&!g.over)D.swap(g)}}
  $('stK').value=cfg().k;$('stN').value=cfg().len;mark()}
$('sSet').addEventListener('change',()=>setTimeout(mark));
const st1=stop;stop=function(){document.body.classList.remove('stX');st1()};
})();
