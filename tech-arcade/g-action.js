/* Action */
game({id:'weltraum',n:'Weltraum-Abwehr',cat:'Action',d:'Schieße das richtige Ufo ab.',h:'Bewege dein Schiff mit den Pfeiltasten, der Maus oder dem Finger. Feuern: Pfeil hoch, Enter oder tippen. Weiche den Strahlen aus.',pad:['left','right','fire'],
 init(g){g.s={x:g.W/2}},ask(g){Object.assign(g.s,{e:shuf([0,1,2,3]).map((i,k)=>({i,k})),sh:[],bo:[],y:80,p:rf(0,6),cd:0,bt:2.5})},
 fire(g){if(g.s.cd<=0){g.s.sh.push({x:g.s.x,y:g.H-70});g.s.cd=.32;beep(900,.06,'square',.03)}},press(g,k){k==='fire'&&this.fire(g)},tap(g){this.fire(g)},
 ex(g,e){return g.W*(e.k+.5)/4+Math.sin(g.s.p)*g.W*.09},ey(g,e){return g.s.y+Math.sin(g.s.p*2+e.k)*14},
 step(g,dt){const s=g.s;s.x=slide(g,s.x,460,dt,30);s.cd-=dt;if(g.lock)return;s.p+=dt*1.1;s.y+=dt*9;s.bt-=dt;if(s.y>g.H-150)return g.hurt('Zu nah!');
  if(s.bt<0){const e=s.e[ri(4)];s.bo.push({x:this.ex(g,e),y:this.ey(g,e)+20});s.bt=rf(1.3,2.4)}
  for(const b of s.sh){b.y-=620*dt;for(const e of s.e)if(!b.d&&dist(b.x,b.y,this.ex(g,e),this.ey(g,e))<38){b.d=1;g.pop(b.x,b.y,COL[e.i]);g.answer(e.i);s.gone=e;return}}s.sh=s.sh.filter(b=>b.y>-10&&!b.d);
  for(const b of s.bo){b.y+=210*dt;if(Math.abs(b.x-s.x)<24&&Math.abs(b.y-(g.H-46))<22)return g.hurt('Getroffen!')}s.bo=s.bo.filter(b=>b.y<g.H)},
 draw(g){const s=g.s;sky(g,'#0b0f2e','#2a1650');stars(g,80,14);circ(g.W*.86,90,54,'#4b3b86');circ(g.W*.86-14,76,54,'#0000');ell(g.W*.86,92,84,12,'#8d7bd055',-.3);
  for(const e of s.e){const x=this.ex(g,e),y=this.ey(g,e);ell(x,y+14,46,15,'#59668f');ell(x,y+9,46,13,'#aab8e0');for(let k=-1;k<2;k++)circ(x+k*24,y+15,3.5,'#ffe28a');badge(g,x,y-8,22,e.i)}
  for(const b of s.sh)box(b.x-2.5,b.y-12,5,20,'#7dfcff',2);for(const b of s.bo)box(b.x-3,b.y-9,6,18,'#ff6b9d',3);
  const y=g.H-46;poly([s.x-30,y+22,s.x,y-28,s.x+30,y+22,s.x,y+10],'#00b2ca');poly([s.x-10,y+12,s.x,y-20,s.x+10,y+12],'#d9fbff');poly([s.x-8,y+16,s.x,y+28+R()*10,s.x+8,y+16],'#ffb347')}});

