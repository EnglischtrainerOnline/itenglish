/* Chess rules and computer opponent for "Schach dem Virus" (g-chess.js). Own code, no library.
   The same file runs in the page (rules) and as a Web Worker (computer moves), so the page never stops while the virus thinks.
   Board: 0x88. Pieces 1-6 = white pawn, knight, bishop, rook, queen, king; +8 = black. Square 0 = a8, 119 = h1.
   State: {b: board, t: 0 white / 8 black to move, c: castling bits KQkq = 1 2 4 8, e: en passant square or -1, h: half-move clock}.
   Move: {f: from, t: to, p: piece, x: captured, q: promotion piece, k: 1 en passant, 2 castling, 3 double step}. */
var ChessCore=(()=>{
const N=[-33,-31,-18,-14,14,18,31,33],B=[-17,-15,15,17],Rk=[-16,-1,1,16],Q=[...B,...Rk],DIR=[0,0,N,B,Rk,Q,Q];
const VAL=[0,100,320,335,500,950,0];
const fen=s=>{const[p,t,c,e,h]=s.split(' '),b=new Int8Array(128);p.split('/').forEach((r,y)=>{let x=0;for(const k of r)if(+k)x+=+k;else{const i=' pnbrqk'.indexOf(k.toLowerCase());b[y*16+x++]=k<'a'?i:i+8}});
  return{b,t:t==='b'?8:0,c:(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0),e:!e||e==='-'?-1:(8-e[1])*16+'abcdefgh'.indexOf(e[0]),h:+h||0}};
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const copy=s=>({b:s.b.slice(),t:s.t,c:s.c,e:s.e,h:s.h});
const king=(s,t)=>s.b.indexOf(6+t);
/* is square q attacked by side t? */
function hit(s,q,t){const b=s.b,d=t?-16:16;
  for(const o of[d-1,d+1]){const i=q+o;if(!(i&0x88)&&b[i]===1+t)return true}
  for(const o of N){const i=q+o;if(!(i&0x88)&&b[i]===2+t)return true}
  for(const o of Q){const i=q+o;if(!(i&0x88)&&b[i]===6+t)return true}
  for(let n=0;n<8;n++){const o=Q[n],z=n<4?3:4;let i=q+o;while(!(i&0x88)){const p=b[i];if(p){if(p===z+t||p===5+t)return true;break}i+=o}}
  return false}
const check=s=>hit(s,king(s,s.t),s.t^8);
/* all moves without looking at the own king */
function gen(s,caps){const{b,t}=s,out=[],up=t?16:-16;
  const add=(f,to,p,x,k)=>{if((p&7)===1&&(to<8||to>111)){for(const q of caps?[5]:[5,4,3,2])out.push({f,t:to,p,x,q:q+t,k:0})}else out.push({f,t:to,p,x,q:0,k:k||0})};
  for(let f=0;f<120;f++){if(f&0x88){f+=7;continue}const p=b[f];if(!p||(p&8)!==t)continue;const z=p&7;
    if(z===1){for(const o of[up-1,up+1]){const i=f+o;if(i&0x88)continue;if(b[i]&&(b[i]&8)!==t)add(f,i,p,b[i]);else if(i===s.e&&!b[i])add(f,i,p,1+(t^8),1)}
      const i=f+up;if(!b[i]&&!(i&0x88)){if(!caps||i<8||i>111)add(f,i,p,0);if(!caps&&(f>>4)===(t?1:6)&&!b[i+up])add(f,i+up,p,0,3)}
    }else{for(const o of DIR[z]){let i=f+o;while(!(i&0x88)){const x=b[i];if(x){if((x&8)!==t)add(f,i,p,x);break}if(!caps)add(f,i,p,0);if(z===2||z===6)break;i+=o}}
      if(z===6&&!caps){const y=t?0:112,e=t^8;if(f===y+4&&!hit(s,f,e)){if(s.c&(t?4:1)&&b[y+7]===4+t&&!b[y+5]&&!b[y+6]&&!hit(s,y+5,e))add(f,y+6,p,0,2);if(s.c&(t?8:2)&&b[y]===4+t&&!b[y+1]&&!b[y+2]&&!b[y+3]&&!hit(s,y+3,e))add(f,y+2,p,0,2)}}}}
  return out}
const CM=new Uint8Array(128).fill(15);CM[0]=7;CM[4]=3;CM[7]=11;CM[112]=13;CM[116]=12;CM[119]=14;
function make(s,m){const u={c:s.c,e:s.e,h:s.h},b=s.b;b[m.f]=0;if(m.k===1)b[m.t+(s.t?-16:16)]=0;b[m.t]=m.q||m.p;
  if(m.k===2){const y=m.t&112;if((m.t&7)===6){b[y+7]=0;b[y+5]=4+s.t}else{b[y]=0;b[y+3]=4+s.t}}
  s.c&=CM[m.f]&CM[m.t];s.e=m.k===3?(m.f+m.t)/2:-1;s.h=m.x||(m.p&7)===1?0:s.h+1;s.t^=8;return u}
function undo(s,m,u){const b=s.b;s.t^=8;s.c=u.c;s.e=u.e;s.h=u.h;b[m.f]=m.p;b[m.t]=m.x;
  if(m.k===1){b[m.t]=0;b[m.t+(s.t?-16:16)]=m.x}
  if(m.k===2){const y=m.t&112;if((m.t&7)===6){b[y+5]=0;b[y+7]=4+s.t}else{b[y+3]=0;b[y]=4+s.t}}}
const ok=(s,m)=>{const u=make(s,m),r=!hit(s,king(s,s.t^8),s.t);undo(s,m,u);return r};
const legal=s=>gen(s).filter(m=>ok(s,m));
/* the en passant square only counts for repetitions when the capture is really possible */
const key=s=>s.b.join()+'|'+s.t+'|'+s.c+'|'+(s.e>=0&&legal(s).some(m=>m.k===1)?s.e:-1);
function few(s){let n=0,q=[];for(let i=0;i<120;i++){if(i&0x88)continue;const z=s.b[i]&7;if(!z||z===6)continue;if(z===1||z>3)return false;n++;q.push([z,((i>>4)+i)&1])}return n<2||q.every(([z,c])=>z===3&&c===q[0][1])}
/* '' = goes on, else mate, stale, fifty, few, three */
function end(s,keys){if(!legal(s).length)return check(s)?'mate':'stale';if(few(s))return'few';if(s.h>=100)return'fifty';if(keys){const k=keys[keys.length-1];if(keys.filter(x=>x===k).length>2)return'three'}return''}
const material=s=>{let v=0;for(let i=0;i<120;i++)if(!(i&0x88)&&s.b[i])v+=[0,1,3,3,5,9,0][s.b[i]&7]*(s.b[i]&8?-1:1);return v};

/* ---------- computer ---------- */
const mid=i=>{const x=i&7,y=i>>4;return 6-Math.abs(x-3.5)-Math.abs(y-3.5)};
const PST=[null,[],[],[],[],[],[]],KE=[];
for(let i=0;i<120;i++){if(i&0x88)continue;const x=i&7,y=i>>4,m=mid(i),adv=6-y;
  PST[1][i]=y===0||y===7?0:adv*adv*2+(x>1&&x<6?adv*4:0)+((x===3||x===4)&&y===6?-18:0)+(x===0||x===7?-4:0);
  PST[2][i]=m*9-20-(y===7?12:0);PST[3][i]=m*5-6-(y===7?10:0);PST[4][i]=(y===1?22:0)+(y===7&&(x===3||x===4)?8:0);PST[5][i]=m*2-(y<6&&y>3?0:0);
  PST[6][i]=(y===7?18:y===6?0:-22*(6-y))+(y===7&&(x===6||x===2||x===1)?22:0)-(y===7&&(x===3||x===5)?8:0);KE[i]=m*9}
function evalu(s){const b=s.b;let v=0,w=0,bl=0,wk=0,bk=0;const bi=[0,0];
  for(let i=0;i<120;i++){if(i&0x88){i+=7;continue}const p=b[i];if(!p)continue;const z=p&7;if(p&8){const j=(7-(i>>4))*16+(i&7);if(z===6)bk=i;else{v-=VAL[z]+PST[z][j];if(z>1)bl+=VAL[z]}if(z===3)bi[1]++}else{if(z===6)wk=i;else{v+=VAL[z]+PST[z][i];if(z>1)w+=VAL[z]}if(z===3)bi[0]++}}
  if(bi[0]>1)v+=30;if(bi[1]>1)v-=30;const bk2=(7-(bk>>4))*16+(bk&7);
  v+=bl>1300?PST[6][wk]:KE[wk];v-=w>1300?PST[6][bk2]:KE[bk2];
  /* bare king: drive it to the edge and come closer */
  const near=14-Math.abs((wk&7)-(bk&7))-Math.abs((wk>>4)-(bk>>4));if(!bl&&w>=500)v+=(6-mid(bk))*14+near*6;if(!w&&bl>=500)v-=(6-mid(wk))*14+near*6;
  return s.t?-v:v}
let stopAt=0,nodes=0;const STOP={};
const rank=m=>(m.x?1000+VAL[m.x&7]*10-VAL[m.p&7]:0)+(m.q?VAL[m.q&7]:0);
const tick=()=>{if(!(++nodes&1023)&&Date.now()>stopAt)throw STOP};
function quiet(s,a,z,d){tick();const e=evalu(s);if(e>=z||d<=0)return e;if(e>a)a=e;const l=gen(s,true).sort((p,q)=>rank(q)-rank(p));
  for(const m of l){const u=make(s,m);if(hit(s,king(s,s.t^8),s.t)){undo(s,m,u);continue}let v;try{v=-quiet(s,-z,-a,d-1)}finally{undo(s,m,u)}if(v>=z)return v;if(v>a)a=v}return a}
function deep(s,d,a,z,ply){tick();if(s.h>=100)return 0;const ch=check(s);if(ch&&ply<12)d++;if(d<=0)return quiet(s,a,z,6);
  let any=false;const l=gen(s).sort((p,q)=>rank(q)-rank(p));
  for(const m of l){const u=make(s,m);if(hit(s,king(s,s.t^8),s.t)){undo(s,m,u);continue}any=true;let v;try{v=-deep(s,d-1,-z,-a,ply+1)}finally{undo(s,m,u)}if(v>=z)return v;if(v>a)a=v}
  return any?a:ch?-100000+ply:0}
/* o: d depth, ms time limit, noise in centipawns, blind = chance of a move without thinking, only = allowed moves, keys = earlier positions */
function best(st,o){const s=copy(st);let l=legal(s);if(o.only)l=l.filter(m=>o.only.some(n=>n.f===m.f&&n.t===m.t&&n.q===m.q));if(l.length<2)return l[0];
  if(Math.random()<(o.blind||0))return l[Math.random()*l.length|0];
  let ord=l.map(m=>({m,v:rank(m)})).sort((a,b)=>b.v-a.v),res=ord;stopAt=Date.now()+(o.ms||800);nodes=0;
  /* noise needs exact values for every move, so the window stays open then */
  try{for(let d=1;d<=o.d;d++){const now=[];let a=-1e6;for(const{m}of ord){const u=make(s,m);let v;try{if(o.keys&&o.keys.filter(k=>k===key(s)).length>1)v=0;else v=-deep(s,d-1,-1e6,o.noise?1e6:-a,1)}finally{undo(s,m,u)}now.push({m,v});if(v>a)a=v}
    res=ord=now.sort((p,q)=>q.v-p.v);if(ord[0].v>90000)break}}catch(e){if(e!==STOP)throw e}
  if(o.noise&&res[0].v<90000)res=res.map(r=>({m:r.m,v:r.v+(Math.random()-.5)*2*o.noise})).sort((p,q)=>q.v-p.v);
  return res[0].m}
const perft=(s,d)=>{if(!d)return 1;let n=0;for(const m of legal(s)){const u=make(s,m);n+=perft(s,d-1);undo(s,m,u)}return n};
return{START,fen,copy,king,hit,check,legal,make,undo,key,end,few,material,best,perft}})();
if(typeof document==='undefined'&&typeof postMessage==='function'&&typeof importScripts==='function')onmessage=e=>{const{id,s,o}=e.data;postMessage({id,m:ChessCore.best(s,o)})};
if(typeof module!=='undefined')module.exports=ChessCore;
