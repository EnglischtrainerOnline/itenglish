/* Tech Term Cards: rules of both card games. Runs only on the computer that opened the table.
   view(pid) is the only way out: it holds the hand of that one player and only the NUMBER of cards of all others.
   No network, no page access; also runs in Node for tests. */
(function(root){
"use strict";
const C=root.crypto||require('crypto').webcrypto;
const ri=n=>{const b=new Uint32Array(1);C.getRandomValues(b);return b[0]%n};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>{const b=new Uint8Array(8);C.getRandomValues(b);return[...b].map(x=>x.toString(16).padStart(2,'0')).join('')};
/* wrong answers must not be close to the right one (same method as in Tech Term Hoops) */
const stems=x=>(x.toLowerCase().match(/[a-zäöüß]{4,}/g)||[]).map(w=>w.slice(0,5));
const share=(a,b)=>{const s=stems(b);return stems(a).some(x=>s.includes(x))};
const cnt=x=>Math.min(3,x.split(/\s+/).length);
function wrong(w,side,all){
  const L=x=>x.toLowerCase(),seen=new Set([L(w.en),L(w.de)]),out=[],n=cnt(w[side]);
  const same=all.filter(c=>L(c.en)===L(w.en)).map(c=>c.de),also=all.filter(c=>L(c.de)===L(w.de)).map(c=>c.en);
  const add=(l,strict)=>{for(const c of l){if(out.length===3)return;const e=L(c.en),d=L(c.de);
    if(c===w||seen.has(e)||seen.has(d)||same.includes(c.de)||also.includes(c.en))continue;
    if(strict&&(share(c.en,w.en)||share(c.de,w.de)||L(w.def||'').includes(e)))continue;
    seen.add(e);seen.add(d);out.push(c)}};
  const topic=shuf(all.filter(c=>c.ci===w.ci&&c.s===w.s)),fit=l=>l.filter(c=>cnt(c[side])===n),a=shuf(all);
  add(fit(topic),1);add(topic,1);add(fit(a),1);add(a,1);add(a,0);return out}
const ACT=['fw','rb','dl'],BOTS=['Byte','Kernel','Pixel','Router','Cookie','Cache','Token'];
const DEF={game:'last',mode:'en',q:'all',time:60,talk:true,hand:5};
class Table{
  constructor(o){this.opts={...DEF};this.players=[];this.G=null;this.words=[];this.all=[];this.rev=1;this.paused=0;this.onchange=()=>{};this.now=()=>Date.now();Object.assign(this,o||{})}
  bump(){this.rev++;this.onchange()}
  P(id){return this.players.find(p=>p.id===id)}
  join(nick,o={}){
    const act=this.players.filter(p=>!p.left);if(act.length>=8)return null;
    nick=String(nick||'').replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim().slice(0,14)||'Gast';
    let n=nick,k=2;while(act.some(p=>p.nick.toLowerCase()===n.toLowerCase()))n=nick.slice(0,12)+' '+k++;
    const p={id:uid(),nick:n,bot:false,on:true,pts:0,wins:0,...o};this.players.push(p);this.bump();return p}
  addBot(){const f=BOTS.filter(n=>!this.players.some(p=>p.nick===n));return this.join(f[0]||'Bot',{bot:true})}
  leave(id){const p=this.P(id);if(!p)return;const G=this.G;if(G&&G.phase!=='end'&&G.order.includes(id)){p.left=true;p.on=false;G.botAt=0}else this.players=this.players.filter(x=>x!==p);
    if(G&&G.phase!=='end'&&!G.order.some(i=>{const q=this.P(i);return q&&!q.left&&!q.bot}))this.G=null;this.clean();this.bump()}
  clean(){if(!this.G)this.players=this.players.filter(p=>!p.left)}
  online(id,on){const p=this.P(id);if(!p||p.on===on||p.left)return;p.on=on;p.offAt=this.now();this.bump()}
  auto(id){const p=this.P(id);return !p||p.bot||p.left||(!p.on&&this.now()-p.offAt>15000)}
  setWords(words,all){this.words=words;this.all=all;const G=this.G;if(G&&G.t==='last'&&G.phase!=='end'){const keep=[G.top.id,G.ask&&G.ask.card.id],nw=this.pick(G.cards.length);G.cards.forEach((c,i)=>{if(!keep.includes(c.id))c.w=nw[i]});this.log('set')}this.bump()}
  /* n words without doubles; if the topic is small, the list starts again */
  pick(n,uniq){const out=[],s=new Set();for(const w of uniq?[...shuf(this.words),...shuf(this.all)]:shuf(this.words)){const a=w.en.toLowerCase(),b='='+w.de.toLowerCase();if(s.has(a)||s.has(b))continue;s.add(a);s.add(b);out.push(w);if(out.length===n)return out}
    if(uniq)return out;const base=out.slice();while(out.length<n&&base.length)out.push(...shuf(base));return out.slice(0,n)}
  side(){return this.opts.mode==='en'?'en':'de'}
  log(t,x={}){const G=this.G;if(!G)return;G.log.push({n:++G.ln,t,...x});if(G.log.length>14)G.log.shift()}
  start(){
    this.G=null;this.clean();if(this.players.length<2||this.words.length<8)return false;this.paused=0;
    const order=shuf(this.players.map(p=>p.id)),G=this.G={t:this.opts.game,order,ti:0,dir:1,log:[],ln:0,hands:{},stat:{},seen:[],note:{},phase:'turn',no:(this.no=(this.no||0)+1)};
    order.forEach(i=>{G.stat[i]=[];G.hands[i]=[]});
    if(G.t==='last'){
      const f=[];for(let c=0;c<4;c++){f.push([c,'0']);for(let r=0;r<2;r++){for(let k=1;k<10;k++)f.push([c,''+k]);ACT.forEach(a=>f.push([c,a]))}}
      for(let i=0;i<4;i++)f.push([4,'wc'],[4,'dd']);
      const w=this.pick(f.length);G.cards=shuf(f).map(([c,k],i)=>({id:uid(),c,k,w:w[i]}));G.pile=G.cards.slice();G.disc=[];
      for(let r=0;r<this.opts.hand;r++)order.forEach(i=>G.hands[i].push(G.pile.pop()));
      const t=G.pile.findIndex(c=>/^\d$/.test(c.k));G.top=G.pile.splice(t,1)[0];G.col=G.top.c;G.said={};G.open=null;
    }else{
      const n=order.length,h=Math.min(n>5?4:n<3?6:5,Math.floor(this.pick(64,true).length*.8/n));if(h<2){this.G=null;return false}
      const want=n*h+Math.max(3,Math.round(n*h*.2)),cols=want>24?8:want>12?6:4,tot=Math.ceil(want/cols)*cols,w=this.pick(tot,true);
      G.cols=cols;order.forEach((i,k)=>{G.hands[i]=w.slice(k*h,k*h+h).map((x,j)=>({id:uid(),w:x,c:(j+k)%4}))});
      G.tab=shuf(w.map(x=>({w:x,by:null,upTo:0})));G.shown=null;G.phase='flip';G.mem={}}
    this.log('start',{p:order[0]});this.clock();this.bump();return true}
  stop(){this.G=null;this.clean();this.paused=0;this.bump()}
  pause(on){if(!!this.paused===on||!this.G)return;if(on)this.paused=this.now();else{const d=this.now()-this.paused;this.paused=0;const G=this.G;['until','botAt','openAt'].forEach(k=>{if(G[k])G[k]+=d});(G.tab||[]).forEach(c=>{if(c.upTo)c.upTo+=d})}this.bump()}
  cur(){return this.G.order[this.G.ti]}
  clock(){const G=this.G,t=this.now();G.until=this.opts.time?t+this.opts.time*1000:0;G.botAt=t+1600+ri(1600)}
  nxt(k=1){const G=this.G,n=G.order.length;return G.order[(((G.ti+G.dir*k)%n)+n)%n]}
  next(k=1){const G=this.G;if(G.phase==='end')return;const me=this.cur();if(G.open&&G.open!==me)G.open=null;G.ti=G.order.indexOf(this.nxt(k));G.phase=G.t==='last'?'turn':'flip';G.drawn=null;G.ask=null;this.clock()}
  /* ---------- Last Card ---------- */
  legal(c){const G=this.G;if(G.drawn&&G.drawn!==c.id)return false;return c.c===4||c.c===G.col||c.k===G.top.k}
  take(id,n){const G=this.G;let k=0;for(;k<n;k++){if(!G.pile.length){G.pile=shuf(G.disc);G.disc=[]}if(!G.pile.length){G.dead=(G.dead||0)+1;break}G.dead=0;G.hands[id].push(G.pile.pop())}if(k&&G.hands[id].length>1){delete G.said[id];if(G.open===id)G.open=null}return k}
  question(w){const m=this.opts.mode,s=m==='en'?'de':'en';let q=w[m==='en'?'en':'de'],k=m;
    if(m==='def'&&w.clue&&/_{3,}/.test(w.clue))q=w.clue;else if(m==='gap'&&w.sen&&w.sen.includes('{}'))q=w.sen.replace('{}','_____');else if(m!=='en')k='de';
    const o=shuf([w,...wrong(w,s,this.all.length>7?this.all:this.words)]);return{k,q,o:o.map(x=>x[s]),a:o.indexOf(w)}}
  result(id,w,ok){const G=this.G;G.last={n:++G.ln,p:id,ok,w};G.stat[id].push({w,ok});if(!G.seen.includes(w))G.seen.push(w)}
  put(id,c,col){const G=this.G,h=G.hands[id];h.splice(h.indexOf(c),1);G.disc.push(G.top);G.top=c;G.dead=0;G.col=c.c===4?col:c.c;G.ask=null;
    if(!G.seen.includes(c.w))G.seen.push(c.w);if(!G.last||G.last.w!==c.w)G.last={n:++G.ln,p:id,ok:null,w:c.w};
    this.log('play',{p:id,k:c.k,c:G.col});
    if(c.c===4&&this.opts.talk)G.talk={n:G.ln,p:id,i:ri(3),en:c.w.en,at:this.now()};
    if(h.length===1&&!G.said[id]){G.open=id;G.openAt=this.now();G.catchable=null}
    let skip=1;const v=this.nxt();
    if(c.k==='fw'){skip=2;this.log('skip',{p:v})}
    if(c.k==='rb'){G.dir*=-1;if(G.order.length===2)skip=2}
    if(c.k==='dl'||c.k==='dd'){const n=this.take(v,c.k==='dl'?2:4);skip=2;this.log('pen',{p:v,x:n})}
    if(!h.length)return this.finish(id);
    this.next(skip)}
  /* ---------- end ---------- */
  finish(id){const G=this.G;G.phase='end';G.win=id;G.open=null;G.until=0;const val=c=>G.t!=='last'?10:/^\d$/.test(c.k)?+c.k:c.c===4?50:20;
    G.gain=G.order.reduce((s,i)=>s+(i===id?0:G.hands[i].reduce((a,c)=>a+val(c),0)),0);const p=this.P(id);if(p){p.pts+=G.gain;p.wins++}this.log('win',{p:id})}
  /* ---------- actions of a player ---------- */
  act(id,m){
    const G=this.G,t=this.now();if(!G||!m||this.paused||G.phase==='end'||!G.order.includes(id))return false;
    let ok=false;const h=G.hands[id],mine=this.cur()===id;
    if(G.t==='last'){
      if(m.a==='last'){if(!G.said[id]&&(h.length===1&&G.open===id||h.length===2&&mine)){G.said[id]=true;if(G.open===id)G.open=null;this.log('last',{p:id});ok=true}}
      else if(m.a==='catch'){if(G.open&&G.open===m.p&&m.p!==id&&t-G.openAt>=2000){const v=G.open;this.take(v,2);G.open=null;this.log('catch',{p:id,v});ok=true}}
      else if(!mine)return false;
      else if(m.a==='play'&&G.phase==='turn'){const c=h.find(c=>c.id===m.c);if(c&&this.legal(c)&&(c.c<4||[0,1,2,3].includes(m.col))){ok=true;
        const q=this.opts.q;if(q==='all'||q==='act'&&!/^\d$/.test(c.k)){G.ask={card:c,col:m.col,...this.question(c.w)};G.phase='ask';this.clock();this.log('ask',{p:id})}else this.put(id,c,m.col)}}
      else if(m.a==='ans'&&G.phase==='ask'){const a=G.ask,good=m.i===a.a;ok=true;this.result(id,a.card.w,good);
        if(good)this.put(id,a.card,a.col);else{/* no penalty card from ten cards on, so nobody falls hopelessly behind */const x=h.length<10?this.take(id,1):0;this.log('miss',{p:id,x});this.next()}}
      else if(m.a==='draw'&&G.phase==='turn'&&!G.drawn){ok=true;const n=this.take(id,1);this.log('draw',{p:id});const c=h[h.length-1];if(n&&this.legal(c))G.drawn=c.id;else if(G.dead>G.order.length)this.finish(G.order.slice().sort((a,b)=>G.hands[a].length-G.hands[b].length)[0]);else this.next()}
      else if(m.a==='pass'&&G.phase==='turn'&&G.drawn){ok=true;this.next()}
    }else if(mine){
      if(m.a==='flip'&&G.phase==='flip'){const c=G.tab[m.i];if(c&&!c.by&&!(c.upTo>t)){ok=true;G.shown=m.i;G.phase='claim';this.see(m.i);this.clock()}}
      else if(m.a==='claim'&&G.phase==='claim'){ok=true;const i=G.shown,c=G.tab[i],had=h.find(x=>x.w===c.w),mc=h.find(x=>x.id===m.c);G.shown=null;
        if(mc&&mc===had){h.splice(h.indexOf(had),1);c.by=id;this.result(id,c.w,true);this.log('pair',{p:id,x:i+1});if(this.opts.talk)G.talk={n:G.ln,p:id,i:ri(3),en:c.w.en,at:t};
          if(!h.length)this.finish(id);else{G.phase='flip';this.clock()}}
        else{c.upTo=t+4000;if(had||mc){G.stat[id].push({w:(had||mc).w,ok:false});G.note[id]={n:++G.ln,had:!!had,w:(had||mc).w}}this.log(mc?'nomatch':'none',{p:id,x:i+1});this.next()}}
    }
    if(ok)this.bump();return ok}
  see(i){const G=this.G;G.order.forEach(b=>{if(this.auto(b)&&ri(10)<6)(G.mem[b]=G.mem[b]||{})[i]=1})}
  /* ---------- time and computer players ---------- */
  tick(){
    const G=this.G,t=this.now();if(!G||this.paused||G.phase==='end')return;
    if(G.tab){let c=0;G.tab.forEach(x=>{if(x.upTo&&x.upTo<=t){x.upTo=0;c=1}});if(c)this.bump()}
    if(G.open&&!G.catchable&&t-G.openAt>=2000){G.catchable=G.open;this.bump()}if(!G.open)G.catchable=null;
    const id=this.cur();
    if(this.auto(id)){if(t>=(G.botAt||0)){this.robot(id)}return}
    if(G.until&&t>=G.until+800){this.log('time',{p:id});
      if(G.phase==='ask')this.act(id,{a:'ans',i:-1});else if(G.phase==='claim')this.act(id,{a:'claim',c:null});
      else if(G.phase==='flip'){this.next();this.bump()}else{if(!G.drawn)this.act(id,{a:'draw'});if(this.G===G&&G.phase==='turn'&&this.cur()===id)this.act(id,{a:'pass'})}}}
  robot(id){
    const G=this.G,h=G.hands[id];
    if(G.t==='last'){
      if(G.open&&G.open!==id&&G.catchable&&ri(2))this.act(id,{a:'catch',p:G.open});
      if(G.phase==='ask')return this.act(id,{a:'ans',i:ri(100)<82?G.ask.a:(G.ask.a+1)%G.ask.o.length});
      const l=h.filter(c=>this.legal(c));
      if(!l.length)return this.act(id,{a:G.drawn?'pass':'draw'});
      l.sort((a,b)=>(a.c===4)-(b.c===4));const c=l[0].c===4?l[0]:l[ri(l.filter(x=>x.c<4).length)],n=[0,1,2,3].map(k=>h.filter(x=>x.c===k).length);
      if(h.length===2&&ri(10)<8)this.act(id,{a:'last'});
      return this.act(id,{a:'play',c:c.id,col:n.indexOf(Math.max(...n))})}
    if(G.phase==='claim'){const w=G.tab[G.shown].w,c=h.find(x=>x.w===w);return this.act(id,{a:'claim',c:c&&ri(100)<85?c.id:null})}
    const t=this.now(),free=G.tab.map((c,i)=>i).filter(i=>!G.tab[i].by&&!(G.tab[i].upTo>t)),m=G.mem[id]||{};if(!free.length)return;
    const know=free.filter(i=>m[i]&&h.some(x=>x.w===G.tab[i].w)),neu=free.filter(i=>!m[i]);const l=know.length?know:neu.length?neu:free;
    return this.act(id,{a:'flip',i:l[ri(l.length)]})}
  /* ---------- what one player may see ---------- */
  view(id){
    const G=this.G,t=this.paused||this.now(),W=w=>w&&{en:w.en,de:w.de,def:w.def||'',sen:w.sen||''};
    const v={rev:this.rev,me:id,opts:this.opts,topic:this.topic||'',paused:!!this.paused,players:this.players.map(p=>({id:p.id,nick:p.nick,bot:p.bot,on:p.on&&!p.left,left:!!p.left,host:!!p.host,pts:p.pts,wins:p.wins,n:G&&G.hands[p.id]?G.hands[p.id].length:null}))};
    if(!G)return v;
    const s=this.side(),mine=this.cur()===id&&G.phase!=='end',in_=G.order.includes(id);
    const card=(c,x)=>({id:c.id,c:c.c,k:c.k||'',x:c.w[s],...x});
    const g=v.g={t:G.t,no:G.no,order:G.order,turn:G.phase==='end'?null:this.cur(),dir:G.dir,phase:G.phase,left:G.until?Math.max(0,G.until-t):null,log:G.log,side:s,
      last:G.last&&{n:G.last.n,p:G.last.p,ok:G.last.ok,w:W(G.last.w)},talk:G.talk&&t-G.talk.at<60000?{n:G.talk.n,p:G.talk.p,i:G.talk.i,en:G.talk.en}:null,
      hand:in_?G.hands[id].map(c=>card(c,G.t==='last'?{ok:mine&&G.phase==='turn'&&this.legal(c)}:{ok:mine&&G.phase==='claim'})):[]};
    if(G.t==='last'){g.top={...card(G.top),en:G.top.w.en,de:G.top.w.de};g.col=G.col;g.pile=G.pile.length;g.drawn=mine?G.drawn:null;g.open=G.catchable&&G.open===G.catchable?G.open:null;g.said=!!G.said[id];g.mayLast=!G.said[id]&&(G.open===id||mine&&G.hands[id]&&G.hands[id].length===2);
      if(G.phase==='ask'&&mine)g.ask={c:G.ask.card.id,k:G.ask.k,q:G.ask.q,o:G.ask.o}}
    else{g.cols=G.cols;g.shown=G.shown;g.note=G.note[id]?{n:G.note[id].n,had:G.note[id].had,w:W(G.note[id].w)}:null;
      g.tab=G.tab.map((c,i)=>c.by?{by:c.by,en:c.w.en,de:c.w.de}:i===G.shown||c.upTo>t?{up:1,x:c.w[s==='en'?'de':'en']}:{})}
    if(G.phase==='end')g.end={win:G.win,gain:G.gain,seen:G.seen.slice(0,60).map(w=>({en:w.en,de:w.de})),mine:(G.stat[id]||[]).map(r=>({ok:r.ok,en:r.w.en,de:r.w.de}))};
    return v}
}
const X={Table,uid,ri,shuf};if(typeof module!=='undefined'&&module.exports)module.exports=X;else root.TCEngine=X;
})(typeof globalThis!=='undefined'?globalThis:this);