game({id:'schlange',n:'Datenschlange',cat:'Action',d:'Friss den richtigen Buchstaben und wachse.',h:'Lenke die Schlange mit den Pfeiltasten oder tippe in die Richtung. Der Rand ist offen, aber beiß dir nicht in den Schwanz.',pad:['left','up','down','right'],
 init(g){const n=g.W>g.H?24:16,c=g.W/n;g.s={n,c,m:Math.floor(g.H/c),b:[[5,5],[4,5],[3,5]],d:[1,0],q:[],a:0,gr:0};},
 ask(g,same){const s=g.s;if(same){s.b=[[5,5],[4,5],[3,5]];s.d=[1,0]}s.q=[];s.f=[];for(let i=0;i<4;i++)for(let k=0;k<400;k++){const x=1+ri(s.n-2),y=1+ri(s.m-2);if(s.b.every(b=>Math.abs(b[0]-x)+Math.abs(b[1]-y)>3)&&s.f.every(f=>Math.abs(f.x-x)+Math.abs(f.y-y)>3)){s.f.push({x,y,i});break}}},
 press(g,k){const d={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k],s=g.s;if(!d)return;const l=s.q[s.q.length-1]||s.d;if(l[0]!==-d[0]||l[1]!==-d[1])s.q.length<2&&s.q.push(d)},
 tap(g,x,y){const s=g.s,h=s.b[0],dx=x/s.c-h[0]-.5,dy=y/s.c-h[1]-.5;this.press(g,s.d[0]?(dy>0?'down':'up'):(dx>0?'right':'left'))},
 step(g,dt){const s=g.s;if(g.lock)return;s.a+=dt;if(s.a<.15)return;s.a=0;if(s.q.length)s.d=s.q.shift();const h=[(s.b[0][0]+s.d[0]+s.n)%s.n,(s.b[0][1]+s.d[1]+s.m)%s.m];
  if(s.b.slice(0,-1).some(b=>b[0]===h[0]&&b[1]===h[1]))return g.hurt('Verknotet!');s.b.unshift(h);if(s.gr>0)s.gr--;else s.b.pop();
  const f=s.f.find(f=>f.x===h[0]&&f.y===h[1]);if(f){if(f.i===g.ok)s.gr+=2;g.pop((f.x+.5)*s.c,(f.y+.5)*s.c,COL[f.i]);g.answer(f.i)}},
 draw(g){const s=g.s,c=s.c;sky(g,'#0c2a22','#071a18');for(let y=0;y<=s.m;y++)for(let x=0;x<s.n;x++)if((x+y)%2)box(x*c,y*c,c,c,'#0f342a');
  for(const f of s.f)badge(g,(f.x+.5)*c,(f.y+.5)*c,c*.62,f.i);
  s.b.forEach((b,i)=>{circ((b[0]+.5)*c,(b[1]+.5)*c+2,c*.5,'#0005');circ((b[0]+.5)*c,(b[1]+.5)*c,c*(.52-.1*i/s.b.length),i%2?'#3fd68a':'#5df0a4')});
  const h=s.b[0],x=(h[0]+.5)*c,y=(h[1]+.5)*c,[a,b]=s.d;for(const k of[-1,1]){circ(x+a*c*.18-b*k*c*.22,y+b*c*.18+a*k*c*.22,c*.14,'#fff');circ(x+a*c*.24-b*k*c*.22,y+b*c*.24+a*k*c*.22,c*.07,'#072')}}});

game({id:'sprung',n:'Server-Sprung',cat:'Action',d:'Hüpfe hinauf auf die richtige Plattform.',h:'Bit springt von selbst. Lenke ihn mit links und rechts, der Maus oder dem Finger bis auf die Plattform mit der richtigen Antwort.',pad:['left','right'],
 init(g){g.s={}},ask(g){const {W,H}=g,rows=[H-135,H-250];g.s={x:W/2,y:H-60,v:-560,f:shuf([0,1,2,3]),p:rows.flatMap((y,r)=>[0,1,2].map(k=>({x:W*(k*2+1)/6,y,w:W*.15,m:rf(.6,1.2)*(k%2?1:-1),o:rf(0,6)})))}},
 step(g,dt){const s=g.s,{W,H}=g;if(g.lock)return;for(const p of s.p)p.cx=p.x+Math.sin(g.t*p.m+p.o)*W*.05;s.x=slide(g,s.x,420,dt,18);const oy=s.y;s.v+=1150*dt;s.y+=s.v*dt;if(s.v>0){const land=y=>oy<=y&&s.y>=y,b=y=>{s.y=y;s.v=-590;sTick()};
   for(let k=0;k<4;k++)if(land(H-368)&&Math.abs(s.x-W*(k+.5)/4)<W*.09){s.y=H-368;g.pop(s.x,s.y,COL[s.f[k]]);return g.answer(s.f[k])}
   for(const p of s.p)if(land(p.y)&&Math.abs(s.x-p.cx)<p.w/2+12)return b(p.y);if(s.y>=H-40)b(H-40)}},
 draw(g){const s=g.s,{W,H}=g;sky(g,'#1b2d63','#57b5c9');for(let i=0;i<7;i++){const h=120+(i*97)%190;box(i*W/7+8,H-h,W/7-16,h,'#16365e');for(let k=0;k<h/26-1;k++)box(i*W/7+20,H-h+12+k*26,W/7-40,8,k%3?'#1f4a7a':'#2c6b9c')}
  box(0,H-40,W,40,'#0c2340');box(0,H-40,W,6,'#5fe3f3');for(const p of s.p){const x=p.cx||p.x;box(x-p.w/2,p.y,p.w,16,'#0c2340',6);box(x-p.w/2,p.y,p.w,6,'#e9fbff',3)}
  s.f.forEach((i,k)=>{const x=W*(k+.5)/4;box(x-W*.09,H-368,W*.18,26,'#0c2340',8);box(x-W*.09,H-368,W*.18,8,COL[i],4);badge(g,x,H-324,20,i)});bit(s.x,s.y-22,1,(g.keys.right?1:0)-(g.keys.left?1:0))}});

