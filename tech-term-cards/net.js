/* IT-Karten: connection between the players' browsers.
   There is no own server. The computer that opened the table deals; all messages travel over public relay servers (MQTT over WebSocket)
   and, if these are blocked, over a direct browser connection (WebRTC, PeerJS). The relays see only encrypted data:
   1. room key from the table code: only for the greeting   2. ECDH key per player: everything else, so classmates who know the code cannot read another player's cards either.
   Every message goes out on all open ways at once; doubles are dropped (field i). */
(function(root){
"use strict";
const TEST=root.TC_TEST||{};
const RELAYS=TEST.relays||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder(),S=crypto.subtle;
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const rid=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
/* ---- small MQTT 3.1.1 client: connect, subscribe, publish (QoS 0), ping ---- */
class Relay{
  constructor(url,topic,onmsg,onstate){Object.assign(this,{url,topic,onmsg,onstate,up:false,wait:1000,dead:false});this.open()}
  open(){if(this.dead)return;let ws;this.buf=new Uint8Array(0);try{ws=this.ws=new WebSocket(this.url,'mqtt')}catch(e){return this.retry()}ws.binaryType='arraybuffer';
    ws.onopen=()=>{const id=this.str('itengw'+rid(7));this.send(0x10,[...this.str('MQTT'),4,2,0,60,...id])};
    ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(this.buf.length+a.length);b.set(this.buf);b.set(a,this.buf.length);this.buf=b;this.parse()};
    ws.onclose=()=>{if(ws!==this.ws)return;this.set(false);this.retry()};ws.onerror=()=>{};
    clearTimeout(this.to);this.to=setTimeout(()=>{if(!this.up&&ws===this.ws)ws.close()},9000)}
  retry(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),this.wait);this.wait=Math.min(this.wait*1.7,15000)}
  set(u){if(u!==this.up){this.up=u;this.onstate()}}
  str(s){const b=enc.encode(s);return[b.length>>8,b.length&255,...b]}
  send(h,body){if(!this.ws||this.ws.readyState!==1)return;const l=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);this.ws.send(o)}
  parse(){for(;;){const b=this.buf;if(b.length<2)return;let n=0,m=1,i=1,d;do{if(i>=b.length)return;d=b[i++];n+=(d&127)*m;m*=128}while(d&128);if(b.length<i+n)return;const p=b.slice(i,i+n),t=b[0]>>4;this.buf=b.slice(i+n);
    if(t===2){if(p[1])return this.ws.close();this.wait=1000;this.send(0x82,[0,1,...this.str(this.topic),0])}
    else if(t===9){if(p[2]===128)return this.ws.close();this.set(true)}
    else if(t===3){const k=p[0]<<8|p[1];this.onmsg(p.slice(2+k+((b[0]>>1&3)?2:0)))}}}
  pub(topic,data){if(!this.up)return;const t=this.str(topic),o=new Uint8Array(t.length+data.length);o.set(t);o.set(data,t.length);this.send(0x30,o)}
  ping(){if(this.up)this.send(0xC0,[])}
  close(){this.dead=true;clearTimeout(this.rt);clearTimeout(this.to);const w=this.ws;this.ws=null;if(w)setTimeout(()=>w.close(),300)}}
