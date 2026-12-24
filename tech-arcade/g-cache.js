/* Cache Cleaner: Bit rides a robot vacuum through a maze and clears the cache (dot-eating arcade game).
   The four answers wait in docks in the corners. Right answer = turbo: the malware runs away and can be vacuumed up.
   Three levels; each needs all data dust AND four right answers. Every maze is generated new. All drawing is code.
   Grid values: 0 wall, 1 corridor, 2 dock (safe for Bit), 3 quarantine, 4 quarantine door. */
{
const LV=[{n:'Browser-Cache',e:'browser cache',c:'#35c9e0',d:'#0a2836',bg:['#06141d','#04202c'],m:3,sp:4.5,turbo:8},
 {n:'Server-Cache',e:'server cache',c:'#58d68b',d:'#0c2c22',bg:['#06170f','#08261c'],m:4,sp:4.85,turbo:7},
 {n:'Cloud-Cache',e:'cloud cache',c:'#c08cff',d:'#23163c',bg:['#100920','#1d1036'],m:5,sp:5.15,turbo:6}];
const NEED=4,SPEED=6.3,DIRS=[[1,0],[-1,0],[0,1],[0,-1]],DK={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const MOB=[{k:'trojan',n:'Trojan',c:'#b9783f'},{k:'worm',n:'Worm',c:'#6fd04f'},{k:'phish',n:'Phish',c:'#ff8a5c'},{k:'spam',n:'Spam',c:'#ff6b7e'},{k:'ransom',n:'Ransomware',c:'#a678f0'}];
const SAY={good:['Correct! Turbo mode!','Access granted!','Full power!','Nice! Run a scan!'],bad:['Wrong port!','Error. Try again!','Oops! Malware alert!'],hit:['Ouch! System crash!','I need a reboot!','Connection lost!'],dust:['So much old data!','Clean code, clean cache!','Who left this here?','I love this job!']};
const ITEM={kaffee:{n:'Kaffee: schneller!',c:'#ffb648'},patch:{n:'Patch: Malware steht still!',c:'#8fdcff'},magnet:{n:'Extra Saugkraft!',c:'#ff7fb4'},backup:{n:'Backup: ein Leben mehr!',c:'#7dffb0'}};
const pick=a=>a[ri(a.length)],mod=(a,n)=>((a%n)+n)%n;

/* ---------- maze: left and right are mirrored, no dead ends except the four docks ---------- */
function maze(cols,rows){
  const cx=(cols-1)/2,cy=(rows-1)/2,r0=cy%2?cy-2:cy-1,G=Array.from({length:rows},()=>Array(cols).fill(0)),mx=x=>cols-1-x;
  const pen=(x,y)=>y>r0&&y<r0+4&&Math.abs(x-cx)<3,dock=(x,y)=>(x===1||x===cols-2)&&(y===1||y===rows-2);
  const cells=[],id=(x,y)=>y*cols+x,par={},root=a=>par[a]===a?a:par[a]=root(par[a]);
  for(let y=1;y<rows;y+=2)for(let x=1;x<cols;x+=2)if(!pen(x,y)){G[y][x]=1;if(!dock(x,y)){cells.push([x,y]);par[id(x,y)]=id(x,y)}}
  const open=(x,y,dx,dy)=>{for(const[a,b,c]of[[x,y,dx],[mx(x),y,-dx]]){G[b+dy][a+c]=1;par[root(id(a,b))]=root(id(a+2*c,b+2*dy))}};
  const can=(x,y,dx,dy)=>{const a=x+2*dx,b=y+2*dy;return a>0&&b>0&&a<cols&&b<rows&&!pen(a,b)&&!pen(x+dx,y+dy)&&!dock(a,b)};
  for(let x=cx-3;x<cx+3;x+=2){open(x,r0,1,0);open(x,r0+4,1,0)}for(let y=r0;y<r0+4;y+=2)open(cx-3,y,0,1);
  for(const[x,y,dx,dy]of shuf(cells.flatMap(([x,y])=>[[x,y,1,0],[x,y,0,1]])))if(can(x,y,dx,dy)&&root(id(x,y))!==root(id(x+2*dx,y+2*dy)))open(x,y,dx,dy);
  const deg=(x,y)=>DIRS.filter(([a,b])=>G[y+b][x+a]).length;
  for(const[x,y]of shuf(cells))while(deg(x,y)<2){const o=DIRS.filter(([a,b])=>can(x,y,a,b)&&!G[y+b][x+a]),e=o.filter(([a,b])=>deg(x+2*a,y+2*b)<2);if(!o.length)break;open(x,y,...pick(e.length?e:o))}
  for(const[x,y]of shuf(cells).slice(0,cells.length*.05|0)){const o=DIRS.filter(([a,b])=>can(x,y,a,b)&&!G[y+b][x+a]);if(o.length)open(x,y,...pick(o))}
  /* docks: one opening each, same side left and right */
  const D=[];for(const y of[1,rows-2]){const h=R()<.5;for(const x of[1,cols-2]){G[y][x]=2;h?G[y][x+(x===1?1:-1)]=1:G[y+(y===1?1:-1)][x]=1;D.push([x,y])}}
  const ty=r0+2;G[ty][0]=G[ty][cols-1]=1; /* tunnel */
  for(let x=cx-1;x<=cx+1;x++)G[r0+2][x]=3;G[r0+1][cx]=4;
  return{cols,rows,G,D,cx,r0,ty};
}
const cell=(m,x,y)=>y<0||y>=m.rows?0:m.G[y][mod(x,m.cols)];
/* distance map to one tile */
function dmap(m,x,y,bad){const d=Array(m.cols*m.rows).fill(1e9),q=[[x,y]];d[y*m.cols+x]=0;for(let i=0;i<q.length;i++){const[a,b]=q[i],v=d[b*m.cols+a]+1;for(const[p,r]of DIRS){const u=mod(a+p,m.cols),w=b+r,c=cell(m,u,w);if((c!==1&&c!==2)||d[w*m.cols+u]<=v||bad&&bad(u,w))continue;d[w*m.cols+u]=v;q.push([u,w])}}return d}
const down=(m,d,x,y)=>{let b=null,v=d[y*m.cols+x];for(const[p,r]of DIRS){const u=mod(x+p,m.cols),w=y+r;if(w<0||w>=m.rows)continue;const e=d[w*m.cols+u];if(e<v){v=e;b=[p,r]}}return b};

/* ---------- the game ---------- */
const D={id:'cache',n:'Cache Cleaner',cat:'Action',clear:true,manual:true,free:true,hold:true,after(){},pre:150,pad:['left','up','down','right'],
 d:'Sauge das Labyrinth leer, hol dir die richtige Antwort und jage die Malware.',
 h:'Steuere Bit mit den Pfeiltasten oder WASD, mit einem Klick auf das Ziel oder durch Wischen. Sauge alle Daten auf und fahre in das Dock mit der richtigen Antwort. Danach flieht die Malware und du kannst sie aufsaugen. Tasten 1 bis 4: Bit fährt selbst zu Dock A bis D.',
 init(g){g.s={lv:0,m:null,ph:'go',pt:0,fx:[],fl:[],ban:null,bub:null,bt:4,mob:[],lt:0};g.lives=4},
 begin(g){g.s.lt=g.t;level(g,g.demo?ri(3):0)},
 swap(g){if(g.s.q&&!g.res)g.next()},
 ask(g){const s=g.s;s.q=true;s.skip=cell(s.m,s.p.x,s.p.y)===2?s.p.y*s.m.cols+s.p.x:-1;s.route=null;if(!g.demo)beep(880,.12,'sine',.05)},
 raw(g,k){const d=DK[KEY[k]||k.replace('arrow','')];if(d)want(g,d);return false},
 num(g,n){const s=g.s;if(s.m&&g.opts[n])route(g,...s.m.D[n])},
 step(g,raw0){const s=g.s;if(g.over||!s.m)return;const rd=clamp(g.t-s.lt,0,.05);s.lt=g.t;tick(g,raw0,rd)},
 draw(g){paint1(g)}};
game(D);
/* fingers and mouse: a swipe steers, a click or tap sends Bit there (own handling, so that it also works right after an answer) */
let dn=null;
cv.addEventListener('pointerdown',e=>{dn=ME.def===D&&live()?pos(e):null});
cv.addEventListener('pointermove',e=>{if(!dn||ME.def!==D||!live())return;const[x,y]=pos(e),a=x-dn[0],b=y-dn[1];if(Math.hypot(a,b)>26){want(ME.g,Math.abs(a)>Math.abs(b)?[Math.sign(a),0]:[0,Math.sign(b)]);dn=[x,y];dn.sw=1}});
cv.addEventListener('pointerup',e=>{const o=dn;dn=null;if(!o||o.sw||ME.def!==D||!live())return;const s=ME.g.s,m=s.m,[x,y]=pos(e);let b=null,bd=2.2;const u=(x-s.ox)/s.z-.5,v=(y-s.oy)/s.z-.5;for(let r=0;r<m.rows;r++)for(let c=0;c<m.cols;c++)if(m.G[r][c]===1||m.G[r][c]===2){const d=dist(c,r,u,v);if(d<bd){bd=d;b=[c,r]}}if(b)route(ME.g,...b)});

$('pad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b&&ME.def===D&&live()&&DK[b.dataset.k])want(ME.g,DK[b.dataset.k])});

function want(g,d){const s=g.s;s.want=d;s.wt=g.t;s.route=null}
function route(g,x,y){const s=g.s;if(!s.m)return;s.route=dmap(s.m,x,y);s.want=null;s.goal=[x,y]}
const ban=(g,t,c='#fff',l=1.7)=>g.s.ban={t,c,l,m:l};
const yell=(g,k,f)=>{const s=g.s;if(s.bt>0&&!f)return;s.bub={t:pick(SAY[k]),l:1.9};s.bt=9};
const float=(g,x,y,t,c='#ffe28a',z=21)=>g.s.fl.push({x,y,t,c,z,l:1});
const at2=(s,o)=>[s.ox+(o.x+o.dx*o.p+.5)*s.z,s.oy+(o.y+o.dy*o.p+.5)*s.z];

function level(g,n){const s=g.s,{W,H}=g,wide=W>700,L=LV[n];s.lv=n;s.wide=wide;
  const top=wide?42:72,bot=42,h=H-top-bot;let best=null;
  for(const c of[13,17,21,25])for(const r of wide?[11]:[11,13,15,17]){const z=Math.min((W-8)/c,h/r),a=z*z*c*r*(z<30?.6:1);if(!best||a>best.a)best={a,c,r,z}}
  const m=s.m=maze(best.c,best.r);s.z=best.z;s.ox=(W-m.cols*s.z)/2;s.oy=top+(h-m.rows*s.z)/2;s.top=top;
  s.home=[m.cx,m.r0+4];s.dust=new Set();for(let y=0;y<m.rows;y++)for(let x=0;x<m.cols;x++)if(m.G[y][x]===1&&!(x===m.cx&&y===m.r0+4)&&x&&x<m.cols-1)s.dust.add(y*m.cols+x);
  s.all=s.dust.size;s.wd=0;s.q=false;s.qt=g.demo?.1:2.6;s.turbo=0;s.surge=0;s.cof=0;s.ice=0;s.mag=0;s.item=null;s.it=9;s.chain=0;s.safe=0;s.hint=0;g.res=null;
  s.mob=MOB.slice(0,L.m).map((k,i)=>({...k,i}));reset(g);s.wall=walls(s,L);
  s.ph='go';s.pt=g.demo?.1:1.5;ban(g,'Level '+(n+1)+': '+L.n,'#ffe28a',1.7);
  if(!g.demo)tell(g,'Level '+(n+1)+' von 3 · '+L.n,'Sauge alle Daten auf und gib '+NEED+' richtige Antworten. Gleich kommt die erste Frage.')}
function reset(g){const s=g.s,m=s.m;s.p={x:s.home[0],y:s.home[1],dx:0,dy:0,p:0,f:[1,0]};s.want=null;s.route=null;s.safe=1.2;
  s.mob.forEach((o,i)=>{Object.assign(o,{x:m.cx+[0,-1,1,0,-1][i],y:m.r0+2,dx:0,dy:0,p:0,st:'pen',w:.4+i*2.4,tr:[]});if(!i)Object.assign(o,{y:m.r0,st:'run',dx:R()<.5?1:-1})})}

/* one mover: goes from tile to tile, dir(o) picks the way at every tile centre */
function go1(s,o,d,dir,onTile){const m=s.m;let guard=6;while(d>0&&guard--){if(!o.dx&&!o.dy||o.p===0){const n=dir(o);if(!n){o.dx=o.dy=0;return}[o.dx,o.dy]=n}
  const k=Math.min(d,1-o.p);o.p+=k;d-=k;if(o.p>.9999){o.x=mod(o.x+o.dx,m.cols);o.y+=o.dy;o.p=0;onTile&&onTile(o)}}}
const pOk=(m,x,y)=>{const c=cell(m,x,y);return c===1||c===2};
function steer(g,o){const s=g.s,m=s.m,w=s.want,held=d=>Object.keys(DK).some(k=>g.keys[k]&&DK[k][0]===d[0]&&DK[k][1]===d[1]);
  if(g.demo||s.bot)return bot(g,o);
  if(s.route){const n=down(m,s.route,o.x,o.y);if(!n)s.route=null;return n}
  for(const k in DK)if(g.keys[k]&&!w&&!held([o.dx,o.dy])&&pOk(m,o.x+DK[k][0],o.y+DK[k][1]))return DK[k];
  /* Bit stops in front of a dock unless the key is held or pressed again: no answers by accident */
  const okk=d=>pOk(m,o.x+d[0],o.y+d[1])&&(cell(m,o.x+d[0],o.y+d[1])!==2||held(d)||w===d&&g.t-s.wt<.6);
  if(w&&okk(w)){if(w[0]!==o.dx||w[1]!==o.dy||g.t-s.wt>.6)s.want=null;return w}
  return(o.dx||o.dy)&&okk([o.dx,o.dy])?[o.dx,o.dy]:null}
/* plays by itself in the arcade hall */
function bot(g,o){const s=g.s,m=s.m,near=(x,y,r)=>s.turbo<=0&&s.ice<=0&&s.mob.some(q=>q.st==='run'&&Math.abs(q.x-x)+Math.abs(q.y-y)<r&&!(x===o.x&&y===o.y)),inD=cell(m,o.x,o.y)===2;let t=null;
  if(s.q&&!g.res&&g.read<=0){const c=s.botAns===undefined?g.ok:s.botAns,[a,b]=m.D[c];if(!(inD&&o.x===a&&o.y===b))t=[a,b]}
  if(!t&&s.turbo>1.2){const q=s.mob.filter(q=>q.st==='run');if(q.length){const e=dmap(m,o.x,o.y);q.sort((a,b)=>e[a.y*m.cols+a.x]-e[b.y*m.cols+b.x]);if(e[q[0].y*m.cols+q[0].x]<9)t=[q[0].x,q[0].y]}}
  const blk=(x,y)=>near(x,y,3)||cell(m,x,y)===2&&!(t&&t[0]===x&&t[1]===y)&&!(x===o.x&&y===o.y);
  if(!t){const e=dmap(m,o.x,o.y,blk);let v=1e9;for(const k of s.dust)if(e[k]<v){v=e[k];t=[k%m.cols,k/m.cols|0]}}
  let n=t&&down(m,dmap(m,t[0],t[1],(x,y)=>blk(x,y)),o.x,o.y);
  if(!n){let v=-1;for(const d of DIRS){const x=mod(o.x+d[0],m.cols),y=o.y+d[1];if(cell(m,x,y)!==1)continue;const e=Math.min(9,...s.mob.filter(q=>q.st==='run').map(q=>dist(q.x+q.dx,q.y+q.dy,x,y)))+R()*.3;if(e>v){v=e;n=d}}}
  return n}
function hunt(g,o){const s=g.s,m=s.m,p=s.p;
  if(o.st==='out'){if(cell(m,o.x,o.y)===1){o.st='run'}else return o.x!==m.cx?[Math.sign(m.cx-o.x),0]:[0,-1]}
  const op=DIRS.filter(([a,b])=>cell(m,o.x+a,o.y+b)===1),fw=op.filter(([a,b])=>a!==-o.dx||b!==-o.dy),l=fw.length?fw:op;if(!l.length)return null;if(l.length===1)return l[0];
  const far=dist(o.x,o.y,p.x,p.y),hid=cell(m,p.x,p.y)===2,cyc=(s.age||0)%17;let t=[p.x,p.y],q=.1;
  if(s.turbo>0){q=.25}
  else if(hid||cyc<4||o.k==='spam')return pick(l);
  else if(o.k==='worm')t=[p.x+p.f[0]*4,p.y+p.f[1]*4];
  else if(o.k==='phish'&&far<5)q=.75;
  if(R()<q)return pick(l);
  const v=([a,b])=>dist(o.x+a,o.y+b,...t)*(s.turbo>0?-1:1);return l.reduce((a,b)=>v(b)<v(a)?b:a)}

function eat(g,o){const s=g.s,m=s.m,r=s.mag>0?2.3:0;let n=0;
  const take=k=>{if(!s.dust.delete(k))return;n++;if(!calm&&s.fx.length<90){const x=k%m.cols,y=k/m.cols|0;s.fx.push({k:'d',x:s.ox+(x+.5)*s.z,y:s.oy+(y+.5)*s.z,l:.22,m:.22})}};
  take(o.y*m.cols+o.x);if(r)for(let y=Math.ceil(o.y-r);y<=o.y+r;y++)for(let x=Math.ceil(o.x-r);x<=o.x+r;x++)if(x>=0&&x<m.cols&&y>=0&&y<m.rows&&dist(x,y,o.x,o.y)<=r)take(y*m.cols+x);
  if(n){g.score+=10*n;if(!g.demo){s.bp=!s.bp;beep(s.bp?230:290,.045,'triangle',.035);hud(g)}if(R()<.012)yell(g,'dust');if(!s.dust.size)full(g,1)}
  if(s.item&&s.item.x===o.x&&s.item.y===o.y){const k=s.item.k;s.item=null;s.it=rf(13,19);if(k==='kaffee')s.cof=6;if(k==='patch')s.ice=4.5;if(k==='magnet')s.mag=7;if(k==='backup')g.lives=Math.min(5,g.lives+1);ban(g,ITEM[k].n,ITEM[k].c,1.3);if(!g.demo)[660,880,1100].forEach((f,i)=>beep(f,.1,'triangle',.05,i*.06))}
  if(cell(m,o.x,o.y)===2){const k=o.y*m.cols+o.x;if(s.q&&!g.res&&k!==s.skip){const i=m.D.findIndex(d=>d[0]===o.x&&d[1]===o.y);if(g.opts[i])choose(g,i)}}}
function choose(g,i){const s=g.s,w=g.w,[x,y]=at2(s,s.p);g.lock=0;g.answer(i,300);s.q=false;s.route=null;s.want=null;
  if(g.res.good){s.wd++;s.turbo=LV[s.lv].turbo;s.t0=s.turbo;s.chain=0;s.surge=0;s.qt=s.dust.size?s.turbo:2.2;g.pop(x,y,COL[i],26);yell(g,'good',1);for(const o of s.mob)if(o.st==='run'&&o.p>0)flip(s,o);if(s.wd===NEED)full(g)}
  else{s.surge=5;s.safe=2;s.qt=3.2;yell(g,'bad',1);if(!g.queue.includes(w))g.queue.splice(2,0,w)}}
const flip=(s,o)=>{o.x=mod(o.x+o.dx,s.m.cols);o.y+=o.dy;o.dx=-o.dx;o.dy=-o.dy;o.p=1-o.p};
/* level done? otherwise say what is still missing */
function full(g,byDust){const s=g.s,L=LV[s.lv];if(s.ph!=='play')return;if(!s.dust.size&&s.wd>=NEED){s.ph='clear';s.pt=2.6;s.q=false;s.turbo=0;const b=500*(s.lv+1);g.score+=b;if(!g.demo){hud(g);[523,659,784,1047].forEach((f,i)=>beep(f,.18,'triangle',.08,i*.1))}ban(g,'Cache cleared! +'+b,'#7dffb0',2.5);for(const o of s.mob)if(o.st==='run')g.pop(...at2(s,o),o.c,10);s.mob.forEach(o=>o.st='gone');return}
  if(byDust){const n=NEED-s.wd;ban(g,'Alles sauber! Noch '+n+(n===1?' richtige Antwort':' richtige Antworten'),'#ffe28a',2.2);if(!s.q&&!g.res)s.qt=Math.min(s.qt,.6);else if(!s.q)s.qt=Math.min(s.qt,2.2)}
  else ban(g,'Wörter geschafft! Sauge den Rest auf','#ffe28a',2.2)}
function crash(g){const s=g.s,[x,y]=at2(s,s.p);g.lives--;s.ph='dead';s.pt=1.3;s.route=null;g.shake=.3;g.pop(x,y,'#ff8f8f',26);yell(g,'hit',1);if(!g.demo){sBad();hud(g)}else g.lives=4}

function tick(g,dt,rd){const s=g.s,m=s.m,L=LV[s.lv],p=s.p;
  if(s.ban&&(s.ban.l-=rd)<=0)s.ban=null;if(s.bub&&(s.bub.l-=rd)<=0)s.bub=null;s.bt-=rd;
  for(const f of s.fx)f.l-=rd;s.fx=s.fx.filter(f=>f.l>0);for(const f of s.fl){f.l-=rd;f.y-=rd*34}s.fl=s.fl.filter(f=>f.l>0);
  s.pt-=rd;
  if(s.ph==='go'){if(s.pt<=0)s.ph='play';return}
  if(s.ph==='dead'){if(s.pt<=0){if(g.lives<=0)return g.finish(false,'Der Cache ist noch nicht sauber. Neuer Versuch?');reset(g);s.surge=0;s.turbo=0;if(!s.q)s.qt=Math.min(s.qt,1.5);s.ph='go';s.pt=.7}return}
  if(s.ph==='clear'){if(s.pt<=0){if(s.lv>=2&&!g.demo)return g.finish(true,'Alle Caches sind sauber!');level(g,(s.lv+1)%3)}return}
  s.age=(s.age||0)+dt;for(const k of['turbo','surge','cof','ice','mag','safe'])s[k]=Math.max(0,s[k]-dt);
  if(!s.q&&(s.qt-=dt)<=0)g.next();
  if(s.item){if((s.item.l-=dt)<=0){s.item=null;s.it=rf(9,14)}}else if((s.it-=dt)<=0){const f=[];for(let y=0;y<m.rows;y++)for(let x=2;x<m.cols-2;x++)if(m.G[y][x]===1&&dist(x,y,p.x,p.y)>4)f.push([x,y]);const[x,y]=pick(f);s.item={x,y,l:12,k:g.lives<3&&R()<.6?'backup':pick(['kaffee','patch','magnet'])}}
  /* turning round is possible at any moment */
  const w=s.want||(()=>{for(const k in DK)if(g.keys[k]&&DK[k][0]===-p.dx&&DK[k][1]===-p.dy)return DK[k]})();if(!s.route&&w&&p.p>0&&w[0]===-p.dx&&w[1]===-p.dy&&!(g.keys.left&&g.keys.right)&&!(g.keys.up&&g.keys.down)){flip(s,p);if(s.want)s.want=null}
  if(s.route&&p.p>0){const a=s.route[p.y*m.cols+p.x]+p.p,b=s.route[(p.y+p.dy)*m.cols+mod(p.x+p.dx,m.cols)]+1-p.p;if(a<b-1e-6)flip(s,p)}
  go1(s,p,SPEED*(s.cof>0?1.35:1)*(s.turbo>0?1.08:1)*dt,o=>steer(g,o),o=>eat(g,o));if(p.dx||p.dy)p.f=[p.dx,p.dy];if(s.ph!=='play')return;
  const v=L.sp*[.84,1,1.08][store.diff]*(s.turbo>0?.6:s.surge>0?1.22:1)*(g.demo?.9:1);
  for(const o of s.mob){if(o.st==='pen'){o.w-=dt;if(o.w<=0)o.st='out';continue}if(s.ice<=0)go1(s,o,v*(o.k==='ransom'?.9:1)*(o.st==='out'?.7:1)*dt,q=>hunt(g,q));
   if(o.k==='worm'){const c=[o.x+o.dx*o.p,o.y+o.dy*o.p],t=o.tr[0];if(!t||dist(...t,...c)>.13){o.tr.unshift(c);o.tr.length=Math.min(o.tr.length,8)}}
   const X=p.x+p.dx*p.p,Y=p.y+p.dy*p.p;if(o.st==='run'&&dist(o.x+o.dx*o.p,o.y+o.dy*o.p,X,Y)<.62&&cell(m,p.x,p.y)!==2){
    if(s.turbo>0){const n=200*2**Math.min(3,s.chain++);g.score+=n;const[x,y]=at2(s,o);g.pop(x,y,o.c,16);float(g,x,y-10,o.n+' quarantined! +'+n,'#7dffb0',20);if(!g.demo){hud(g);beep(300,.12,'triangle',.08);beep(600,.12,'triangle',.08,.08)}Object.assign(o,{x:m.cx,y:m.r0+2,dx:0,dy:0,p:0,st:'pen',w:s.turbo+2.5,tr:[]})}
    else if(s.safe<=0&&s.ice<=0){crash(g);return}}}}

/* ---------- drawing ---------- */
function walls(s,L){const m=s.m,z=s.z,q=2,c=document.createElement('canvas');c.width=m.cols*z*q;c.height=m.rows*z*q;const x=c.getContext('2d');x.scale(q,q);x.lineCap=x.lineJoin='round';
  const P=(test)=>{const h=new Path2D();for(let r=0;r<m.rows;r++)for(let k=0;k<m.cols;k++){if(!test(k,r))continue;const a=(k+.5)*z,b=(r+.5)*z;h.moveTo(a,b);h.lineTo(a+.01,b);if(k+1<m.cols&&test(k+1,r)){h.moveTo(a,b);h.lineTo(a+z,b)}if(r+1<m.rows&&test(k,r+1)){h.moveTo(a,b);h.lineTo(a,b+z)}}return h};
  const isPen=(k,r)=>Math.abs(k-m.cx)<3&&r>m.r0&&r<m.r0+4,A=P((k,r)=>!m.G[r][k]&&!isPen(k,r)),B=P((k,r)=>!m.G[r][k]&&isPen(k,r));
  for(const[h,col,ins]of[[A,L.c,L.d],[B,'#ff7d8c','#3a1420']]){x.shadowColor=col;x.shadowBlur=9*q;x.strokeStyle=col;x.lineWidth=z*.56;x.stroke(h);x.shadowBlur=0;x.strokeStyle=ins;x.lineWidth=z*.56-5;x.stroke(h);x.globalAlpha=.3;x.strokeStyle=col;x.lineWidth=1.5;x.stroke(h);x.globalAlpha=1}
  x.strokeStyle='#ff7d8c';x.lineWidth=3;x.setLineDash([4,6]);x.beginPath();x.moveTo((m.cx+.1)*z,(m.r0+1.5)*z);x.lineTo((m.cx+.9)*z,(m.r0+1.5)*z);x.stroke();return c}
const fitT=(t,x,y,z,f,w,al='center')=>{C.font=`700 ${z}px Outfit,sans-serif`;const k=C.measureText(t).width;txt(t,x,y,k>w?z*w/k:z,f,al)};
const eyes=(d,sc,x=0,y=0,r=5.2,gap=7)=>{for(const k of[-1,1]){circ(x+k*gap,y,r,'#fff');circ(x+k*gap+d[0]*r*.4,y+d[1]*r*.4,r*.5,'#17131f')}if(sc){C.strokeStyle='#17131f';C.lineWidth=2.4;C.beginPath();for(let i=0;i<=6;i++)C[i?'lineTo':'moveTo'](x-9+i*3,y+11+(i%2?2.5:-1));C.stroke()}else for(const k of[-1,1])line(x+k*(gap-5),y-r-1,x+k*(gap+5),y-r-4,'#17131f',2.8)};
/* the malware family, 40 units wide around 0,0; sc = scared */
function mobPic(o,t,sc,s){const c=sc?'#8fa6e8':o.c,dk=sc?'#4a5ea8':{trojan:'#6b4020',worm:'#357a24',phish:'#b3472a',spam:'#a82d45',ransom:'#5b34a0'}[o.k],d=[o.dx,o.dy],f=o.dx<0?-1:1,b=Math.sin(t*9+o.i*2)*1.6;
  C.save();C.translate(0,b);
  if(o.k==='trojan'){C.save();C.scale(f,1);box(-16,-4,25,15,c,3);line(-9,-3,-9,10,dk,1.8);line(-1,-3,-1,10,dk,1.8);poly([2,2,5,-17,13,-20,22,-10,20,-4,12,-6,11,4],c);poly([4,-14,-1,-9,3,-6,-1,-1,4,1],dk);poly([7,-17,9,-25,13,-19],c);line(-16,-2,-21,5,dk,4);circ(-10,13,5,dk);circ(5,13,5,dk);circ(-10,13,1.8,c);circ(5,13,1.8,c);circ(12,-13,4.2,'#fff');circ(13.4,-12.6,2.1,sc?'#17131f':'#c8102e');C.restore()}
  else if(o.k==='worm'){circ(0,0,14,dk);circ(0,-1,12.5,c);line(-5,-11,-8,-19,dk,2.6);line(5,-11,8,-19,dk,2.6);circ(-8,-19,2.8,c);circ(8,-19,2.8,c);eyes(d,sc,0,-2,4.8,6)}
  else if(o.k==='phish'){C.save();C.scale(f,1);poly([-10,0,-22,-10,-19,0,-22,10],dk);ell(0,0,16,12,c);poly([-4,-10,4,-18,7,-9],dk);C.strokeStyle='#dfe8ef';C.lineWidth=2.4;C.beginPath();C.moveTo(9,-9);C.quadraticCurveTo(20,-26,24,-10);C.lineTo(24,-3);C.arc(21,-3,3,0,Math.PI);C.stroke();circ(7,-3,4.6,'#fff');circ(8.4,-3,2.3,'#17131f');sc?ring(12,5,2.4,'#17131f',2):line(7,5,13,3,'#17131f',2.4);C.restore()}
  else if(o.k==='spam'){for(const k of[-1,1])line(k*7,10,k*(8+Math.sin(t*14)*2*k),17,dk,3.4);box(-17,-12,34,23,'#fff4ec',4);frame(-17,-12,34,23,c,3,4);C.strokeStyle=c;C.lineWidth=3;C.beginPath();C.moveTo(-16,-10);C.lineTo(0,2);C.lineTo(16,-10);C.stroke();eyes(d,sc,0,-6,4.6,6.5);if(!sc)txt('SPAM',0,7,8,dk)}
  else{C.strokeStyle='#dfe3f5';C.lineWidth=5;C.beginPath();C.arc(0,-8,9,Math.PI,0);C.stroke();box(-15,-8,30,24,dk,6);box(-15,-10,30,23,c,6);eyes(d,sc,0,-3,4.6,6.5);if(!sc){circ(0,6,2.6,'#1c0f33');box(-1.2,6,2.4,5,'#1c0f33')}}
  C.restore()}
function hero(g,x,y,k){const s=g.s,p=s.p,[a,b]=p.f,t=g.t,on=p.dx||p.dy,tb=s.turbo>0;C.save();C.translate(x,y);C.scale(k,k);
  if(tb){C.globalAlpha=.22;circ(0,0,31,'#ffd65c');C.globalAlpha=1;C.strokeStyle='#ffd65c';C.lineWidth=4;C.beginPath();C.arc(0,0,30,-Math.PI/2,-Math.PI/2+TAU*clamp(s.turbo/s.t0,0,1));C.stroke()}
  else if(s.safe>0&&s.ph!=='dead')ring(0,0,28,'#8fdcff',2.5);
  if(s.mag>0){C.globalAlpha=.4;ring(0,0,50+Math.sin(t*6)*3,'#ff7fb4',2);C.globalAlpha=1}
  /* suction in front of the nozzle */
  C.save();C.rotate(Math.atan2(b,a));if(on&&!calm){C.globalAlpha=.55;for(let i=0;i<3;i++){const v=1-(t*3+i/3)%1;line(20+v*16,(i-1)*9*(.5+v*.7),25+v*16,(i-1)*9*(.55+v*.8),'#dffbff',2)}C.globalAlpha=1}C.restore();
  C.save();C.translate(0,11);for(const q of[-1,1])at(q*15,3,t*(on?16:3)*q,()=>{for(let i=0;i<3;i++){const w=i*TAU/3;line(0,0,Math.cos(w)*7,Math.sin(w)*4,'#ffe28a',2)}});
  ell(0,4,21,10,'#01080d88');ell(0,2,20,10,'#26333f');ell(0,-1,20,10,'#e9f2f5');ell(0,-1,14,6.5,'#b9cbd3');const nx=a*17,ny=b*8-1;ell(nx,ny,a?5:9,a?8:4,'#ff7a5c');circ(-12,0,1.8,tb?'#ffd65c':'#6df0a8');C.restore();
  bit(0,-6+(on?Math.sin(t*14)*.7:0),.62,s.ph==='dead'?Math.sin(t*20):a);C.restore()}
function itemPic(k,t){C.save();C.translate(0,Math.sin(t*4)*1.5);circ(0,0,17,ITEM[k].c+'44');ring(0,0,17,ITEM[k].c,2);
  if(k==='kaffee'){box(-8,-4,13,12,'#fff',3);C.strokeStyle='#fff';C.lineWidth=2.4;C.beginPath();C.arc(6,1,3.6,-1.5,1.5);C.stroke();box(-7,-3,11,3,'#6b3f1e');line(-4,-11,-4,-7,'#fff',1.6);line(1,-11,1,-7,'#fff',1.6)}
  else if(k==='patch')at(0,0,-.7,()=>{box(-12,-5,24,10,'#f0c6a0',5);box(-4,-5,8,10,'#fff3e4');circ(-1.5,-1.5,.9,'#b98a62');circ(1.5,1.5,.9,'#b98a62')});
  else if(k==='magnet'){C.strokeStyle='#ff5f6d';C.lineWidth=6;C.lineCap='butt';C.beginPath();C.moveTo(-6.5,8);C.lineTo(-6.5,-1);C.arc(0,-1,6.5,Math.PI,0);C.lineTo(6.5,8);C.stroke();box(-9.5,5,6,5,'#fff');box(3.5,5,6,5,'#fff')}
  else{box(-8,-9,16,18,'#dfe8ef',2);box(-5,-9,10,6,'#5b7486');box(1.5,-8,2.5,4,'#dfe8ef');box(-5.5,0,11,8,'#7dffb0');line(0,1.5,0,6.5,'#0c4a2e',2);line(-2.5,4,2.5,4,'#0c4a2e',2)}C.restore()}
function paint1(g){const s=g.s,{W,H}=g,m=s.m,z=s.z,t=g.t;if(!m)return;const L=LV[s.lv],k=z/40;sky(g,...L.bg);
  C.save();C.beginPath();C.rect(s.ox,s.oy,m.cols*z,m.rows*z);C.clip();box(s.ox,s.oy,m.cols*z,m.rows*z,'#02080c');
  m.D.forEach(([x,y],i)=>{const a=s.ox+(x+.5)*z,b=s.oy+(y+.5)*z,on=(s.q||g.res)&&g.opts[i];C.globalAlpha=on?.42:.14;circ(a,b,z*(on&&!g.res?.66+Math.sin(t*4)*.05:.6),COL[i]);C.globalAlpha=1});
  C.drawImage(s.wall,s.ox,s.oy,m.cols*z,m.rows*z);
  fitT('QUARANTINE',s.ox+(m.cx+.5)*z,s.oy+(m.r0+3.5)*z,Math.max(9,z*.29),'#ffb3bc',z*4.4);
  /* data dust: little zeros and ones */
  C.font=`700 ${z*.36}px "IBM Plex Mono",monospace`;C.textAlign='center';C.textBaseline='middle';C.fillStyle='#ffeab0';for(const d of s.dust){const x=d%m.cols,y=d/m.cols|0;C.fillText((x*7+y*3)%5<2?'1':'0',s.ox+(x+.5)*z,s.oy+(y+.53)*z)}
  const[hx,hy]=at2(s,s.p);for(const f of s.fx){const u=1-f.l/f.m;circ(f.x+(hx-f.x)*u,f.y+(hy-f.y)*u,3.4*(1-u)+1,'#ffeab0')}
  m.D.forEach(([x,y],i)=>{const a=s.ox+(x+.5)*z,b=s.oy+(y+.5)*z;if((s.q||g.res)&&g.opts[i])badge(g,a,b,z*.42,i);else{C.globalAlpha=.3;txt(LET[i],a,b+1,z*.5,COL[i]);C.globalAlpha=1}});
  if(s.item){C.save();C.translate(s.ox+(s.item.x+.5)*z,s.oy+(s.item.y+.5)*z);C.scale(k,k);if(s.item.l<3)C.globalAlpha=.45+.35*Math.sin(t*5);itemPic(s.item.k,t);C.restore()}
  for(const o of s.mob){if(o.st==='gone')continue;const sc=s.turbo>0&&o.st==='run',[x,y]=at2(s,o),K=k*(o.st==='pen'?.8:1);
   if(o.k==='worm')for(let i=o.tr.length-1;i>1;i-=2)circ(s.ox+(o.tr[i][0]+.5)*z,s.oy+(o.tr[i][1]+.5)*z,(12-i*.9)*k,sc?(i%4?'#8fa6e8':'#6f86cf'):i%4?'#6fd04f':'#4fa836');
   if(s.surge>0&&o.st==='run'){C.globalAlpha=.3;circ(x,y,z*.62,'#ff4d5e');C.globalAlpha=1}
   for(const q of x>s.ox+(m.cols-1)*z+1?[0,-m.cols*z]:x<s.ox+z*.5-1?[0,m.cols*z]:[0]){C.save();C.translate(x+q,y);C.scale(K,K);mobPic(o,t,sc,s);if(s.ice>0){C.globalAlpha=.5;box(-20,-21,40,40,'#bfeaff',7);C.globalAlpha=1}C.restore()}}
  for(const q of hx>s.ox+(m.cols-1)*z+1?[0,-m.cols*z]:hx<s.ox+z*.5-1?[0,m.cols*z]:[0])hero(g,hx+q,hy,k*(s.ph==='dead'?clamp(s.pt/1.3,.2,1):1));
  C.restore();
  labels(g);
  for(const f of s.fl){C.globalAlpha=Math.min(1,f.l*3);C.font=`700 ${f.z}px Outfit,sans-serif`;const w=C.measureText(f.t).width+18,x=clamp(f.x,w/2+4,W-w/2-4);box(x-w/2,f.y-15,w,30,'#04101ad9',10);txt(f.t,x,f.y+1,f.z,f.c);C.globalAlpha=1}
  if(s.bub&&!s.fl.length){const b=s.bub;C.font='700 16px Outfit,sans-serif';const w=C.measureText(b.t).width+22,x=clamp(hx,w/2+6,W-w/2-6),up=hy-s.top>70,y=up?hy-z*1.15:hy+z*1.15;C.globalAlpha=Math.min(1,b.l*3);box(x-w/2,y-15,w,30,'#fffdf5',12);poly(up?[hx-6,y+14,hx+6,y+14,hx,y+23]:[hx-6,y-14,hx+6,y-14,hx,y-23],'#fffdf5');txt(b.t,x,y+1,16,'#12303f');C.globalAlpha=1}
  if(s.ban&&!g.demo){const b=s.ban,e=Math.min(1,(b.m-b.l)*7);C.globalAlpha=Math.min(1,b.l*3);let f=Math.min(38,W/15);C.font=`700 ${f}px Outfit,sans-serif`;const mw=C.measureText(b.t).width;if(mw>W-60)f*=(W-60)/mw;const w=Math.min(mw,W-60)+40;box(W/2-w/2,H*.3-32,w,64,'#04101ae6',18);frame(W/2-w/2,H*.3-32,w,64,b.c,2.5,18);txt(b.t,W/2,H*.3+2,f*(1.12-.12*e),b.c);C.globalAlpha=1}}
/* the answers stand next to their docks; question, level, dust, words and lives in between */
function labels(g){const s=g.s,{W,H}=g,wide=s.wide,side=store.mode==='en'&&!g.demo?'de':'en',lw=wide?W*.33:W*.47,ly=[s.top-36,H-36];
  if(s.q||g.res)g.opts.forEach((o,i)=>{const r=i%2,x=r?W-lw-11:11,y=ly[i>>1],ok=g.res&&i===g.ok,no=g.res&&!g.res.good&&i===g.res.i;C.globalAlpha=g.res&&!ok&&!no?.4:1;box(x,y,lw,30,ok?'#0c4a2e':no?'#4a1d26':'#0b1822',9);frame(x,y,lw,30,ok?'#7dffb0':no?'#ff6b6b':COL[i],2,9);const cx=r?x+lw-16:x+16;circ(cx,y+15,11,COL[i]);txt(LET[i],cx,y+16,15,'#10202b');fitT(o[side],r?x+lw-33:x+33,y+16,wide?19:18,'#fff',lw-42,r?'right':'left');C.globalAlpha=1});
  const heart=(x,y)=>{C.fillStyle='#ff6b7e';C.beginPath();C.moveTo(x,y+6);C.bezierCurveTo(x-13,y-3,x-6,y-11,x,y-4);C.bezierCurveTo(x+6,y-11,x+13,y-3,x,y+6);C.fill()};
  const pct=s.all?Math.floor((1-s.dust.size/s.all)*100):0,stat=(x,y,w)=>{const a=w*.4,c=x+a+14;box(x,y-7,a,14,'#1b2c38',7);if(pct)box(x,y-7,Math.max(12,a*pct/100),14,LV[s.lv].c,7);txt(pct+' %',x+a/2,y+1,12,'#fff');for(let i=0;i<NEED;i++){circ(c+7+i*17,y,6.5,i<s.wd?'#7dffb0':'#1b2c38');if(i<s.wd){line(c+4+i*17,y,c+6+i*17,y+2.5,'#0c4a2e',2);line(c+6+i*17,y+2.5,c+10+i*17,y-2.5,'#0c4a2e',2)}}
   for(let i=0;i<g.lives;i++)heart(x+w-8-i*17,y+1)};
  if(wide){const cw=W*.32-24,x=W/2-cw/2;if(!g.demo){if(s.q&&(store.mode==='de'||store.mode==='en')){box(x,ly[0],cw,30,'#ffe28a',9);fitT(store.mode==='en'?g.w.en:g.w.de,W/2,ly[0]+16,19,'#1c1503',cw-16)}else fitT(s.q?'Lies die Frage und wähle ein Dock':'Level '+(s.lv+1)+': '+LV[s.lv].n,W/2,ly[0]+16,18,'#ffe28a',cw)}else fitT('Clear the '+LV[s.lv].e+'!',W/2,ly[0]+16,18,'#ffe28a',cw);stat(x,ly[1]+15,cw)}
  else{fitT('Level '+(s.lv+1),14,20,17,'#ffe28a',70,'left');stat(90,19,W-104)}}
}