game({id:'drohne',n:'Drohnenflug',cat:'Action',d:'Fliege durch das richtige Tor.',h:'Gedrückt halten (Pfeil hoch, Enter, Maus oder Finger): Die Drohne steigt. Loslassen: Sie sinkt. Fliege durch das Tor mit der richtigen Antwort und berühre keine Wände.',pad:['fire'],fire:'Steigen',
 init(g){g.s={y:g.H/2,v:0}},ask(g,same){const s=g.s;if(same)s.y=g.H/2;s.v=0;s.x=g.W*1.5;s.f=shuf([0,1,2,3]);s.b={x:g.W*.95,y:rf(120,g.H-120),a:rf(0,6)}},
 step(g,dt){const s=g.s,px=g.W*.2;if(g.lock){s.x-=170*dt;return}const up=g.keys.fire||g.keys.up||g.ptr.down;s.v=clamp(s.v+(up?-760:620)*dt,-260,300);s.y=clamp(s.y+s.v*dt,16,g.H-16);if(s.y<=16||s.y>=g.H-16)s.v=0;
  s.x-=185*dt;s.b.x-=240*dt;const by=s.b.y+Math.sin(g.t*2+s.b.a)*50;if(dist(px,s.y,s.b.x,by)<34)return g.hurt('Vogel!');
  const h=g.H/4;if(s.x<px+22&&s.x>px-40){const k=clamp(s.y/h|0,0,3),r=s.y-k*h;if((k>0&&r<15)||(k<3&&r>h-15))return g.hurt('Wand!');if(s.x<px-12){g.pop(px,s.y,COL[s.f[k]]);g.answer(s.f[k])}}},
 draw(g){const s=g.s,h=g.H/4,px=g.W*.2;sky(g,'#ff9a76','#ffd9a0');circ(g.W*.7,g.H*.55,90,'#fff1c9');for(let i=0;i<6;i++){const x=((i*230-g.t*26)%(g.W+300)+g.W+300)%(g.W+300)-150;poly([x-190,g.H,x,g.H-150-(i%3)*50,x+190,g.H],i%2?'#a34a63':'#8a3c5c')}
  s.f.forEach((i,k)=>{if(k)box(s.x-10,k*h-8,60,16,'#3b2146',5);C.globalAlpha=.28;box(s.x,k*h+8,30,h-16,COL[i]);C.globalAlpha=1;badge(g,s.x+15,k*h+h/2,26,i)});
  const by=s.b.y+Math.sin(g.t*2+s.b.a)*50,w=Math.sin(g.t*14)*12;ell(s.b.x,by,18,10,'#3b2146');poly([s.b.x-6,by-4,s.b.x+4,by-20-w,s.b.x+12,by-2],'#5a3568');poly([s.b.x-18,by-3,s.b.x-30,by+1,s.b.x-17,by+5],'#ffb347');
  at(px,s.y,clamp(s.v/1200,-.25,.25),()=>{line(-26,-8,26,-8,'#213547',5);for(const k of[-1,1]){line(k*26,-8,k*26,-17,'#213547',4);ell(k*26,-18,20*Math.abs(Math.sin(g.t*40))+5,3,'#213547aa')}box(-15,-10,30,20,'#0b6f82',8);circ(6,0,6,'#eafcff');circ(7,0,3,'#072330')})}});