/* ---- keys ---- */
async function keys(code){const b=enc.encode('itenglish-cards|'+code),k=await S.importKey('raw',b,'PBKDF2',false,['deriveKey']);
  return{base:'itengw/'+hex(await S.digest('SHA-256',enc.encode('topic|'+code+'|tech-term-cards'))).slice(0,24),
    room:await S.deriveKey({name:'PBKDF2',salt:enc.encode('tech-term-cards-1'),iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}}
const pair=()=>S.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
const pubOf=async k=>hex(await S.exportKey('raw',k.publicKey));
const shared=async(k,h)=>S.deriveKey({name:'ECDH',public:await S.importKey('raw',unhex(h),{name:'ECDH',namedCurve:'P-256'},false,[])},k.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
/* message: 1 byte kind (0 room key, 1 player key), 8 bytes connection id, 12 bytes iv, cipher text */
async function seal(key,kind,cid,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify({...o,i:rid(6)})))),b=new Uint8Array(21+c.length);b[0]=kind;b.set(unhex(cid),1);b.set(iv,9);b.set(c,21);return b}
async function unseal(key,b){try{return JSON.parse(dec.decode(await S.decrypt({name:'AES-GCM',iv:b.slice(9,21)},key,b.slice(21))))}catch(e){return null}}
const once=()=>{const s=new Set();return i=>{if(!i||s.has(i))return false;s.add(i);if(s.size>400)s.delete(s.values().next().value);return true}};
/* ---- direct way (PeerJS), loaded only when needed ---- */
let lib;const peerLib=()=>lib=lib||new Promise((ok,no)=>{const s=document.createElement('script');s.src=(root.TC_BASE||'')+'peerjs.min.js';s.onload=()=>ok(root.Peer||root.peerjs.Peer);s.onerror=()=>{lib=null;no()};document.head.append(s)});
const peer=async id=>{const P=await peerLib();return new P(id,{debug:0,...(TEST.peer||{})})};
const u8=d=>d instanceof Uint8Array?d:new Uint8Array(d);
/* ---- ticker in a worker: browsers slow down timers of background tabs, and the table's owner often has the video call in front ---- */
function ticker(fn){let w;try{w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),500)'],{type:'text/javascript'})));w.onmessage=fn;w.onerror=()=>{w.terminate();iv=setInterval(fn,500)};var iv;return()=>{w.terminate();clearInterval(iv)}}catch(e){const i=setInterval(fn,500);return()=>clearInterval(i)}}

/* ==== the computer that opened the table ==== */
class Host{
  constructor(code,on){this.code=code;this.on=on;this.ses=new Map();this.rl=[];this.fresh=once();this.ready=this.init()}
  async init(){const K=this.K=await keys(this.code);this.kp=await pair();this.pub=await pubOf(this.kp);if(this.dead)return;
    this.rl=RELAYS.map(u=>new Relay(u,K.base+'/h',b=>this.got(b),()=>this.state()));this.wire()}
  async wire(){if(this.dead)return;try{const p=this.peer=await peer(this.K.base.replace('/','-'));if(this.dead)return p.destroy();p.on('open',()=>{this.pUp=true;this.state()});
      p.on('connection',c=>{c.on('data',d=>this.got(u8(d),c))});p.on('disconnected',()=>{this.pUp=false;this.state();if(!this.dead)setTimeout(()=>{try{!this.dead&&!p.destroyed&&p.reconnect()}catch(e){}},4000)});
      p.on('error',e=>{if(/unavailable-id|network|server|socket/.test(e.type)&&!this.dead&&!this.pUp){p.destroy();clearTimeout(this.pt);this.pt=setTimeout(()=>this.wire(),20000)}})}catch(e){}}
  get up(){return this.rl.some(r=>r.up)||!!this.pUp}
  state(){this.on.state(this.up)}
  out(cid,b){this.rl.forEach(r=>r.pub(this.K.base+'/c/'+cid,b));const s=this.ses.get(cid),c=s&&s.conn;if(c&&c.open)try{c.send(b)}catch(e){}}
  got(b,conn){this.q=(this.q||Promise.resolve()).then(()=>this.handle(b,conn)).catch(()=>{})}
  async handle(b,conn){if(b.length<40)return;const cid=hex(b.slice(1,9));let s=this.ses.get(cid);
    if(b[0]===0){const m=await unseal(this.K.room,b);if(!m||m.t!=='hello'||m.cid!==cid||!this.fresh(m.i))return;
      if(!s){if(this.ses.size>60)return;s={cid,pub:m.pub,key:await shared(this.kp,m.pub),fresh:once(),pid:null};this.ses.set(cid,s)}
      if(s.pub!==m.pub)return;if(conn)s.conn=conn;this.out(cid,await seal(this.K.room,0,cid,{t:'hi',pub:this.pub}));return}
    if(!s){this.out(cid,await seal(this.K.room,0,cid,{t:'again'}));if(conn)try{conn.send(await seal(this.K.room,0,cid,{t:'again'}))}catch(e){}return}
    const m=await unseal(s.key,b);if(!m||!s.fresh(m.i))return;if(conn)s.conn=conn;s.seen=Date.now();this.on.msg(s,m)}
  async send(s,o){this.out(s.cid,await seal(s.key,1,s.cid,o))}
  drop(s){this.ses.delete(s.cid)}
  tick(){const t=Date.now();if(t-(this.pg||0)>25000){this.pg=t;this.rl.forEach(r=>r.ping())}}
  close(){this.dead=true;setTimeout(()=>{this.rl.forEach(r=>r.close());if(this.peer)this.peer.destroy()},400)}}

