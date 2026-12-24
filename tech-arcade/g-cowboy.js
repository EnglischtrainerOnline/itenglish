/* Asteroiden-Cowboys: a cowboy crew on the turning Earth shoots asteroids out of the sky.
   Ten waves. Each wave: ride to a new region, asteroid shower, then one question (four lettered asteroids).
   Waves 5 and 10 are bosses: a right answer breaks the shield. All drawing is code, no pictures.
   Settings: store.cow.q = how often questions come (0 often, 1 normal, 2 rarely). */
{
const LAND=['Wilder Westen','Großstadt','Alpen','Antarktis','Vulkaninsel'];
const GROUND=['#c9793f','#5d7282','#5f9a55','#dcecf5','#3f8a5a'],UNDER=['#7d3f22','#2f3f4d','#2f5a3a','#7fa9c4','#1f4a38'];
const SHOW=[9,18,40],WAVES=10;
const CREW=[
 {n:'Tex',at:-.09,hat:'#8a5a33',band:'#3b2414',shirt:'#c8402f',vest:'#5a3a22',skin:'#e8b48c',scarf:'#ffd65c',mus:1},
 {n:'Ruby',at:.09,hat:'#f4ead6',band:'#e0457b',shirt:'#2f9fc0',vest:'#e8d3a8',skin:'#c98a62',scarf:'#ff6b98',hair:'#a2371f'},
 {n:'Bit',at:-.25,hat:'#3b3f5c',band:'#ffc857',shirt:'#00b2ca',vest:'#04485a',skin:'#00b2ca',scarf:'#ffc857',bot:1},
 {n:'Oma Dynamit',at:.25,hat:'#7a4fa0',band:'#ffd65c',shirt:'#f2a7c3',vest:'#6b4a8c',skin:'#f0c6a6',scarf:'#8fe388',gran:1}];
const SAY={kill:['Yeehaw!','Packet dropped!','404: rock not found!','Bullseye!','Access denied, rock!','Connection closed!','Deleted!','That rock timed out!'],
 good:['Nice shot, partner!','Correct! Update installed!','Smart AND fast!','Your brain has great uptime!','Login successful!'],
 bad:['Whoa, wrong rock!','Error! Try again, partner!','Oops. Undo! Undo!','That was a bug, not a feature!'],
 hit:['Ouch! We need a backup!','Hey! That was my planet!','Incoming traffic!','Who turned off the firewall?'],
 cow:['Not the cow!','Save the cow!','Hands off our cow!'],boss:['That is one BIG file!','Shields up? Answer the question!'],
 ride:['Giddy up!','Next server, partners!','Let’s ride!','Follow the signal!']};
const POW={gat:{n:'Gatling!',i:'G',c:'#ffd65c'},dyn:{n:'Dynamit!',i:'D',c:'#ff6b5a'},spr:{n:'Streuschuss!',i:'S',c:'#8fe388'},bean:{n:'Bohnen für die Erde! +15',i:'+',c:'#6ff0ff'}};
const TOUCH=matchMedia('(hover:none)').matches,pick=a=>a[ri(a.length)],lerp=(a,b,t)=>a+(b-a)*t;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{const p=hex(a),q=hex(b);return`rgb(${p.map((v,i)=>Math.round(lerp(v,q[i],t)))})`};

/* ---------- sound: noise for shots and explosions, only when sound is on ---------- */
let NB=null;
function noise(d,f,v){if(!store.snd||!AC)return;try{if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1}
  const s=AC.createBufferSource(),l=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime;s.buffer=NB;l.type='lowpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(60,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(l).connect(a).connect(AC.destination);s.start(t,R()*.4,d)}catch(e){}}
const sShot=()=>{beep(rf(170,210),.07,'square',.025);noise(.1,3800,.07)},sBoom=z=>{beep(70,.2+z*.2,'sine',.09);noise(.25+z*.35,900,.12+z*.1)};
const tune=()=>[[392,0],[523,.16],[587,.32],[523,.44],[659,.56],[587,.84]].forEach(([f,a])=>beep(f,.24,'triangle',.06,a));
const moo=()=>{beep(150,.5,'sawtooth',.035);beep(118,.45,'sawtooth',.035,.3)};

/* ---------- asteroid sprites: 4 shapes, 16 angles, always lit from the upper left ---------- */
const SPR={},PAL={rock:['#d8b08a','#8c6a55','#3c2b2c'],iron:['#dbe9f5','#7688a0','#28334a'],gold:['#fff3b0','#f0b429','#8a5210'],lava:['#ffbe7a','#a34a35','#3a1420']};
function sprite(k,v,a){const id=k+v+'_'+a;if(SPR[id])return SPR[id];const c=document.createElement('canvas');c.width=c.height=168;const x=c.getContext('2d'),[hi,md,lo]=PAL[k],rot=a/16*TAU;
  let q=v*97+13;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)rnd();
  x.translate(84,84);const n=13,p=[];for(let i=0;i<n;i++){const t=i/n*TAU+rot,r=70*(.84+rnd()*.24);p.push([Math.cos(t)*r,Math.sin(t)*r])}
  x.beginPath();for(let i=0;i<=n;i++){const[a1,b1]=p[i%n],[a2,b2]=p[(i+1)%n];x[i?'quadraticCurveTo':'moveTo'](...(i?[a1,b1,(a1+a2)/2,(b1+b2)/2]:[(a1+a2)/2,(b1+b2)/2]))}x.closePath();
  const l=x.createRadialGradient(-30,-36,6,-6,-8,92);l.addColorStop(0,hi);l.addColorStop(.42,md);l.addColorStop(1,lo);x.fillStyle=l;x.fill();x.save();x.clip();
  for(let i=0;i<7;i++){const t=rnd()*TAU+rot,r=rnd()*54,z=6+rnd()*13,X=Math.cos(t)*r,Y=Math.sin(t)*r;x.fillStyle=lo;x.globalAlpha=.55;x.beginPath();x.ellipse(X,Y,z,z*.86,0,0,TAU);x.fill();x.globalAlpha=.6;x.strokeStyle=hi;x.lineWidth=2.4;x.beginPath();x.arc(X,Y,z,.2,2.2);x.stroke()}
  x.globalAlpha=1;x.restore();x.strokeStyle='#0a0610aa';x.lineWidth=3;x.stroke();return SPR[id]=c}
const rock=(k,v,x,y,r,a)=>C.drawImage(sprite(k,v%4,((Math.round(a/TAU*16)%16)+16)%16),x-r*1.2,y-r*1.2,r*2.4,r*2.4);

/* ---------- sky, painted once ---------- */
const SKY={};
function skyPic(W,H,k){const id=W+'x'+H+k;if(SKY[id])return SKY[id];const ks=Object.keys(SKY);if(ks.length>5)delete SKY[ks[0]];const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const T=[['#070a24','#251a52','#7a3f7c','#f08a5d'],['#04101f','#0c2f55','#1f6b8f','#7fd6d2'],['#0a0920','#2b1748','#8c2f5c','#ff8f5a']][k],l=x.createLinearGradient(0,0,0,H);T.forEach((c,i)=>l.addColorStop([0,.42,.72,1][i],c));x.fillStyle=l;x.fillRect(0,0,W,H);
  let q=k*77+5;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  for(let i=0;i<16;i++){const X=rn()*W,Y=rn()*H*.55,r=60+rn()*170,n=x.createRadialGradient(X,Y,0,X,Y,r);n.addColorStop(0,['#ff6fae22','#5a8cff22','#6ff0ff1a'][i%3]);n.addColorStop(1,'#0000');x.fillStyle=n;x.fillRect(X-r,Y-r,r*2,r*2)}
  for(let i=0;i<190;i++){x.globalAlpha=.25+rn()*.7;x.fillStyle=['#fff','#cfe6ff','#ffe9c9'][i%3];const z=rn()<.1?2.4:1.3;x.beginPath();x.arc(rn()*W,rn()*H*.8,z*.7,0,TAU);x.fill()}
  x.globalAlpha=1;const mx=W*.83,my=H*.17,mr=Math.min(W,H)*.075;const h=x.createRadialGradient(mx,my,mr*.6,mx,my,mr*3);h.addColorStop(0,'#fff4d655');h.addColorStop(1,'#0000');x.fillStyle=h;x.fillRect(mx-mr*3,my-mr*3,mr*6,mr*6);
  const m=x.createRadialGradient(mx-mr*.4,my-mr*.4,2,mx,my,mr*1.1);m.addColorStop(0,'#fffdf2');m.addColorStop(1,'#c9b99a');x.fillStyle=m;x.beginPath();x.arc(mx,my,mr,0,TAU);x.fill();x.fillStyle='#a8987c66';for(const[a,b,r]of[[-.3,.1,.22],[.35,-.3,.15],[.2,.45,.18]]){x.beginPath();x.arc(mx+a*mr,my+b*mr,r*mr,0,TAU);x.fill()}
  return SKY[id]=c}

/* ---------- things that stand on the Earth (origin = ground, up = -y) ---------- */
const tri=(x,w,h,c,snow)=>{poly([x-w,3,x,-h,x+w,3],c);poly([x,-h,x+w,3,x+w*.15,3],'#0002');if(snow)poly([x-w*.36,-h*.64,x,-h,x+w*.36,-h*.64,x+w*.14,-h*.56,x,-h*.67,x-w*.16,-h*.55],'#fff')};
const THING={
 cactus(z=1){C.save();C.scale(z,z);line(0,2,0,-46,'#2f7d4f',13);line(-15,-18,-15,-31,'#2f7d4f',9);line(-15,-18,0,-17,'#2f7d4f',9);line(15,-26,15,-41,'#2f7d4f',9);line(15,-26,0,-25,'#2f7d4f',9);line(-2,-2,-2,-44,'#56b277',2.5);circ(0,-52,4,'#ff7fb4');C.restore()},
 mesa(){poly([-92,4,-70,-62,-58,-74,40,-74,54,-60,86,4],'#a4502f');poly([-70,-62,-58,-74,40,-74,54,-60],'#e08a54');for(let i=0;i<4;i++)line(-78+i*2,-14-i*13,72-i*5,-14-i*13,'#7d3a2266',4)},
 saloon(){box(-48,-56,96,58,'#8a4f2c');box(-54,-82,108,30,'#a8653a',4);frame(-54,-82,108,30,'#5a2f18',3,4);txt('SALOON',0,-66,19,'#ffe28a');for(let i=-4;i<5;i++)line(i*11,-50,i*11,0,'#6e3d20',1.5);box(-12,-34,24,36,'#3a1d0e');box(-11,-28,10,19,'#d9964f',2);box(1,-28,10,19,'#d9964f',2);box(-40,-40,18,18,'#ffd98a',2);box(22,-40,18,18,'#ffd98a',2);box(-58,-50,116,5,'#5a2f18')},
 mill(g){line(-13,2,0,-70,'#6b4a34',4);line(13,2,0,-70,'#6b4a34',4);line(-9,-22,9,-22,'#6b4a34',3);line(-6,-44,6,-44,'#6b4a34',3);for(let i=0;i<8;i++)at(0,-72,g.t*1.6+i*TAU/8,()=>poly([-3,-4,3,-4,6,-25,-6,-25],i%2?'#e8eef2':'#b9c7d1'));circ(0,-72,5,'#c8402f')},
 tower(g,w=34,h=100,c='#33465c',p=0){box(-w/2,-h,w,h+4,c,2);box(-w/2,-h,w*.3,h+4,'#ffffff14');for(let y=0;y<(h-14)/12;y++)for(let x=0;x<(w-8)/9;x++)if((x*7+y*5+p)%4)box(-w/2+5+x*9,-h+8+y*12,5,7,(x*3+y+p)%5?'#ffe08a':'#8fdcff');if(p%2){line(0,-h,0,-h-20,c,3);circ(0,-h-21,3,Math.sin(g.t*3)>0?'#ff5b5b':'#5a2030')}},
 rackT(g){box(-26,-64,52,66,'#152a3a',4);for(let i=0;i<4;i++){box(-21,-58+i*15,42,11,'#24465c',2);for(let k=0;k<4;k++)circ(-15+k*7,-52.5+i*15,2,Math.sin(g.t*5+i*2+k*3)>0?'#6df0a8':'#1f5a48')}txt('CLOUD',0,-74,13,'#9fe8f5')},
 peak(g,w=70,h=120){tri(0,w,h,'#7f93a8',1)},
 pine(g,z=1){C.save();C.scale(z,z);box(-3,-8,6,10,'#5a3a22');for(let i=0;i<3;i++)poly([-17+i*4,-6-i*12,0,-30-i*12,17-i*4,-6-i*12],i%2?'#2f7d4f':'#256b43');C.restore()},
 chalet(){box(-28,-28,56,30,'#f1e3cf');box(-28,-28,56,12,'#a8653a');poly([-38,-24,0,-52,38,-24],'#6e3d20');poly([-30,-34,0,-56,30,-34,38,-27,0,-52,-38,-27],'#fff');box(-20,-14,12,11,'#ffd98a');box(8,-14,12,11,'#ffd98a');box(-5,-14,10,16,'#5a2f18')},
 igloo(){C.save();C.beginPath();C.arc(0,2,34,Math.PI,0);C.closePath();C.fillStyle='#f5fbff';C.fill();C.clip();for(let y=0;y<4;y++){line(-36,-8-y*9,36,-8-y*9,'#a9c9de',1.6);for(let x=-3;x<4;x++)line(x*13+(y%2)*6,1-y*9,x*13+(y%2)*6,-8-y*9,'#a9c9de',1.6)}C.restore();C.fillStyle='#3a5f7a';C.beginPath();C.arc(0,3,12,Math.PI,0);C.fill()},
 ice(g,w=50,h=80){poly([-w,4,-w*.5,-h*.6,-w*.1,-h,w*.4,-h*.5,w,4],'#a7d8ee');poly([-w*.1,-h,w*.4,-h*.5,w,4,w*.1,4],'#74b4d6');poly([-w*.5,-h*.6,-w*.1,-h,-w*.2,-h*.4],'#f3fcff')},
 penguin(g,p=0){const h=Math.abs(Math.sin(g.t*3+p))*(g.s.joy>0?16:2);at(0,-h,Math.sin(g.t*3+p)*.07,()=>{ell(0,-14,10,15,'#1b2433');ell(1,-12,6.5,11,'#fff');circ(0,-29,7.5,'#1b2433');circ(3,-30,1.8,'#fff');poly([6,-30,14,-27,6,-25],'#ffb347');ell(-4,1,5,2.5,'#ffb347');ell(5,1,5,2.5,'#ffb347')})},
 volcano(g){for(let i=0;i<5;i++){const u=(g.t*.22+i/5)%1;C.globalAlpha=(1-u)*.4;circ(Math.sin(i*4+g.t*.6)*10*u+u*20,-104-u*60,9+u*20,'#cbb9c9')}C.globalAlpha=1;poly([-100,4,-26,-100,26,-100,100,4],'#5c3d46');poly([26,-100,100,4,20,4],'#0002');ell(0,-100,26,6,'#ff8a3d');poly([-12,-99,10,-99,16,-52,4,-66,-4,-40],'#ff6b2d');poly([-6,-99,5,-99,8,-68,0,-76],'#ffd65c')},
 palm(g,z=1){C.save();C.scale(z,z);const w=Math.sin(g.t*1.3+z*5)*3;C.strokeStyle='#8a5a33';C.lineWidth=7;C.lineCap='round';C.beginPath();C.moveTo(0,2);C.quadraticCurveTo(-7,-30,6+w,-58);C.stroke();for(let i=0;i<6;i++){const a=-2.9+i*.55;C.strokeStyle=i%2?'#37a866':'#268a50';C.lineWidth=7;C.beginPath();C.moveTo(6+w,-58);C.quadraticCurveTo(6+w+Math.cos(a)*22,-58+Math.sin(a)*22-6,6+w+Math.cos(a)*36,-58+Math.sin(a)*24+12);C.stroke()}circ(3+w,-54,4,'#6e3d20');circ(10+w,-53,4,'#6e3d20');C.restore()},
 dish(g){line(0,2,0,-24,'#9fb2c0',6);at(0,-34,-.6+Math.sin(g.t*.5)*.25,()=>{C.fillStyle='#e8f1f6';C.beginPath();C.arc(0,-6,22,.1,Math.PI-.1);C.closePath();C.fill();line(0,6,0,-14,'#9fb2c0',3);circ(0,-15,4,'#ff6b5a')})}};
const SCENE=[
 [[-.42,'mesa'],[-.3,'cactus',1],[.36,'saloon'],[.2,'mill'],[.46,'cactus',.8],[-.17,'cactus',.7],[.01,'dish']],
 [[-.46,'tower',34,92,'#33465c',1],[-.41,'tower',42,126,'#3b3f63',2],[-.35,'tower',30,80,'#2e5566',3],[-.17,'tower',30,70,'#3b3f63',5],[.0,'rackT'],[.17,'tower',36,88,'#33465c',4],[.35,'tower',44,134,'#2e5566',3],[.41,'tower',34,100,'#443a63',6],[.46,'tower',30,72,'#33465c',7]],
 [[-.43,'peak',86,128],[-.34,'peak',58,88],[.42,'peak',92,138],[.33,'peak',60,92],[-.16,'chalet'],[.02,'pine',1.1],[.17,'pine',.9],[.2,'pine',1.2],[-.02,'pine',.8],[-.28,'pine',1]],
 [[-.42,'ice',60,96],[.42,'ice',70,110],[.3,'ice',34,52],[-.16,'igloo'],[.01,'penguin',0],[.035,'penguin',2],[.17,'penguin',4],[-.33,'penguin',1],[.36,'penguin',3]],
 [[.4,'volcano'],[-.44,'palm',1.1],[-.38,'palm',.85],[-.17,'palm',.9],[.01,'palm',1.15],[.17,'dish'],[.27,'palm',.8],[-.3,'palm',1]]];

function horse(x,y,z,t,run,body,mane){C.save();C.translate(x,y);C.scale(z,z);const b=run?Math.sin(t*16)*3:Math.sin(t*2);
  const leg=(X,p)=>{const a=run?Math.sin(t*16+p)*.75:0,k=X+Math.sin(a)*16,u=b-20;line(X,u,k,u+13,body,7);line(k,u+13,k+Math.sin(a-.5*run)*12,run?u+13+Math.cos(a)*11:0,body,5.5)};
  leg(-20,0);leg(18,2.6);C.strokeStyle=mane;C.lineWidth=7;C.lineCap='round';C.beginPath();C.moveTo(-28,b-32);C.quadraticCurveTo(-46,b-34+Math.sin(t*9)*3,-48,b-12+Math.sin(t*9)*5);C.stroke();
  ell(0,b-28,30,14,body);leg(-14,1);leg(24,3.6);poly([16,b-34,34,b-66,46,b-58,30,b-20],body);ell(47,b-58,14,7.5,body,.45);poly([34,b-66,36,b-76,42,b-64],body);circ(45,b-61,2,'#111');line(18,b-40,34,b-68,mane,7);box(-10,b-43,20,7,'#7d3a22',3);C.restore()}
function cow(x,y,a,t,fl){at(x,y,a,()=>{const h=Math.sin(t*2)*.8;for(const k of[-15,-9,10,16])line(k,-10,k+(fl?Math.sin(t*14+k)*5:0),0,'#e9e2d8',4.5);ell(0,-19+h,22,12,'#fbf6ee');ell(-7,-22+h,7,5.5,'#33241f');ell(9,-15+h,6,5,'#33241f');ell(3,-9+h,5,3,'#ffb3b8');circ(25,-27+h,8,'#fbf6ee');ell(30,-23+h,6,4.5,'#ffb3b8');circ(27,-30+h,1.7,'#111');line(20,-33+h,17,-38+h,'#c9b99a',3);line(27,-34+h,29,-39+h,'#c9b99a',3);line(-22,-22+h,-29,-12+Math.sin(t*4)*3,'#e9e2d8',2.5);box(17,-19+h,6,6,'#ffc857',2)})}
function hat(m,y,fly){C.save();C.translate(0,y-fly);C.rotate(fly*.02);ell(0,0,23,5.5,m.hat);ell(0,-1.5,22,4,'#ffffff18');C.fillStyle=m.hat;C.beginPath();C.moveTo(-13,0);C.quadraticCurveTo(-13,-19,-6,-19);C.quadraticCurveTo(0,-14,6,-19);C.quadraticCurveTo(13,-19,13,0);C.fill();box(-13,-6,26,4.5,m.band);if(m.bot||m.gran){C.fillStyle='#ffe28a';star5(0,-10,5)}C.restore()}
function star5(x,y,r){C.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;C[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}C.closePath();C.fill()}
/* one cowboy, feet at 0,0, looking right; an = aim angle, kick = recoil */
function cowboy(m,an,t,o){const b=Math.sin(t*2.6+m.at*30)*1.1,k=o.kick||0,diz=o.diz>0;C.save();if(diz)C.rotate(Math.sin(t*7)*.12);
  if(!o.up){line(-6,-26,-9,-3,'#2f4a7a',8);line(6,-26,9,-3,'#3a5a92',8);box(-17,-6,15,7,'#4a2a18',3);box(2,-6,15,7,'#5a3520',3);circ(-17,-2,2.4,'#ffd65c');circ(1,-2,2.4,'#ffd65c')}else{line(-2,-26,8,-10,'#3a5a92',9);box(4,-11,14,7,'#5a3520',3)}
  C.translate(-k*3,b);
  if(m.hair){line(-9,-62,-17,-42+Math.sin(t*3)*2,m.hair,7);circ(-18,-39,3.5,m.scarf)}
  line(-7,-46,-14,-32,m.shirt,8);circ(-14,-30,4,m.skin);
  box(-12,-52,24,28,m.shirt,7);poly([-12,-50,-4,-50,-6,-24,-12,-24],m.vest);poly([12,-50,5,-50,7,-24,12,-24],m.vest);box(-12,-28,24,5,'#4a2a18',2);box(-4,-29,8,7,'#ffd65c',2);C.fillStyle='#ffe28a';star5(8,-42,4);
  poly([-10,-54,11,-54,1,-42],m.scarf);
  if(m.bot){box(-13,-73,26,20,'#04485a',7);box(-11,-71,24,16,'#062330',5);circ(-2,-64,3,'#dffbff');circ(8,-64,3,'#dffbff');if(o.joy>0){C.strokeStyle='#6df0a8';C.lineWidth=2;C.beginPath();C.arc(3,-61,4,.3,2.8);C.stroke()}}
  else{if(m.gran)circ(-11,-66,6,'#dfe3ea');circ(0,-63,11.5,m.skin);if(m.hair)poly([-12,-66,-11,-52,-5,-58,-6,-70],m.hair);
   if(diz){for(const x of[1,8]){line(x-2,-66,x+2,-62,'#222',1.8);line(x+2,-66,x-2,-62,'#222',1.8)}}else{circ(3,-64,1.9,'#1b1410');circ(8.6,-64,1.9,'#1b1410')}
   if(m.gran){ring(3,-64,3.8,'#5a4a7a',1.3);ring(9.5,-64,3.4,'#5a4a7a',1.3)}
   if(m.mus){ell(3,-57,6.5,2.8,'#4a2a18',.25);ell(9,-57,6.5,2.8,'#4a2a18',-.25)}else{C.strokeStyle='#7a2a2a';C.lineWidth=2;C.beginPath();C.arc(5,-59.5,o.joy>0?4.5:3,.2,2.7);C.stroke()}}
  if(o.soot>0){C.globalAlpha=Math.min(.6,o.soot);circ(2,-62,11,'#1a1210');C.globalAlpha=1;if(!m.bot){circ(3,-64,2,'#fff');circ(8.6,-64,2,'#fff')}}
  hat(m,-71,o.joy>0?Math.abs(Math.sin(o.joy*4))*26:0);
  C.translate(3,-46);C.rotate(an);line(0,0,20-k*5,0,m.shirt,8.5);circ(23-k*5,0,4.6,m.skin);const G=o.gun;
  if(G==='gat'){box(20-k*5,-7,14,13,'#8a5a22',3);for(let i=-1;i<2;i++)box(32-k*5,i*4-1.6+Math.sin(t*40+i)*.8,24,3.2,'#cfd8e0',1)}
  else if(G==='dyn'||m.gran){box(18-k*5,-3,18,7,'#6e3d20',2);poly([36-k*5,-4,52-k*5,-8,52-k*5,8,36-k*5,4],'#e0a93d')}
  else{box(24-k*5,-5,22,5.5,'#dfe7ee',2);box(26-k*5,-6.5,9,8.5,'#9fb0bd',2);poly([22-k*5,-2,28-k*5,-2,24-k*5,9,19-k*5,8],'#8a5a22')}
  if(o.flash>0){const f=G==='gat'?58:G==='dyn'||m.gran?56:50;C.fillStyle='#fff3b0';star5(f,-2,11+R()*5);C.fillStyle='#ffb347';star5(f,-2,6)}
  C.restore();if(diz)for(let i=0;i<3;i++){C.fillStyle='#ffe28a';star5(Math.cos(t*5+i*2.1)*18,-96+Math.sin(t*5+i*2.1)*5,5)}}

/* ---------- the game ---------- */
const D={id:'cowboys',clear:true,n:'Asteroiden-Cowboys',cat:'Action',manual:true,free:true,hold:true,after(){},pre:200,
 d:'Verteidige die Erde mit deiner Cowboy-Crew gegen den Asteroidenregen.',
 h:'Zielen: Maus, Finger oder Pfeiltasten. Schießen: gedrückt halten (oder Leertaste). Kommt eine Frage, dann triff den Asteroiden mit der richtigen Antwort. Tasten 1 bis 4 zielen direkt auf A bis D. Ist der Stern voll: YEEHA mit E oder antippen.',
 init(g){const Rr=Math.max(640,g.W*1.3),top=g.H-112;g.s={R:Rr,cx:g.W/2,cy:top+Rr,top,pitch:g.W*1.3/Rr,rot:0,rot0:0,wave:0,ph:'ride',pt:0,hp:100,hpv:100,rk:[],L:[],bl:[],fx:[],fl:[],hole:[],crate:[],cows:[],ufo:null,boss:null,ax:g.W/2,ay:g.H*.35,cd:0,turn:0,men:[],pow:null,pw:0,star:0,combo:0,ct:0,sp:0,run:null,joy:0,bub:null,bt:3,lt:0,kills:0,saved:0,shot:0,ban:null,slow:0,near:null,big:g.W>700?1.08:.92}},
 begin(g){const s=g.s;s.lt=g.t;if(!g.demo){panel(g);cv.style.cursor='crosshair';g.ptr.on=false}wave(g,1)},
 end(g){cv.style.cursor='';const p=$('cowP');p&&p.remove()},
 swap(g){if(g.s.ph==='quiz'&&!g.res)g.next()},
 raw(g,k){if(k==='e'){yeeha(g);return true}},
 num(g,n){const l=g.s.L.find(l=>l.i===n);if(l&&g.s.ph==='quiz'){g.s.ax=l.x;g.s.ay=l.y;g.s.pin=l;g.ptr.on=false}},
 tap(g,x,y){if(overStar(g,x,y))yeeha(g);else g.s.tf=.12},
 ask(g){const s=g.s;s.ph='quiz';s.pt=0;s.near=null;s.pin=null;const long=store.mode==='def'||store.mode==='gap',T=long?32:22;
  s.L=shuf([0,1,2,3]).map((i,k)=>({i,k,x:cols(g,k),bx:cols(g,k),y:(g.demo?90:-50)-(k%2)*46,r:Math.min(48,g.W/13),hp:4,a:rf(0,6),v:ri(4),vy:(s.top+30)/T,h:0}));
  if(!g.demo)ban(g,'Triff die richtige Antwort!','#ffe28a',1.6)},
 step(g,dt){const s=g.s,rd=clamp(g.t-s.lt,0,.05);s.lt=g.t;if(g.over)return;
  if(s.slow>0){s.slow-=rd;dt*=.3}
  aim(g,rd);shoot(g,rd);phases(g,dt,rd);move(g,dt,rd)},
 draw(g){paintAll(g)}};
game(D);

const ban=(g,t,c='#fff',l=1.6)=>g.s.ban={t,c,l,m:l};
const yell=(g,k,force)=>{const s=g.s;if(s.bt>0&&!force||!s.men.length)return;s.bub={m:pick(s.men),t:pick(SAY[k]),l:2.4};s.bt=5};
const gy=(s,x)=>s.cy-Math.sqrt(Math.max(0,s.R*s.R-(x-s.cx)**2));
const ang=(s,x)=>Math.asin(clamp((x-s.cx)/s.R,-1,1));
const isBoss=w=>w===5||w===10,qf=()=>(store.cow&&store.cow.q!==undefined?store.cow.q:1);
const starAt=g=>[g.W-54,g.H-52,38],overStar=(g,x,y)=>{const[a,b,r]=starAt(g);return g.s.star>=100&&dist(x,y,a,b)<r+10};

function panel(g){const old=$('cowP');old&&old.remove();const p=document.createElement('div');p.id='cowP';const ro=()=>{p.innerHTML='<b>Fragen</b>'+['Oft','Normal','Selten'].map((n,i)=>`<button type="button" data-q="${i}" aria-pressed="${qf()===i}">${n}</button>`).join('')};ro();
  p.onclick=e=>{const b=e.target.closest('button');if(!b)return;store.cow={q:+b.dataset.q};save();ro();const s=g.s;if(s.ph==='shower')s.pt=Math.min(s.pt,SHOW[qf()]);cv.focus({preventScroll:true})};$('ask').after(p)}
const css=document.createElement('style');css.textContent='#cowP{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:10px 0;font-size:15px}#cowP b{margin-right:4px;font-weight:600}#cowP button{min-height:38px;padding:4px 14px;border-radius:999px;font-size:15px}#cowP button[aria-pressed=true]{background:var(--k);border-color:var(--k);color:#10101f}@media(max-width:860px){#cowP{order:5;margin:0 12px 8px}}';document.head.appendChild(css);

function wave(g,w){const s=g.s;s.wave=w;s.ph='ride';s.pt=w===1?1.6:2.7;s.pt0=s.pt;s.rot0=s.rot;s.L=[];s.boss=null;s.ufo=null;const to=(w-1)*s.pitch;s.cows=s.cows.filter(c=>Math.abs(c.wa-s.rot)<1);if(g.demo&&w===1)s.rot=s.rot0=0;for(const x of[-.36,0,.35]){const X=s.cx+x*g.W;s.cows.push({x:X,wa:to+ang(s,X),up:0})}
  const n=g.demo?4:w>=6?4:w>=3?3:2;let neu=null;while(s.men.length<n){neu={m:CREW[s.men.length],kick:0,flash:0,diz:0,soot:0,an:-1.2,face:1};s.men.push(neu)}
  if(!g.demo){tell(g,'Welle '+w+' von '+WAVES+' · '+LAND[(w-1)%5],isBoss(w)?'Achtung, Boss! Sein Schild bricht nur mit der richtigen Antwort.':'Halte die Asteroiden auf. Danach kommt eine Frage.');tune()}
  ban(g,isBoss(w)?'BOSS! Brocken-Bill kommt!':w>1&&neu&&n===s.men.length&&(w===3||w===6)?neu.m.n+' ist jetzt dabei!':'Welle '+w+': '+LAND[(w-1)%5],isBoss(w)?'#ff8f8f':'#ffe28a',2.4);yell(g,'ride',1)}
function arrive(g){const s=g.s,w=s.wave;s.ph='shower';s.pt=isBoss(w)?7:SHOW[qf()];s.sp=.3;s.ut=w>1&&!isBoss(w)?rf(3,7):99;s.pd=rf(4,8);
  s.cows=s.cows.filter(c=>Math.abs(c.x-s.cx)<g.W*.5);
  if(isBoss(w)){const hp=w===5?46:84;s.boss={x:g.W/2,y:-150,r:Math.min(92,g.W*.15),hp,max:hp,sh:true,a:0,sp:2,hit:0,k:w===5?'rock':'lava'};yell(g,'boss',1)}}
function phases(g,dt,rd){const s=g.s;s.pt-=dt;
  if(s.ph==='ride'){const u=clamp(1-s.pt/s.pt0,0,1),e=u*u*(3-2*u);s.rot=lerp(s.rot0,(s.wave-1)*s.pitch,e);if(s.pt<=0)arrive(g);if(store.snd&&!g.demo&&s.wave>1){s.clop=(s.clop||0)-rd;if(s.clop<0){s.clop=.13;beep(rf(300,360),.03,'square',.02)}}}
  else if(s.ph==='shower'){spawn(g,dt);if(s.pt<=0&&(s.rk.length<3||s.pt<-4)&&!s.ufo||s.pt<-9)g.next()}
  else if(s.ph==='quiz'){s.sp-=dt;if(g.read<=0&&s.sp<0&&s.rk.length<3){s.sp=rf(2.6,4.2);add(g,'s')}}
  else if(s.ph==='ans'){if(s.pt<=0){s.L=[];if(s.boss){if(s.boss.sh){s.ph='shower';s.pt=5;s.sp=.4}else{s.ph='open';s.pt=13;s.sp=2;if(!g.demo)tell(g,'Der Schild ist weg!','Schieß auf Brocken-Bill, so schnell du kannst!');ban(g,'FEUER!','#ffd65c',1.2)}}else next(g)}}
  else if(s.ph==='open'){spawn(g,dt*.45);if(s.boss&&s.pt<=0){s.boss.sh=true;s.ph='shower';s.pt=4;ban(g,'Sein Schild ist wieder da!','#8fdcff')}}
  else if(s.ph==='won'){if(R()<rd*7&&!calm)boom(g,rf(60,g.W-60),rf(40,g.H*.5),rf(20,46),pick(['#ffd65c','#6ff0ff','#ff7fb4','#8fe388']),1);if(s.pt<=0){if(s.wave>=WAVES){if(g.demo)wave(g,1);else g.finish(true,'Die Erde ist gerettet!')}else next(g)}}}
function next(g){wave(g,g.demo?g.s.wave%4+1:g.s.wave+1)}

/* asteroids: s small, m medium, l large, c comet, i iron, b bandit, g gold */
const KIND={s:{r:18,hp:1,p:20,d:4,v:1.15},m:{r:29,hp:2,p:40,d:6,v:.95},l:{r:44,hp:5,p:80,d:10,v:.72},c:{r:15,hp:1,p:90,d:6,v:2.5},i:{r:30,hp:6,p:110,d:9,v:.8},b:{r:26,hp:2,p:100,d:6,v:1},g:{r:26,hp:3,p:150,d:3,v:1.1}};
function add(g,k,x,y,o={}){const s=g.s,d=KIND[k],z=g.W<700?.86:1;x=x===undefined?rf(40,g.W-40):x;const tx=o.tx!==undefined?o.tx:clamp(x+rf(-150,150),24,g.W-24),yy=y===undefined?-50:y,sp=(52+s.wave*4.2)*d.v,l=Math.hypot(tx-x,s.top-yy)||1;
  s.rk.push({k,x,y:yy,r:d.r*z,hp:d.hp,a:rf(0,6),va:rf(-1.6,1.6),v:ri(4),vx:(tx-x)/l*sp,vy:(s.top-yy)/l*sp,h:0,p:rf(0,6),...o})}
function spawn(g,dt){const s=g.s,w=s.wave;s.sp-=dt;if(s.pt>0||s.ph==='open'){if(s.sp<0){s.sp=Math.max(.5,1.35-w*.075)*rf(.7,1.3)*(s.boss?1.7:1)*(s.hp>85?.74:s.hp<35?1.25:1);const q=R();add(g,q<.07?'g':w>2&&q<.15+w*.006?'c':w>3&&q<.26?'i':w>1&&q<.38?'b':q<.58?'l':q<.8?'m':'s')}
  s.ut-=dt;if(s.ut<0&&!s.ufo&&s.cows.length&&s.ph==='shower'){s.ut=99;const c=pick(s.cows);s.ufo={x:R()<.5?-60:g.W+60,y:90,c,hp:5,t:0,h:0};yell(g,'cow',1);if(!g.demo)moo()}
  s.pd-=dt;if(s.pd<0){s.pd=rf(11,16);crate(g,rf(80,g.W-80),-30)}}}
function crate(g,x,y){g.s.crate.push({x,y,k:g.s.hp<70&&R()<.5?'bean':pick(['gat','dyn','spr']),p:rf(0,6)})}

function aim(g,rd){const s=g.s;
  if(g.demo){const L=s.ph==='quiz'?s.L.find(l=>l.i===g.ok):null,t=L&&L.y>150?L:s.boss&&!s.boss.sh?s.boss:s.rk.reduce((b,r)=>!b||r.y>b.y?r:b,null);if(t){s.ax+=(t.x-s.ax)*Math.min(1,rd*8);s.ay+=(t.y-s.ay)*Math.min(1,rd*8)}s.fire=!!t&&dist(t.x,t.y,s.ax,s.ay)<30&&t.y>0;if(s.star>=100)yeeha(g);return}
  const k=g.keys,dx=(k.right?1:0)-(k.left?1:0),dy=(k.down?1:0)-(k.up?1:0);
  if(dx||dy){s.ax+=dx*620*rd;s.ay+=dy*560*rd;g.ptr.on=false;s.pin=null}else if(g.ptr.on){s.ax=g.ptr.x;s.ay=g.ptr.y;s.pin=null}else if(s.pin&&s.L.includes(s.pin)){s.ax=s.pin.x;s.ay=s.pin.y}
  s.ax=clamp(s.ax,4,g.W-4);s.ay=clamp(s.ay,4,g.H-60);s.tf=(s.tf||0)-rd;s.fire=k.fire||(g.ptr.down||s.tf>0)&&!overStar(g,g.ptr.x,g.ptr.y)}
/* the thing nearest to the crosshair: shots lead a little, lettered asteroids are only hit when aimed at */
function target(g){const s=g.s;let b=null,bd=1e9;const see=(o,t,r)=>{const d=dist(o.x,o.y,s.ax,s.ay)-r;if(d<30&&d<bd){bd=d;b={o,t}}};
  if(s.ph==='quiz')for(const l of s.L)see(l,'L',l.r+14);for(const r of s.rk)see(r,'r',r.r);for(const c of s.crate)see(c,'c',22);if(s.ufo)see(s.ufo,'u',36);if(s.boss)see(s.boss,'B',s.boss.r);return b}
function hand(s,m){const x=s.cx+m.m.at*s.cx*2,a=ang(s,x),y=gy(s,x),up=s.up||0;return{x,y:y-up*30,a,sx:x+Math.sin(a)*46*s.big,sy:y-46*s.big-up*30}}
function shoot(g,rd){const s=g.s;s.cd-=rd;s.near=target(g);for(const m of s.men){m.kick=Math.max(0,m.kick-rd*7);m.flash-=rd;m.diz-=rd;m.soot-=rd;const h=hand(s,m),A=Math.atan2(s.ay-h.sy,s.ax-h.sx);m.face=Math.cos(A)<0?-1:1;m.A=A}
  if(!s.fire||s.cd>0||s.ph==='won'||s.ph==='ride')return;const ok=s.men.filter(m=>m.diz<=0);if(!ok.length)return;
  const p=s.pow;s.cd=p==='gat'?.062:p==='spr'?.2:.29-ok.length*.034;const m=ok[s.turn++%ok.length],h=hand(s,m);let tx=s.ax,ty=s.ay,n=s.near;
  if(n){const o=n.o,t=dist(h.sx,h.sy,o.x,o.y)/1500;tx=o.x+(o.vx||0)*t;ty=o.y+(o.vy||0)*t}
  const A=Math.atan2(ty-h.sy,tx-h.sx),sp=p==='gat'?.03:.006;m.kick=1;m.flash=.05;
  for(const q of p==='spr'?[-.13,-.045,.045,.13]:[0]){const a=A+q+rf(-sp,sp);s.bl.push({x:h.sx+Math.cos(a)*46*s.big,y:h.sy+Math.sin(a)*46*s.big,vx:Math.cos(a)*1500,vy:Math.sin(a)*1500,l:.8,L:n&&n.t==='L'?n.o:null,p})}
  s.shot++;if(!g.demo)sShot();if(!calm)s.fx.push({t:'case',x:h.sx,y:h.sy,vx:-m.face*rf(40,110),vy:-rf(90,170),l:.6,c:'#ffd65c',r:2})}

const float=(g,x,y,t,c='#ffe28a',z=20)=>g.s.fl.push({x:clamp(x,50,g.W-50),y:Math.max(60,y),t,c,z,l:.9});
function boom(g,x,y,r,c,quiet){const s=g.s,n=calm?4:Math.min(20,6+r*.28|0);if(s.fx.length>280)s.fx.splice(0,60);
  s.fx.push({t:'ring',x,y,r:r*.5,l:.38,m:.38,z:r*2.3,c});s.fx.push({t:'glow',x,y,l:.26,m:.26,z:r*2.1,c:'#fff0c0'});
  for(let i=0;i<n;i++){const a=R()*TAU,v=rf(50,150+r*4);s.fx.push({t:i%3?'bit':'fire',x:x+Math.cos(a)*r*.4,y:y+Math.sin(a)*r*.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:rf(.35,.9),c:i%2?c:'#5a4038',r:rf(2,2+r*.13),a:R()*6})}
  if(!quiet&&!g.demo)sBoom(Math.min(1,r/70))}
function gain(g,p){const s=g.s;s.combo++;s.ct=2.6;const x=1+Math.min(4,Math.floor(s.combo/6)),v=p*x;g.score+=v;if(!g.demo)hud(g);return v}
function kill(g,r,free){const s=g.s;r.dead=1;s.kills++;const K=KIND[r.k],v=gain(g,K.p);s.star=Math.min(100,s.star+(free?0:2.2));boom(g,r.x,r.y,r.r,r.k==='g'?'#ffd65c':r.k==='i'?'#b9d4ea':r.k==='c'?'#7de3ff':'#d8a070');float(g,r.x,r.y-r.r,'+'+v,s.combo>5?'#ffb648':'#ffe28a',r.k==='s'?17:21);
  if(r.k==='l'&&!free)for(const q of[-1,1])add(g,'s',r.x+q*18,r.y,{tx:clamp(r.x+q*rf(60,170),20,g.W-20)});if(r.k==='g')crate(g,r.x,r.y);
  if(s.combo&&s.combo%12===0){ban(g,pick(['Heißer Colt!','Revolverheld!','Volltreffer-Serie!'])+' ×'+(1+Math.min(4,Math.floor(s.combo/6))),'#ffb648',1.1);yell(g,'kill',1)}else if(R()<.12)yell(g,'kill')}
function hurt(g,r,n){r.hp-=n;r.h=.12;if(r.hp<=0)kill(g,r);else if(!g.demo)beep(rf(500,700),.03,'square',.018)}
function yeeha(g){const s=g.s;if(s.star<100||s.run||!(s.ph==='shower'||s.ph==='quiz'||s.ph==='open'))return;s.star=0;s.run={x:-60,h:Array.from({length:7},(_,i)=>({y:g.H*(.13+.09*i),o:[30,250,90,330,0,200,120][i]}))};s.joy=2.2;ban(g,'YEEHA!','#ffd65c',1.4);if(!g.demo){tune();noise(1.2,500,.12)}}
function dmg(g,n){const s=g.s;s.hp=Math.max(0,s.hp-n*(qf()===2?.62:1));s.combo=0;if(!calm)g.shake=.18+n*.012;if(s.hp<=0&&!g.demo&&!g.over){boom(g,g.W/2,s.top,120,'#ff8a3d');g.finish(false,'Die Erde ist verbeult. Neuer Versuch?')}else if(s.hp<=0)s.hp=100}
function power(g,k){const s=g.s;if(k==='bean')s.hp=Math.min(100,s.hp+15);else{s.pow=k;s.pw=9}ban(g,POW[k].n,POW[k].c,1.2);if(!g.demo)[660,880,1100].forEach((f,i)=>beep(f,.1,'square',.03,i*.06))}
/* a lettered asteroid is gone: right or wrong */
function choose(g,l){const s=g.s,b=s.boss;if(s.ph!=='quiz'||g.lock)return;s.ph='ans';const w=g.w;g.answer(l.i,300);const good=l.i===g.ok;boom(g,l.x,l.y,l.r*1.4,good?'#7dffb0':'#ff7d7d');l.gone=1;
  if(good){s.pt=1.7;s.joy=1.6;s.star=Math.min(100,s.star+34);s.hp=Math.min(100,s.hp+8);s.slow=calm?0:.25;yell(g,'good',1);
   for(const o of s.L)if(o!==l){o.gone=1;boom(g,o.x,o.y,o.r,'#ffd65c',1)}for(const r of s.rk)kill(g,r,1);
   if(b){b.sh=false;b.hit=.4;s.pow='gat';s.pw=9;boom(g,b.x,b.y,b.r*1.3,'#8fdcff')}else{const k=pick(['gat','dyn','spr']);s.pow=k;s.pw=14;float(g,l.x,l.y+34,POW[k].n,POW[k].c,26)}}
  else late(g,w,l)}
function late(g,w,l){const s=g.s;s.ph='ans';s.pt=3;yell(g,'bad',1);if(!g.queue.includes(w))g.queue.splice(2,0,w);
  if(l)for(const q of[-1,0,1])add(g,'s',l.x+q*22,l.y,{tx:clamp(l.x+q*120,20,g.W-20)})}
function crash(g){const s=g.s,w=g.w;g.res={i:-1,good:false};g.rt=0;g.bad(w);if(!g.demo)markQ(g);g.say('Zu spät!','#ff8f8f');for(const l of s.L)if(l.i!==g.ok){l.gone=1;boom(g,l.x,l.y,l.r*1.2,'#ff8a3d')}dmg(g,12);if(!g.over)late(g,w)}

function move(g,dt,rd){const s=g.s;s.hpv+=(s.hp-s.hpv)*Math.min(1,rd*5);s.joy-=rd;s.bt-=rd;s.ct-=dt;if(s.ct<0)s.combo=0;if(s.pow){s.pw-=dt;if(s.pw<=0)s.pow=null}
  const ride=s.ph==='ride'&&s.wave>1&&s.pt>.25;s.up=clamp((s.up||0)+(ride?rd*6:-rd*5),0,1);
  if(s.bub){s.bub.l-=rd;if(s.bub.l<=0)s.bub=null}if(s.ban){s.ban.l-=rd;if(s.ban.l<=0)s.ban=null}
  for(const c of s.cows)c.x=s.cx+Math.sin(clamp(c.wa-s.rot,-1.4,1.4))*s.R;
  for(const r of s.rk){r.h-=rd;r.a+=r.va*dt;r.x+=r.vx*dt+(r.k==='b'?Math.cos(g.t*3+r.p)*70*dt:0);r.y+=r.vy*dt;if(r.k==='b')r.x=clamp(r.x,20,g.W-20);
   if(!calm&&(r.k==='c'||r.y>s.top*.5)&&R()<dt*(r.k==='c'?42:16))s.fx.push({t:'fire',x:r.x+rf(-.4,.4)*r.r,y:r.y-r.r*.5,vx:-r.vx*.2,vy:-30,l:.45,c:r.k==='c'?'#7de3ff':'#ff9a4a',r:r.r*.3});
   if(!r.dead&&r.y>gy(s,r.x)-r.r*.45){r.dead=1;const K=KIND[r.k];boom(g,r.x,r.y,r.r*1.4,'#ff8a3d');s.hole.push({a:ang(s,r.x)+s.rot,r:r.r*.8,t:0});float(g,r.x,r.y-34,'−'+K.d,'#ff8f8f',24);for(const m of s.men)if(Math.abs(hand(s,m).x-r.x)<r.r+22){m.diz=1.6;m.soot=4}if(R()<.4)yell(g,'hit');dmg(g,K.d);if(g.over)return}}
  for(const l of s.L){l.h-=rd;l.a+=dt*.35;l.y+=l.vy*dt*(l.fall||1);l.x=l.bx+Math.sin(g.t*.9+l.k*1.7)*g.W*.02;if(s.ph==='ans'&&!l.gone){if(l.i===g.ok)l.y-=l.vy*dt;else if(s.pt<2.4){l.gone=1;boom(g,l.x,l.y,l.r*.8,'#9a8a80',1)}}}
  if(s.ph==='quiz'&&s.L.some(l=>l.y>s.top-30)){crash(g);if(g.over)return}
  s.L=s.L.filter(l=>!l.gone);
  for(const c of s.crate){c.y+=46*dt;c.x+=Math.sin(g.t*1.6+c.p)*20*dt;if(c.y>gy(s,c.x)-8)c.dead=1}
  const u=s.ufo;if(u){u.t+=dt;u.h-=rd;const c=u.c,hy=Math.max(130,gy(s,c.x)-190);if(!u.go){u.x+=(c.x-u.x)*Math.min(1,dt*1.8);u.y+=(hy-u.y)*Math.min(1,dt*1.8);if(Math.abs(u.x-c.x)<14){c.up+=dt*30;if(c.up>150&&!s.run){u.go=1;s.cows=s.cows.filter(q=>q!==c);ban(g,'Oh nein, die Kuh ist weg!','#ff8f8f');dmg(g,3)}}}else{u.y-=dt*260;if(u.y<-80)s.ufo=null}}
  for(const c of s.cows)if((!s.ufo||s.ufo.c!==c)&&c.up>0)c.up=Math.max(0,c.up-dt*70);
  const b=s.boss;if(b){b.a+=dt*.25;b.hit-=rd;const ty=s.ph==='quiz'||s.ph==='ans'?-g.H*.05:g.H*.27;b.y+=(ty-b.y)*Math.min(1,dt*1.3);b.x=g.W/2+Math.sin(g.t*.55)*g.W*(s.ph==='quiz'?.04:.24);if(s.ph==='open'||s.ph==='shower'){b.sp-=dt;if(b.sp<0&&b.y>30){b.sp=s.wave===5?2.3:1.7;b.mouth=.5;add(g,pick(['s','m','m']),b.x,b.y+b.r*.6)}}b.mouth=(b.mouth||0)-rd}
  /* shots */
  for(const q of s.bl){const ox=q.x,oy=q.y;q.x+=q.vx*rd;q.y+=q.vy*rd;q.l-=rd;
   const hit=(o,r)=>{const vx=q.x-ox,vy=q.y-oy,k=clamp(((o.x-ox)*vx+(o.y-oy)*vy)/(vx*vx+vy*vy||1),0,1);return dist(ox+vx*k,oy+vy*k,o.x,o.y)<r};
   const stop=(x=q.x,y=q.y)=>{q.l=0;if(!calm)for(let i=0;i<3;i++)s.fx.push({t:'bit',x,y,vx:rf(-120,120),vy:rf(-120,120),l:.2,c:'#ffe9a8',r:1.8,a:0})};
   if(q.L){if(!q.L.gone&&s.ph==='quiz'&&hit(q.L,q.L.r)){const l=q.L;l.hp--;l.h=.12;stop();if(!g.demo)beep(420+l.hp*90,.04,'square',.03);if(l.hp<=0)choose(g,l)}else if(q.L.gone||s.ph!=='quiz')q.L=null;continue}
   let done=false;for(const r of s.rk)if(!r.dead&&hit(r,r.r+4)){stop(r.x,r.y);if(q.p==='dyn'){boom(g,r.x,r.y,46,'#ff8a3d');for(const o of [...s.rk])if(!o.dead&&dist(o.x,o.y,r.x,r.y)<86+o.r)hurt(g,o,3)}else hurt(g,r,1);done=true;break}
   if(done)continue;
   for(const c of s.crate)if(!c.dead&&hit(c,24)){c.dead=1;stop();boom(g,c.x,c.y,26,POW[c.k].c);power(g,c.k);done=true;break}
   if(done)continue;
   if(u&&!u.go&&hit(u,38)){u.hp-=q.p==='dyn'?3:1;u.h=.12;stop();if(u.hp<=0){s.ufo=null;s.saved++;boom(g,u.x,u.y,54,'#8fe388');const v=gain(g,300);float(g,u.x,u.y,'Kuh gerettet! +'+v,'#8fe388',26);if(!g.demo)moo();s.joy=1.2;s.star=Math.min(100,s.star+15)}continue}
   if(b&&hit(b,b.r*.95)){stop();if(b.sh){if(!g.demo)beep(1500,.04,'sine',.03);b.ping=.2;if(R()<.1)float(g,q.x,q.y,'Kling!','#8fdcff',18)}else bossHit(g,q.p==='dyn'?2.5:1)}}
  if(b)b.ping=(b.ping||0)-rd;
  const h=s.run;if(h){h.x+=rd*760;for(const r of s.rk)if(!r.dead&&r.x<h.x)kill(g,r,1);if(s.ufo&&s.ufo.x<h.x&&!s.ufo.go){boom(g,s.ufo.x,s.ufo.y,54,'#8fe388');gain(g,300);s.saved++;s.ufo=null}if(s.boss&&!h.b&&s.boss.x<h.x){h.b=1;if(!s.boss.sh)bossHit(g,14)}if(h.x>g.W+420)s.run=null}
  s.bl=s.bl.filter(q=>q.l>0&&q.y>-30&&q.x>-30&&q.x<g.W+30);s.rk=s.rk.filter(r=>!r.dead);s.crate=s.crate.filter(c=>!c.dead);
  for(const f of s.fx){f.l-=rd;if(f.vx!==undefined){f.x+=f.vx*rd;f.y+=f.vy*rd;if(f.t==='bit'||f.t==='case')f.vy+=380*rd}}s.fx=s.fx.filter(f=>f.l>0);
  for(const f of s.fl){f.l-=rd;f.y-=44*rd}s.fl=s.fl.filter(f=>f.l>0);for(const o of s.hole)o.t+=rd}
function bossHit(g,n){const s=g.s,b=s.boss;if(!b||b.dead)return;b.hp-=n;b.hit=.08;g.score+=5;if(b.hp<=0){b.dead=1;for(let i=0;i<7;i++)boom(g,b.x+rf(-70,70),b.y+rf(-60,60),rf(50,100),pick(['#ffd65c','#ff8a3d','#ff7fb4']),i>1);const v=gain(g,1500);s.boss=null;for(const r of s.rk)kill(g,r,1);ban(g,s.wave>=WAVES?'Die Erde ist gerettet!':'Brocken-Bill ist Staub! +'+v.toLocaleString('de-DE'),'#ffd65c',2.8);s.ph='won';s.pt=3.2;s.joy=3;s.hp=Math.min(100,s.hp+25);if(!calm)g.shake=.6;if(!g.demo){tune();hud(g)}}}

/* ---------- picture ---------- */
function paintAll(g){const s=g.s,W=g.W,H=g.H,t=g.t;C.drawImage(skyPic(W,H,s.wave>5?2:(s.wave+1)%2?0:1),0,0);
  if(!calm){for(let i=0;i<14;i++){C.globalAlpha=.3+.5*Math.abs(Math.sin(t*1.4+i*2));circ((i*173.3-s.rot*60+W*20)%W,(i*67)%(H*.55),1.8,'#fff')}C.globalAlpha=1}
  /* air glow and Earth */
  const air=C.createRadialGradient(s.cx,s.cy,s.R-6,s.cx,s.cy,s.R+120);air.addColorStop(0,'#aef0ffcc');air.addColorStop(.12,'#6fd6ff77');air.addColorStop(.5,'#5a9cff2a');air.addColorStop(1,'#5a9cff00');C.fillStyle=air;C.fillRect(0,0,W,H);
  things(g);ground(g);
  if(s.boss)drawBoss(g,s.boss);
  if(s.run){for(const h of s.run.h){const x=s.run.x-h.o;for(let k=1;k<7;k++){C.globalAlpha=.5-k*.07;circ(x-k*34-30,h.y-20+Math.sin(t*9+k+h.o)*10,7-k*.7,k%2?'#ffd65c':'#fff')}C.globalAlpha=.95;horse(x,h.y+30,1.15,t+h.o,1,'#ffd65c','#fff6cf')}C.globalAlpha=1}
  for(const r of s.rk){const sp=Math.hypot(r.vx,r.vy)||1,heat=clamp((r.y-s.top*.35)/(s.top*.5),0,1);if(r.k==='c'||heat>0){const l=r.k==='c'?r.r*6:r.r*(1+heat*2.2),nx=-r.vx/sp,ny=-r.vy/sp,e=C.createLinearGradient(r.x,r.y,r.x+nx*l,r.y+ny*l);e.addColorStop(0,r.k==='c'?'#c9f6ff':`rgba(255,170,80,${.85*heat})`);e.addColorStop(1,'#0000');poly([r.x-ny*r.r*.95,r.y+nx*r.r*.95,r.x+nx*l,r.y+ny*l,r.x+ny*r.r*.95,r.y-nx*r.r*.95],e)}
   if(r.k==='g'){C.globalAlpha=.3+.15*Math.sin(t*6);circ(r.x,r.y,r.r*1.5,'#ffd65c');C.globalAlpha=1}
   rock(r.k==='i'?'iron':r.k==='g'?'gold':s.wave>5?'lava':'rock',r.v,r.x,r.y,r.r,r.a);
   if(r.k==='b'){poly([r.x-r.r*.95,r.y,r.x+r.r*.95,r.y,r.x+r.r*.4,r.y+r.r*.8,r.x,r.y+r.r*1.15,r.x-r.r*.4,r.y+r.r*.8],'#c8283c');for(const q of[-1,1]){circ(r.x+q*8,r.y-7,5.5,'#fff');circ(r.x+q*8,r.y-5,2.5,'#111');line(r.x+q*3,r.y-13,r.x+q*14,r.y-17,'#1a1210',3)}for(let i=-1;i<2;i++)circ(r.x+i*8,r.y+9,1.8,'#fff')}
   if(r.h>0){C.globalAlpha=.55;circ(r.x,r.y,r.r,'#fff');C.globalAlpha=1}}
  for(const c of s.crate){const p=POW[c.k],w=Math.sin(t*1.6+c.p)*.15;at(c.x,c.y,w,()=>{C.fillStyle=p.c;C.beginPath();C.arc(0,-26,26,Math.PI,0);C.closePath();C.fill();poly([-9,-26,0,-52,9,-26],'#ffffff44');line(-25,-26,-10,-8,'#fff',1.5);line(25,-26,10,-8,'#fff',1.5);box(-15,-11,30,26,'#8a5a33',4);frame(-15,-11,30,26,'#4a2a18',2.5,4);txt(p.i,0,3,20,p.c)})}
  if(s.ufo)drawUfo(g,s.ufo);
  crew(g);
  for(const q of s.bl){const c=q.p==='dyn'?'#ff8a5a':q.p==='gat'?'#fff':'#ffe28a';line(q.x,q.y,q.x-q.vx*.022,q.y-q.vy*.022,c,q.p==='dyn'?6:3.5)}
  for(const l of s.L)letter(g,l);
  for(const f of s.fx){const u=f.m?f.l/f.m:Math.min(1,f.l*2.5);if(f.t==='ring'){C.globalAlpha=u;ring(f.x,f.y,lerp(f.z,f.r,u),f.c,2+u*5)}else if(f.t==='glow'){C.globalAlpha=u*(calm?.3:.75);circ(f.x,f.y,f.z*(.55+.45*(1-u)),f.c)}else{C.globalAlpha=u;if(f.t==='fire')circ(f.x,f.y,f.r*(.5+u),f.c);else box(f.x-f.r,f.y-f.r,f.r*2,f.r*2,f.c)}}C.globalAlpha=1;
  for(const f of s.fl){C.globalAlpha=Math.min(1,f.l*2.5);word(f.t,f.x,f.y,f.z*(1+Math.max(0,f.l-.75)*2),f.c)}C.globalAlpha=1;
  bubble(g);head(g);cross(g)}
const word=(t,x,y,z,c)=>{C.font=`700 ${z}px Outfit,sans-serif`;C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';C.strokeStyle='#0a0f1cdd';C.lineWidth=z*.24;C.strokeText(t,x,y);C.fillStyle=c;C.fillText(t,x,y)};
const onEarth=(s,a,h,f)=>at(s.cx+Math.sin(a)*(s.R+h),s.cy-Math.cos(a)*(s.R+h),a,f);
function things(g){const s=g.s,c=Math.round(s.rot/s.pitch),z=g.W<700?.74:1.06;for(let i=Math.max(0,c-1);i<=c+1;i++)for(const[o,n,...p]of SCENE[i%5]){const a=(i+o*.77)*s.pitch-s.rot;if(Math.abs(Math.sin(a)*s.R)>g.W*.5+130)continue;onEarth(s,a,-3,()=>{C.scale(z,z);n==='cactus'?THING.cactus(...p):THING[n](g,...p)})}}
function ground(g){const s=g.s,N=46,half=Math.asin(Math.min(1,(g.W*.5+30)/s.R));
  const body=C.createRadialGradient(s.cx,s.cy,s.R-130,s.cx,s.cy,s.R);const u=s.rot/s.pitch,i=Math.floor(u),f=u-i,cu=mix(UNDER[i%5],UNDER[(i+1)%5],f);body.addColorStop(0,'#101a2c');body.addColorStop(1,cu);C.fillStyle=body;C.beginPath();C.arc(s.cx,s.cy,s.R,-Math.PI/2-half,-Math.PI/2+half);C.lineTo(g.W+30,g.H+20);C.lineTo(-30,g.H+20);C.fill();
  C.lineCap='butt';for(let k=0;k<N;k++){const a=-half+k/N*2*half,w=(a+s.rot)/s.pitch+.5,j=Math.max(0,Math.floor(w)),q=clamp((w-j-.88)/.12,0,1);C.strokeStyle=mix(GROUND[j%5],GROUND[(j+1)%5],q);C.lineWidth=20;C.beginPath();C.arc(s.cx,s.cy,s.R-9,a-Math.PI/2-.002,a+2*half/N-Math.PI/2+.002);C.stroke()}
  C.strokeStyle='#ffffff55';C.lineWidth=2.5;C.beginPath();C.arc(s.cx,s.cy,s.R,-Math.PI/2-half,-Math.PI/2+half);C.stroke();
  /* stones and glowing cables in the soil */
  for(let k=0;k<26;k++){const a=((k*.137*3-s.rot)%(half*2+.2)+(half*2+.2))%(half*2+.2)-half-.1;onEarth(s,a,-34-(k*29%62),()=>k%5?ell(0,0,7+k%4*3,4+k%3*2,'#ffffff16'):(line(-26,0,0,0,'#6ff0ff44',2.5),line(0,0,10,9,'#6ff0ff44',2.5),circ(10,9,3.5,'#6ff0ff88')))}
  for(const o of s.hole){onEarth(s,o.a-s.rot,-3,()=>{ell(0,1,o.r*1.25,6.5,'#1a1016cc');ell(0,2,o.r*.8,3.5,'#ff8a3d'+(o.t<4?'aa':'33'));if(!calm&&o.t<5)for(let k=0;k<3;k++){const v=(g.t*.6+k/3)%1;C.globalAlpha=(1-v)*.35;circ(Math.sin(k*3+g.t)*6,-v*44,5+v*11,'#2a2430');C.globalAlpha=1}})}}
function crew(g){const s=g.s,t=g.t;for(const c of s.cows){if(Math.abs(c.x-s.cx)>g.W*.5+50)continue;const y=gy(s,c.x);cow(c.x,y-c.up+2,ang(s,c.x)+(c.up>0?Math.sin(t*3)*.4:0),t+c.x,c.up>0)}
  s.men.forEach((m,i)=>{const h=hand(s,m),jump=s.joy>0?Math.abs(Math.sin(s.joy*5+i))*14:0,y=gy(s,h.x);
   if(s.up>.05&&s.ph==='ride')at(h.x,y+2,h.a,()=>{C.globalAlpha=s.up;horse(0,0,.95*s.big,t+i*.3,1,['#8a5a33','#e8e0d2','#5b6b8c','#3d2a24'][i],['#3b2414','#c9a86a','#6ff0ff','#1a1210'][i]);C.globalAlpha=1;if(!calm)for(let k=0;k<3;k++){const v=(t*2+k/3)%1;C.globalAlpha=(1-v)*.5;circ(-34-v*42,-4-v*12,5+v*9,'#e8cfae');C.globalAlpha=1}});
   else{C.globalAlpha=.3;ell(h.x,y+1,22,4,'#000');C.globalAlpha=1}
   const riding=s.up>.05&&s.ph==='ride',f=riding?1:m.face,A=riding?-.5+Math.sin(t*9+i)*.2:m.A===undefined?-1.2:m.A;
   at(h.x,y-(riding?s.up*22*s.big:0)-jump+(riding?Math.sin((t+i*.3)*16)*3:0),h.a*.7,()=>{C.scale(f*s.big,s.big);const la=f>0?A-h.a*.7:Math.PI-A+h.a*.7;cowboy(m.m,la,t,{kick:m.kick,flash:m.flash,diz:m.diz,soot:m.soot,joy:s.joy,up:riding,gun:s.pow})})})}
function letter(g,l){const s=g.s,right=g.res&&l.i===g.ok,L=l.r;C.globalAlpha=.24;circ(l.x,l.y,L*1.4,COL[l.i]);C.globalAlpha=1;
  rock(s.wave>5?'lava':'rock',l.v,l.x,l.y,L*1.08,l.a);ring(l.x,l.y,L*.66,COL[l.i],3);
  C.strokeStyle='#140a0c';C.lineWidth=3.5;C.lineCap='round';for(let k=0;k<(4-l.hp)*2;k++){const a=k*2.4+l.k;C.beginPath();C.moveTo(l.x+Math.cos(a)*L*.55,l.y+Math.sin(a)*L*.55);C.lineTo(l.x+Math.cos(a+.25)*L*.8,l.y+Math.sin(a+.25)*L*.8);C.lineTo(l.x+Math.cos(a-.05)*L,l.y+Math.sin(a-.05)*L);C.stroke()}
  if(l.h>0){C.globalAlpha=.5;circ(l.x,l.y,L,'#fff');C.globalAlpha=1}
  C.save();const R0=g.res;g.res=right?{i:l.i,good:true}:null;badge(g,l.x,l.y,L*.52,l.i);g.res=R0;C.restore();
  if(g.W>700){const o=g.opts[l.i];if(!o)return;const w=o[store.mode==='en'&&!g.demo?'de':'en'],max=g.W/4-26;let z=21;C.font=`700 ${z}px Outfit,sans-serif`;const ls=[];let cur='';for(const p of w.split(/\s+/)){const n=cur?cur+' '+p:p;if(C.measureText(n).width>max&&cur){ls.push(cur);cur=p}else cur=n}ls.push(cur);const wd=Math.max(...ls.map(q=>C.measureText(q).width));if(wd>max)z*=max/wd;const ww=Math.min(max,wd)+22,hh=ls.length*25+10,y=l.y+L+10;box(l.x-ww/2,y,ww,hh,right?'#0c4a2ef0':'#081420e8',10);frame(l.x-ww/2,y,ww,hh,right?'#7dffb0':COL[l.i],2,10);ls.forEach((q,k)=>txt(q,l.x,y+18+k*25,z,'#fff'))}}
function drawUfo(g,u){const s=g.s,t=g.t;if(!u.go&&Math.abs(u.x-u.c.x)<30){const y=gy(s,u.c.x),l=C.createLinearGradient(0,u.y,0,y);l.addColorStop(0,'#b6ff8fcc');l.addColorStop(1,'#b6ff8f22');poly([u.x-14,u.y+8,u.x+14,u.y+8,u.x+46,y,u.x-46,y],l)}
  at(u.x,u.y+Math.sin(t*4)*3,Math.sin(t*2)*.08,()=>{C.fillStyle='#bff4ffbb';C.beginPath();C.arc(0,-6,21,Math.PI,0);C.fill();ell(0,-12,8,9,'#7bdc6a');ell(-3.4,-14,2.6,3.6,'#111');ell(3.4,-14,2.6,3.6,'#111');ell(0,-23,14,3,'#3b2414');box(-7,-31,14,8,'#3b2414',3);ell(0,3,44,13,'#59668f');ell(0,-1,44,11,'#aab8e0');for(let k=-2;k<3;k++)circ(k*16,5,3.6,(Math.floor(t*5)+k)%2?'#ffe28a':'#ff7fb4');if(u.h>0){C.globalAlpha=.5;ell(0,0,46,18,'#fff');C.globalAlpha=1}});if(u.go)cow(u.x,u.y+44,.4,t,1)}
function drawBoss(g,b){const t=g.t,r=b.r,ang=!b.sh;if(!calm)for(let k=0;k<3;k++){C.globalAlpha=.12;circ(b.x,b.y,r*(1.18+k*.12+Math.sin(t*3+k)*.03),'#ff6b3d')}C.globalAlpha=1;rock(b.k,1,b.x,b.y,r*1.06,b.a);
  const q=r/92,X=b.x,Y=b.y;for(const d of[-1,1]){circ(X+d*31*q,Y-15*q,17*q,'#fff');const a=Math.atan2(g.s.top-Y,g.s.ax-X);circ(X+d*31*q+Math.cos(a)*7*q,Y-15*q+Math.sin(a)*7*q,8*q,ang?'#c8283c':'#1a1210');line(X+d*12*q,Y-26*q,X+d*52*q,Y-42*q,'#1a1210',8*q)}
  poly([X-r*.93,Y+8*q,X+r*.93,Y+8*q,X+r*.55,Y+62*q,X,Y+104*q,X-r*.55,Y+62*q],'#b01f35');for(let k=0;k<9;k++)circ(X+((k%5)-2)*30*q+(k>4?15*q:0),Y+(24+(k>4?26:0))*q,4*q,'#ffffffcc');if(b.mouth>0)ell(X,Y+44*q,24*q,18*q,'#2a0a10');
  ell(X,Y-r*.84,r*.92,17*q,'#1d1a24');box(X-r*.5,Y-r*1.42,r,r*.58,'#1d1a24',16*q);box(X-r*.5,Y-r*1.02,r,11*q,'#c8283c');C.fillStyle='#e8e0d2';star5(X,Y-r*1.17,12*q);
  if(b.hit>0){C.globalAlpha=.4;circ(X,Y,r,'#fff');C.globalAlpha=1}
  if(b.sh){C.globalAlpha=.16+(b.ping>0?.2:0);circ(X,Y,r*1.36,'#7fd6ff');C.globalAlpha=.85;ring(X,Y,r*1.36,'#aee9ff',3.5);C.globalAlpha=1}
  if(g.s.ph==='quiz')return;const w=Math.min(320,g.W*.5),x=g.W/2-w/2,y=54;box(x-3,y-3,w+6,17,'#0a0f1ccc',8);box(x,y,Math.max(8,w*clamp(b.hp/b.max,0,1)),11,b.sh?'#7fb4d6':'#ff5a6b',6)}
function bubble(g){const b=g.s.bub;if(!b)return;const h=hand(g.s,b.m),z=17;C.font=`700 ${z}px Outfit,sans-serif`;const w=C.measureText(b.t).width+26,x=clamp(h.x,w/2+8,g.W-w/2-8),y=h.y-128*g.s.big;C.globalAlpha=Math.min(1,b.l*3);box(x-w/2,y-16,w,34,'#fffdf5',14);poly([h.x-7,y+16,h.x+7,y+16,h.x,y+28],'#fffdf5');txt(b.t,x,y+2,z,'#2a1a12');C.globalAlpha=1}
/* what the student needs while playing: health of the Earth, wave, power, star */
function head(g){const s=g.s,W=g.W,n=W<700,w=n?150:220;if(g.demo)return;
  box(12,12,w+46,32,'#081420cc',16);circ(29,28,11,'#3a9fe0');poly([22,24,29,19,33,25,28,31,23,30],'#6fd07a');circ(33,33,3,'#6fd07a');box(48,21,w,14,'#22303f',7);const p=s.hpv/100;box(48,21,Math.max(10,w*p),14,p>.55?'#6df0a8':p>.28?'#ffc857':'#ff6b5a',7);txt('Erde',48+w/2,28.5,12,'#0b1520');
  C.font='700 17px Outfit,sans-serif';const t='Welle '+s.wave+'/'+WAVES;box(W-122,12,110,32,'#081420cc',16);txt(t,W-67,29,17,'#ffe28a');
  if(s.combo>5){const m=1+Math.min(4,Math.floor(s.combo/6));word('×'+m,W-46,72,30+Math.min(10,s.ct*4),'#ffb648')}
  if(s.pow){const k=POW[s.pow];box(12,50,n?130:170,24,'#081420cc',12);box(15,53,Math.max(18,((n?130:170)-6)*clamp(s.pw/14,0,1)),18,k.c+'77',9);txt(k.n.replace('!',''),12+(n?65:85),62.5,14,'#fff')}
  const[x,y,r]=starAt(g),f=s.star/100;circ(x,y,r,'#081420d9');C.strokeStyle='#33485a';C.lineWidth=6;C.beginPath();C.arc(x,y,r-4,0,TAU);C.stroke();C.strokeStyle='#ffd65c';C.beginPath();C.arc(x,y,r-4,-Math.PI/2,-Math.PI/2+TAU*f);C.stroke();
  if(f>=1){C.globalAlpha=.35+.25*Math.sin(g.t*5);circ(x,y,r+7,'#ffd65c');C.globalAlpha=1;circ(x,y,r-2,'#ffd65c');txt('YEEHA',x,y-3,17,'#2a1a08');txt(TOUCH?'antippen':'Taste E',x,y+13,11,'#2a1a08')}else{C.fillStyle='#ffd65c55';star5(x,y,19)}
  if(s.ban){const b=s.ban,u=Math.min(1,b.l*3),e=Math.min(1,(b.m-b.l)*7),z=Math.min(50,W/15);C.globalAlpha=u;word(b.t,W/2,g.H*(n?.24:.36),z*(1.25-.25*e),b.c);C.globalAlpha=1}
  if(s.ph==='quiz'&&!g.res&&g.w&&!n&&(store.mode==='de'||store.mode==='en')){const q=store.mode==='en'?g.w.en:g.w.de;let z=24;C.font=`700 ${z}px Outfit,sans-serif`;const m=C.measureText(q).width,mx=W-2*300;if(m>mx)z*=mx/m;const ww=Math.min(m,mx)+40;box(W/2-ww/2,10,ww,40,'#081420e8',20);frame(W/2-ww/2,10,ww,40,'#ffd65c',2,20);txt(q,W/2,31,z,'#ffe28a')}}
function cross(g){const s=g.s;if(g.demo&&!s.near)return;const c=s.near?'#ff5a6b':'#fff',r=s.near?20:16;C.globalAlpha=.9;ring(s.ax,s.ay,r,'#000a',5);ring(s.ax,s.ay,r,c,2.5);for(let i=0;i<4;i++){const a=i*Math.PI/2;line(s.ax+Math.cos(a)*(r-5),s.ay+Math.sin(a)*(r-5),s.ax+Math.cos(a)*(r+7),s.ay+Math.sin(a)*(r+7),c,2.5)}circ(s.ax,s.ay,2.2,c);C.globalAlpha=1}
}