game({id:'bugs',n:'Bug-Klopfer',cat:'Action',d:'Klopfe auf den Bug mit der richtigen Antwort.',h:'Die Käfer kommen kurz aus den Löchern. Klicke oder tippe auf den richtigen, bevor er verschwindet.',
 init(g){const l=g.W>g.H,cx=l?4:2,cy=l?2:4;g.s={h:Array.from({length:8},(_,k)=>({x:g.W*(k%cx+.5)/cx,y:g.H*((k/cx|0)+.62)/cy}))}},ask(g){g.s.b=[];g.s.t=.4;g.s.w=null},
 step(g,dt){const s=g.s;if(g.lock)return;s.t-=dt;for(const b of s.b)b.a+=dt;s.b=s.b.filter(b=>b.a<b.l);if(s.t<0){const free=s.h.map((_,k)=>k).filter(k=>!s.b.some(b=>b.k===k)),mis=[0,1,2,3].filter(i=>!s.b.some(b=>b.i===i));if(free.length&&mis.length){const i=mis.includes(g.ok)&&R()<.4?g.ok:mis[ri(mis.length)];s.b.push({k:free[ri(free.length)],i,a:0,l:rf(1.7,2.5)})}s.t=rf(.35,.75)}},
 hgt(b){return Math.min(1,b.a*5,(b.l-b.a)*5)},
 tap(g,x,y){const s=g.s;s.w={x,y,t:g.t};for(const b of s.b){const h=s.h[b.k];if(dist(x,y,h.x,h.y-34)<58&&this.hgt(b)>.35){g.pop(h.x,h.y-40,COL[b.i]);b.a=.4;b.l=9;return g.answer(b.i)}}beep(140,.06)},
 draw(g){const s=g.s;sky(g,'#3f7d3a','#265a2c');for(let i=0;i<40;i++){const x=(i*211)%g.W,y=(i*i*17)%g.H;line(x,y,x+4,y-10,'#5a9c4c',3)}
  for(let k=0;k<s.h.length;k++){const h=s.h[k];ell(h.x,h.y+4,66,24,'#5b3d22');ell(h.x,h.y,56,18,'#21140b');const b=s.b.find(b=>b.k===k);if(b){const u=this.hgt(b)*62;C.save();C.beginPath();C.rect(h.x-80,h.y-120,160,122);C.clip();const y=h.y+22-u;for(const q of[-1,1]){line(h.x+q*10,y-24,h.x+q*24,y-46,'#2b1420',4);circ(h.x+q*24,y-47,4,'#2b1420');line(h.x+q*28,y+6,h.x+q*48,y-4,'#2b1420',5)}ell(h.x,y+6,36,38,'#8c2338');ell(h.x-6,y,30,32,'#c83a4f');badge(g,h.x,y+4,20,b.i);for(const q of[-1,1]){circ(h.x+q*12,y-22,7,'#fff');circ(h.x+q*12+2,y-21,3,'#111')}C.restore()}ell(h.x,h.y+10,60,9,'#6d4a2a')}
  if(s.w&&g.t-s.w.t<.18)at(s.w.x+16,s.w.y-10,-.7+(g.t-s.w.t)*5,()=>{box(-5,0,10,70,'#c98f4a',4);box(-30,-22,60,30,'#8892a0',7);box(-30,-22,60,8,'#c6ced8',5)})}});