/* ==== a player who joins ==== */
class Guest{
  constructor(code,on){this.code=code;this.on=on;this.rl=[];this.t0=Date.now();this.ready=this.init()}
  async init(){this.K=await keys(this.code);if(!this.dead)await this.fresh()}
  async fresh(){this.key=null;this.nh=0;this.cid=rid(8);this.seen=once();this.kp=await pair();this.pub=await pubOf(this.kp);this.rl.forEach(r=>r.close());if(this.dead)return;
    this.rl=RELAYS.map(u=>new Relay(u,this.K.base+'/c/'+this.cid,b=>this.got(b),()=>{if(!this.key)this.hello()}));if(this.peer)this.wire()}
  async wire(){try{if(!this.peer||this.peer.destroyed){this.peer=await peer();await new Promise((ok,no)=>{this.peer.on('open',ok);this.peer.on('error',no);setTimeout(no,9000)})}
      if(this.dead)return this.peer.destroy();const c=this.conn=this.peer.connect(this.K.base.replace('/','-'),{serialization:'binary',reliable:true});c.on('open',()=>{if(!this.key)this.hello()});c.on('data',d=>this.got(u8(d)));c.on('close',()=>{if(this.conn===c)this.conn=null})}
    catch(e){if(this.peer){try{this.peer.destroy()}catch(x){}this.peer=null}}}
  out(b){this.rl.forEach(r=>r.pub(this.K.base+'/h',b));if(this.conn&&this.conn.open)try{this.conn.send(b)}catch(e){}}
  async hello(){this.nh=Date.now();this.out(await seal(this.K.room,0,this.cid,{t:'hello',cid:this.cid,pub:this.pub}))}
  got(b){this.q=(this.q||Promise.resolve()).then(()=>this.handle(b)).catch(()=>{})}
  async handle(b){if(b.length<40||hex(b.slice(1,9))!==this.cid)return;
    if(b[0]===0){const m=await unseal(this.K.room,b);if(!m||!this.seen(m.i))return;
      if(m.t==='hi'&&!this.key){this.key=await shared(this.kp,m.pub);this.heard=Date.now();this.on.open()}
      else if(m.t==='again'&&this.key){this.key=null;await this.fresh()}return}
    if(!this.key)return;const m=await unseal(this.key,b);if(!m||!this.seen(m.i))return;this.heard=Date.now();this.on.msg(m)}
  async send(o){if(this.key)this.out(await seal(this.key,1,this.cid,o))}
  get ok(){return !!this.key&&Date.now()-this.heard<13000}
  tick(){const t=Date.now();if(!this.cid)return;if(t-(this.pg||0)>25000){this.pg=t;this.rl.forEach(r=>r.ping())}
    if(!this.key&&this.nh&&t-this.nh>2500)this.hello();if(!this.key&&this.rl.some(r=>r.up)&&!this.nh)this.hello();
    /* no answer over the relays: try the direct way */
    if(!this.ok&&!this.conn&&t-Math.max(this.t0,this.heard||0)>6000&&t-(this.tw||0)>15000){this.tw=t;this.wire()}}
  close(){this.dead=true;setTimeout(()=>{this.rl.forEach(r=>r.close());if(this.peer)try{this.peer.destroy()}catch(e){}},400)}}
root.TCNet={Host,Guest,ticker,rid};
})(typeof globalThis!=='undefined'?globalThis:this);