game({id:'kreuzung',n:'Daten-Kreuzung',cat:'Action',d:'Bring Bit durch den Verkehr zum richtigen Port.',h:'Gehe mit den Pfeiltasten oder den Tasten auf dem Bildschirm Schritt für Schritt nach oben. Lass dich nicht überfahren. Oben warten vier Ports.',pad:['left','up','down','right'],
 init(g){g.s={r:7,ch:g.H/7,cw:g.W/8}},ask(g){const s=g.s;s.x=4;s.y=6;s.f=shuf([0,1,2,3]);if(!s.l)s.l=[1,2,4,5].map((y,k)=>({y,v:(k%2?1:-1)*rf(95,170),c:['#ffc857','#ff6b6b','#8fb8ff','#e6eef2'][k],n:g.W>700?3:2,o:rf(0,400)}))},
 cars(g,l){const w=g.W+220;return Array.from({length:l.n},(_,k)=>(((l.o+k*w/l.n)%w)+w)%w-110)},
 press(g,k){const s=g.s;if(k==='left')s.x=Math.max(0,s.x-1);if(k==='right')s.x=Math.min(7,s.x+1);if(k==='down')s.y=Math.min(6,s.y+1);if(k==='up'){s.y--;if(!s.y){const i=s.f[s.x>>1];g.pop((s.x+.5)*s.cw,s.ch/2,COL[i]);g.answer(i)}}sTick()},
 tap(g,x,y){const s=g.s,dx=x-(s.x+.5)*s.cw,dy=y-(s.y+.5)*s.ch;this.press(g,Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},
 step(g,dt){const s=g.s;for(const l of s.l){l.o+=l.v*dt;if(!g.lock&&l.y===s.y&&this.cars(g,l).some(x=>Math.abs(x-(s.x+.5)*s.cw)<60))return g.hurt('Stau!')}},
 draw(g){const s=g.s,{W}=g,h=s.ch;box(0,0,W,g.H,'#28313c');for(const y of[3,6]){box(0,y*h,W,h,'#3c6b4a');for(let i=0;i<12;i++)circ((i*97+30)%W,y*h+12+(i*37)%(h-24),4,'#4f8a5f')}for(const y of[2,5])for(let x=0;x<W;x+=60)box(x,y*h-2,30,4,'#ffffff66');
  s.f.forEach((i,k)=>{box(k*W/4+5,5,W/4-10,h-10,'#10202b',12);frame(k*W/4+5,5,W/4-10,h-10,COL[i],4,12);badge(g,W*(k+.5)/4,h/2,24,i)});
  for(const l of s.l)for(const x of this.cars(g,l)){const y=(l.y+.5)*h,d=Math.sign(l.v);box(x-42,y-18,84,40,'#0005',10);box(x-42,y-22,84,40,l.c,10);box(x+(d>0?6:-26),y-17,20,30,'#12303c',5);box(x+(d>0?36:-42),y-18,6,9,'#fff6c2');box(x+(d>0?36:-42),y+5,6,9,'#fff6c2')}
  bit((s.x+.5)*s.cw,(s.y+.5)*h+4,1.1)}});

game({id:'lampe',n:'Taschenlampe',cat:'Action',d:'Finde die richtige Antwort im dunklen Serverraum.',h:'Der Strom ist weg. Bewege das Licht mit der Maus, dem Finger oder den Pfeiltasten. Klicke auf die richtige Antwort oder drücke Enter, wenn das Licht darauf steht. Auf dem Smartphone: ziehen und auf der Antwort loslassen.',
 init(g){g.s={x:g.W/2,y:g.H/2}},ask(g){const f=shuf([0,1,2,3]);g.s.f=f.map((i,k)=>({i,x:g.W*(k%2?.74:.26)+rf(-1,1)*g.W*.07,y:g.H*(k>1?.76:.26)+rf(-1,1)*g.H*.1,r:rf(-.14,.14)}));g.s.t0=g.t},
 pick(g){const s=g.s,f=s.f.find(f=>Math.abs(f.x-s.x)<100&&Math.abs(f.y-s.y)<48);if(f)g.answer(f.i,100+Math.max(0,60-(g.t-s.t0)*5|0))},
 press(g,k){k==='fire'&&this.pick(g)},up(g,x,y){g.s.x=x;g.s.y=y;this.pick(g)},step(g,dt){const s=g.s;s.x=slide(g,s.x,900,dt,0);s.y=slideY(g,s.y,900,dt,0,g.H)},
 draw(g){const s=g.s,{W,H}=g;box(0,0,W,H,'#33424f');for(let i=0;i<6;i++){const w=W/6;box(i*w+6,10,w-12,H-50,'#1d2933',6);for(let k=0;k<H/34-2;k++){box(i*w+14,22+k*34,w-28,24,'#2b3b48',3);circ(i*w+26,34+k*34,3,(i*7+k*3)%5?'#48d18a':'#ff7b6b')}}box(0,H-40,W,40,'#222d36');
  for(const f of s.f)at(f.x,f.y,f.r,()=>{box(-92,-38,184,80,'#0006',4);box(-94,-42,188,80,'#fff3b0',3);badge(g,-72,-22,13,f.i);wrapTxt(g.opts[f.i][store.mode==='en'?'de':'en'],0,2,160,19,'#1d2933')});
  if(!g.res){const gr=C.createRadialGradient(s.x,s.y,30,s.x,s.y,135);gr.addColorStop(0,'#02070b00');gr.addColorStop(.7,'#02070b70');gr.addColorStop(1,'#02070bfa');C.fillStyle=gr;C.fillRect(0,0,W,H)}}});
function wrapTxt(s,x,y,w,z,f){C.font=`700 ${z}px Outfit,sans-serif`;const out=[''];for(const t of s.split(' ')){const l=out[out.length-1],n=l?l+' '+t:t;if(l&&C.measureText(n).width>w)out.push(t);else out[out.length-1]=n}const m=Math.max(...out.map(l=>C.measureText(l).width));if(m>w)z*=w/m;const q=out.slice(0,3);q.forEach((l,i)=>txt(l,x,y+(i-(q.length-1)/2)*z*1.1,z,f))}
