/* Tech Term Fighter: one-on-one fighting game for the Tech Arcade.
   The student fights for a chosen time (Q_STEPS, default 2 minutes), then one vocabulary question comes up.
   The time between questions can be changed at any moment: side panel, question card, keys + and -.
   Parts: fighters (HERO, FOE), moves (MV), poses (PO), drawing (rig), arenas (ARENA), fight rules (sim), computer player (think),
   question card (askQ), HUD with all controls (mkHud, deck), training (LES, coach), side panel (side). Runs in fixed steps of 1/60 s. No blood, no flashing.
   Picture: the folder fight/ draws everything in 3D (view.js, stage.js, anim.js, body.js; loaded when the game opens).
   The drawings in this file (rig, arena, draw2) are the simple version for devices without 3D graphics. */
{
const FL=455,WORLD=1400,S=1.15,Q_STEPS=[15,30,60,120,180,300,600],INK='#0a1018';
const F=store.fight=Object.assign({who:'ping',every:120,won:0,gq:'auto',hud:'m',swap:false,help:true,tr:false},store.fight||{});if(!Q_STEPS.includes(F.every))F.every=120;
const qName=s=>s<60?`alle ${s} Sekunden`:s===60?'jede Minute':`alle ${s/60} Minuten`;
const clock=t=>{t=Math.max(0,Math.ceil(t));return(t/60|0)+':'+String(t%60).padStart(2,'0')};

/* ---------- fighters ---------- */
const HERO=[
 {id:'ping',sig:["Datenpaket", "Burst-Kick", "Upload-Haken", "Volle Bandbreite"],n:'Ping',t:'Schnell',job:'Netzwerktechnik',say:'Wer zuerst antwortet, gewinnt.',sp:1.16,po:1.04,hp:103,c:'#1fc8e3',skin:'#a86b43',top:'#1495b3',top2:'#7ff0ff',pants:'#22364f',shoe:'#eaf6f9',glove:'#eaf6f9',hair:'#15161f',head:'ping',shot:'Datenpaket'},
 {id:'root',sig:["sudo-Welle", "Kernel-Kick", "Root-Haken", "Kernel Panic"],n:'Root',t:'Stark',job:'Systemadministration',say:'Ich habe alle Rechte.',sp:.88,po:1.05,hp:104,big:1.1,c:'#6fdc6a',skin:'#e9b48b',top:'#2f7a3c',top2:'#c7f59a',pants:'#4a3a2c',shoe:'#22190f',glove:'#8a5a2c',hair:'#a4522a',head:'root',shot:'sudo-Welle'},
 {id:'nova',sig:["Lichtbogen", "Funken-Kick", "Überspannung", "Volllast"],n:'Nova',t:'Ausgewogen',job:'Energie und Hardware',say:'Volle Leistung, ruhige Hand.',sp:1,po:1.03,hp:102,c:'#ff9d4d',skin:'#f0c7a1',top:'#f4efe4',top2:'#ff7a2e',pants:'#f4efe4',shoe:'#d9572a',glove:'#ff7a2e',hair:'#2a1a16',head:'nova',shot:'Lichtbogen'},
 {id:'pixel',sig:["Farbblitz", "Vektor-Kick", "Zoom-Haken", "Full HD"],n:'Pixel',t:'Weite Kicks',job:'Webdesign',say:'Jeder Pixel sitzt.',sp:1.07,po:1,hp:100,kick:14,c:'#ff7eb6',skin:'#c98d62',top:'#6d3fc4',top2:'#ff9fd0',pants:'#2b1c52',shoe:'#ff7eb6',glove:'#ffd65c',hair:'#ff5fa8',head:'pixel',shot:'Farbblitz'}];
const FOE=[
 {id:'bug',sig:["Fehlermeldung", "Crash-Kick", "Stack Overflow", "Systemabsturz"],n:'Bug',sp:.95,po:.85,hp:84,c:'#9be15d',skin:'#6fae3c',top:'#3e6b23',top2:'#d9ff8a',pants:'#29401c',shoe:'#1a2a12',glove:'#9be15d',head:'bug',job:'Programmfehler',say:'Ich verstecke mich in deinem Code!'},
 {id:'spam',sig:["Werbemail", "Pop-up-Kick", "Newsletter-Haken", "Spam-Flut"],n:'Spam',sp:1.05,po:.9,hp:92,c:'#ffcf4a',skin:'#f6efe0',top:'#c9402f',top2:'#ffcf4a',pants:'#5b2230',shoe:'#2a0f16',glove:'#ffcf4a',head:'spam',job:'Werbemüll',say:'Sie haben gewonnen! Klicken Sie hier!'},
 {id:'phish',sig:["Fake-Link", "Hai-Kick", "Angelhaken", "Datenklau"],n:'Phisher',sp:1.02,po:1,hp:98,c:'#58b7ff',skin:'#8fb6c9',top:'#1d4566',top2:'#58b7ff',pants:'#132c42',shoe:'#e0b24a',glove:'#e0b24a',head:'phish',job:'Datendieb',say:'Gib mir nur kurz dein Passwort.'},
 {id:'troja',sig:["Geschenk", "Ramm-Kick", "Hintertür", "Trojanisches Pferd"],n:'Trojaner',sp:.9,po:1.03,hp:104,big:1.08,c:'#e0954a',skin:'#c08a5a',top:'#a5652c',top2:'#ffd98a',pants:'#7a2f22',shoe:'#c99a3e',glove:'#c99a3e',head:'troja',job:'Getarnte Schadsoftware',say:'Ich bin nur ein Geschenk.'},
 {id:'krypt',sig:["Schlüssel", "Sperr-Kick", "Verschlüsselung", "Lösegeld"],n:'Kryptor',sp:.97,po:1.05,hp:110,big:1.16,c:'#c07bff',skin:'#8d8aa8',top:'#35204f',top2:'#c07bff',pants:'#1c1230',shoe:'#6a6785',glove:'#c07bff',head:'krypt',job:'Erpressersoftware',say:'Deine Dateien gehören jetzt mir!'}];
const PLACE=['Serverraum','Dach des Rechenzentrums','Phishing-Hafen','Tor der Trojaner','Tresor von Kryptor'];

/* ---------- moves: start-up, active, recovery (frames), damage, reach, height band, stun ---------- */
const MV={
 punch:{s:4,a:3,r:9,d:5,x:88,y:[95,160],e:146,hs:15,bs:11,kb:4,k:'mid',tier:1,p0:'punch0',p:'punch'},
 punch2:{s:5,a:3,r:12,d:6,x:94,y:[95,160],e:146,hs:17,bs:12,kb:4,k:'mid',tier:1.5,p0:'punch0',p:'punch'},
 kick:{s:7,a:4,r:14,d:8,x:112,y:[75,150],hs:18,bs:14,kb:6,k:'mid',tier:2,p0:'kick0',p:'kick'},
 lpunch:{s:4,a:3,r:8,d:4,x:84,y:[45,90],hs:14,bs:10,kb:4,k:'mid',tier:1,low:1,p0:'crouch',p:'lpunch'},
 sweep:{s:8,a:4,r:19,d:8,x:112,y:[0,40],hs:18,bs:13,kb:5,k:'low',tier:2,low:1,down:1,p0:'crouch',p:'sweep'},
 jpunch:{s:4,a:14,r:4,d:7,x:74,y:[-10,95],hs:19,bs:13,kb:4,k:'high',air:1,p0:'jump',p:'jpunch'},
 jkick:{s:5,a:16,r:4,d:9,x:90,y:[-15,80],hs:21,bs:14,kb:5,k:'high',air:1,p0:'jump',p:'jkick'},
 throw:{s:4,a:2,r:18,d:13,x:62,y:[0,150],hs:0,bs:0,kb:9,k:'throw',down:1,p0:'grab',p:'grab'},
 shot:{s:14,a:2,r:24,d:9,p0:'fire0',p:'fire',special:1},
 rush:{s:9,a:15,r:17,d:11,x:98,y:[50,135],hs:20,bs:16,kb:8,k:'mid',down:1,dx:11,p0:'kick0',p:'rush',special:1},
 rise:{s:5,a:15,r:12,d:12,x:72,y:[60,215],hs:20,bs:16,kb:5,k:'mid',down:1,up:12.6,inv:9,p0:'crouch',p:'rise',special:1},
 super:{s:26,a:44,r:26,d:6,p0:'fire0',p:'fire',special:1},
 /* turbo versions: cost a third of the energy. rushX throws the opponent into the air, so another hit is possible */
 shotX:{s:10,a:2,r:18,d:8,p0:'fire0',p:'fire',special:1,ex:1},
 rushX:{s:7,a:15,r:6,d:11,x:104,y:[40,150],hs:22,bs:18,kb:5,k:'mid',down:1,dx:13,inv:7,launch:11.5,p0:'kick0',p:'rush',special:1,ex:1},
 riseX:{s:4,a:17,r:12,d:16,x:80,y:[50,225],hs:22,bs:18,kb:6,k:'mid',down:1,up:13.2,inv:14,p0:'crouch',p:'rise',special:1,ex:1}};
const baseMv=n=>n?n.replace('X',''):'',EXC=33.3;

/* ---------- poses: angles from straight down, + is forward. t body, h head, arms and legs [upper,lower], rot whole body ---------- */
const P=(t,h,a,b,c,d,r=0)=>[t,h,...a,...b,...c,...d,r];
const PO={
 idle:P(9,0,[42,132],[12,112],[30,-6],[-24,-42]),crouch:P(24,-8,[48,138],[22,122],[84,-24],[34,-76]),
 jump:P(8,0,[62,140],[20,100],[74,-22],[26,-62]),
 punch0:P(-2,0,[-28,96],[30,120],[30,0],[-28,-40]),punch:P(20,-6,[90,91],[-24,96],[42,8],[-38,-46]),
 kick0:P(-10,4,[30,120],[-10,80],[84,-20],[-8,-16]),kick:P(-30,16,[14,96],[-40,40],[106,99],[-4,-10]),
 lpunch:P(28,-10,[88,90],[10,110],[84,-24],[34,-76]),sweep:P(-16,12,[30,100],[-50,-20],[85,83],[72,-62]),
 jpunch:P(28,-6,[62,58],[-20,70],[70,-40],[24,-78]),jkick:P(12,0,[30,104],[-28,50],[66,60],[32,-86]),
 grab:P(20,-4,[86,98],[78,96],[38,4],[-34,-44]),
 fire0:P(-12,6,[-46,36],[-34,46],[34,-8],[-30,-44]),fire:P(26,-10,[89,89],[80,93],[52,4],[-42,-48]),
 rush:P(-46,34,[10,80],[-60,-10],[96,93],[64,-72]),rise:P(-8,-14,[172,177],[-14,70],[66,-34],[-12,-22]),
 hit:P(-24,-22,[6,58],[-26,24],[22,2],[-18,-32]),hitlow:P(38,24,[30,70],[10,50],[30,-14],[-16,-44]),
 block:P(-8,4,[66,166],[50,152],[30,-4],[-28,-40]),lblock:P(14,0,[64,164],[50,152],[84,-24],[34,-76]),
 fall:P(-14,-20,[110,130],[70,96],[40,10],[14,-12],-72),down:P(0,0,[40,20],[-26,-30],[12,2],[-6,-10],-90),
 win:P(-4,-8,[166,174],[-22,70],[16,2],[-16,-14]),win2:P(4,0,[36,138],[30,134],[12,2],[-12,-16])};

/* ---------- drawing ---------- */
const lite=(c,p)=>mix(c,'#ffffff',p),dark=(c,p)=>mix(c,'#050810',p),mc={};
function mix(a,b,p){const k=a+b+p;if(mc[k])return mc[k];const n=x=>[1,3,5].map(i=>parseInt(x.substr(i,2),16)),A=n(a),B=n(b);return mc[k]='#'+A.map((v,i)=>Math.round(v+(B[i]-v)*p).toString(16).padStart(2,'0')).join('')}
function hull(x,y,r,a,b,q,f){const an=Math.atan2(b-y,a-x);C.fillStyle=f;C.beginPath();C.arc(x,y,r,an+Math.PI/2,an-Math.PI/2);C.arc(a,b,q,an-Math.PI/2,an+Math.PI/2);C.closePath();C.fill()}
/* one limb with dark outline and a light edge */
function limb(x,y,r,a,b,q,f){hull(x,y,r+2.6,a,b,q+2.6,INK);hull(x,y,r,a,b,q,f);const an=Math.atan2(b-y,a-x)-Math.PI/2,s=Math.cos(an)*-.45+Math.sin(an)*-.9>0?1:-1,ux=Math.cos(an)*s,uy=Math.sin(an)*s;hull(x+ux*r*.38,y+uy*r*.38,r*.42,a+ux*q*.38,b+uy*q*.38,q*.4,lite(f,.2))}
const dot=(x,y,r,f)=>{circ(x,y,r+2.6,INK);circ(x,y,r,f)};
const eye=(x,y,s,hurt)=>{if(hurt){line(x-3.5,y-3,x+3.5,y+3,INK,2.4);line(x-3.5,y+3,x+3.5,y-3,INK,2.4)}else{ell(x,y,3.6,4.2*s,'#fff');circ(x+1.2,y+.4,2.1,INK)}};
function face(d,hurt,mad){dot(0,-15,16,d.skin);circ(-5,-20,8,lite(d.skin,.12));circ(0,-15,15,'#0000');eye(3,-16,1,hurt);eye(11,-16,1,hurt);line(-1,mad?-23:-22,6,mad?-20:-23,INK,2.6);line(9,mad?-20:-23,15,mad?-23:-22,INK,2.6);
  if(hurt)ell(8,-6,3.4,3.8,INK);else line(5,-6.5,11,mad?-7.5:-8,INK,2.4)}
const band=(x,y,c,t,v,n=30)=>{for(const k of[0,1]){C.strokeStyle=INK;C.lineWidth=9;C.lineCap='round';for(const w of[1,0]){if(!w){C.strokeStyle=c;C.lineWidth=5}C.beginPath();C.moveTo(x,y);C.quadraticCurveTo(x-n*.5,y+4+Math.sin(t*7+k)*6,x-n+k*6,y+12+k*8+Math.sin(t*6+k*2)*7-v*3);C.stroke()}}};
const HEAD={
 ping(d,h,t,v){face(d,h,1);for(const[x,y,a,b]of[[-14,-20,-24,-28],[-10,-28,-17,-41],[-2,-31,-3,-46],[7,-30,13,-42]])poly([x-6,y+4,a,b,x+7,y],INK);poly([-16,-16,-22,-27,-13,-26,-15,-38,-6,-31,-2,-43,4,-31,13,-39,13,-26,16,-22,4,-26,-9,-22],d.hair);line(-9,-31,-1,-37,'#39405c',3);C.strokeStyle=d.c;C.lineWidth=4;C.beginPath();C.arc(-1,-16,18,-2.6,-.7);C.stroke();dot(-5,-14,6.5,d.c);circ(-5,-14,3,'#eaffff');line(-3,-9,8,-2,d.c,2.6)},
 root(d,h){face(d,h,1);poly([-14,-12,-9,-2,-3,9,7,12,15,4,17,-9,12,-11,5,-10,-2,-13,-9,-19],INK);poly([-12,-12,-7,-3,-2,7,7,9,13,2,15,-7,11,-9,5,-8,-3,-11,-8,-17],d.hair);line(5,-5,11,-5.5,INK,2.4);line(0,2,5,6,lite(d.hair,.25),2.4);C.fillStyle=INK;C.beginPath();C.arc(0,-18,19,Math.PI*.98,.02);C.fill();C.fillStyle=d.top;C.beginPath();C.arc(0,-19,16.5,Math.PI*.98,.02);C.fill();box(-16.5,-22,33,4,d.top2);poly([-15,-21,-29,-15,-25,-8,-14,-17],d.top)},
 nova(d,h,t,v){C.lineCap='round';for(const[w,c]of[[14,INK],[9,d.hair]]){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(-11,-26);C.quadraticCurveTo(-34,-30+Math.sin(t*5)*4,-38-v*2,-2+Math.sin(t*5+1)*7);C.stroke()}face(d,h,1);C.fillStyle=INK;C.beginPath();C.arc(-1,-17,19,2.75,-.12);C.fill();C.fillStyle=d.hair;C.beginPath();C.arc(-1,-18,17,2.75,-.18);C.quadraticCurveTo(4,-26,-8,-18);C.fill();line(-10,-29,0,-33,'#6b4a3e',3);box(-16,-24,33,5,d.top2);band(-15,-22,d.top2,t,v,26)},
 pixel(d,h,t){poly([-19,-22,-22,-1,-9,3,-6,-14],INK);face(d,h,1);poly([-17,-20,-19,-3,-9,0,-7,-15,-2,-23,14,-22,17,-19,14,-32,2,-37,-12,-33],INK);poly([-15,-20,-17,-4,-10,-2,-8,-16,-2,-25,13,-24,12,-30,2,-34,-11,-31],d.hair);line(-9,-29,4,-31,lite(d.hair,.45),3.4);if(!h){box(-3,-21.5,22,10,INK,4);box(-1,-20,18.5,7,'#ffd65c',3);line(2,-18.5,7,-18.5,'#fff',2)}},
 bug(d,h,t){for(const k of[0,1]){C.strokeStyle=INK;C.lineWidth=4;C.beginPath();C.moveTo(k*8-2,-30);C.quadraticCurveTo(k*12,-46,14+k*12,-46+Math.sin(t*6+k)*4);C.stroke();dot(14+k*12,-46+Math.sin(t*6+k)*4,3.5,d.top2)}dot(0,-16,18,d.skin);C.fillStyle=d.top;C.beginPath();C.arc(0,-16,17.6,2.7,5.6);C.fill();ell(-6,-26,7,3.5,lite(d.top,.3),-.5);if(h){eye(4,-17,1,1);eye(14,-17,1,1)}else{ell(4,-18,6.5,8,'#ffef9a',.2);ell(15,-18,5,7,'#ffef9a',-.1);circ(6,-17,2.8,INK);circ(16,-17,2.4,INK)}poly([4,-6,9,1,11,-6],'#fff');poly([11,-6,15,0,17,-7],'#fff')},
 spam(d,h,t){box(-22,-37,46,34,INK,6);box(-19,-34,40,28,d.skin,4);poly([-19,-34,21,-34,1,-17],'#e5d9bf');line(-18,-33,1,-17,INK,2.6);line(20,-33,1,-17,INK,2.6);dot(1,-17,6,d.top);if(h){eye(-7,-13,1,1);eye(12,-13,1,1)}else{ell(-7,-14,4,3,INK);ell(13,-14,4,3,INK);circ(-6,-14.5,1.4,d.c);circ(14,-14.5,1.4,d.c)}C.strokeStyle=INK;C.lineWidth=2.6;C.beginPath();C.arc(4,-12,6,.2,2.6);C.stroke();ell(23,-35,6,6,'#ff3b30')},
 phish(d,h,t){dot(0,-15,15,d.skin);C.fillStyle=INK;C.beginPath();C.ellipse(-2,-17,22,24,0,0,TAU);C.fill();C.fillStyle=d.top;C.beginPath();C.ellipse(-2,-17,19.5,21.5,0,0,TAU);C.fill();ell(5,-15,12.5,15,'#07131f');if(h){C.strokeStyle='#8fd8ff';C.lineWidth=2.4;for(const x of[3,12]){line(x-3,-19,x+3,-13,'#8fd8ff',2.4);line(x-3,-13,x+3,-19,'#8fd8ff',2.4)}}else{poly([-1,-19,6,-15,0,-14],'#8fe4ff');poly([15,-19,9,-15,14,-14],'#8fe4ff')}poly([-8,-37,-20,-46,-15,-29],d.top);C.strokeStyle='#e8eef2';C.lineWidth=3;const s=Math.sin(t*3)*3;C.beginPath();C.moveTo(-18,-45);C.quadraticCurveTo(-34,-46,-33+s,-28);C.stroke();C.beginPath();C.arc(-37+s,-24,5,0,3.6);C.stroke()},
 troja(d,h,t,v){face(d,h,1);poly([-24,-16,-30,-38,-14,-50,8,-52,20,-44,6,-40,-4,-36,-14,-20],INK);poly([-22,-18,-27,-37,-13,-47,8,-49,14,-45,4,-42,-7,-38,-16,-22],'#c4362b');C.fillStyle=INK;C.beginPath();C.arc(0,-18,20,2.6,.05);C.lineTo(18,-12);C.lineTo(3,-22);C.lineTo(3,-2);C.lineTo(-13,2);C.fill();C.fillStyle=d.glove;C.beginPath();C.arc(0,-18,17.5,2.6,-.02);C.lineTo(5,-24);C.lineTo(0,-22);C.lineTo(0,-4);C.lineTo(-12,-1);C.fill();line(-10,-28,2,-32,'#fff0b8',3.4);line(9,-25,11,-12,INK,6);line(9,-25,11,-13,d.glove,3)},
 krypt(d,h,t){C.strokeStyle=INK;C.lineWidth=13;C.beginPath();C.arc(1,-32,13,Math.PI,0);C.stroke();C.strokeStyle='#cfd0e2';C.lineWidth=7.5;C.beginPath();C.arc(1,-32,13,Math.PI,0);C.stroke();box(-21,-35,45,37,INK,9);box(-18,-32,39,31,'#5d5880',7);box(-16,-30,35,7,'#8783ad',4);if(h){for(const x of[-5,12]){line(x-4,-22,x+4,-15,d.c,3);line(x-4,-15,x+4,-22,d.c,3)}}else{poly([-11,-23,0,-18,-1,-14,-10,-16],d.c);poly([20,-23,9,-18,10,-14,18,-16],d.c)}circ(4,-11,3.4,INK);poly([4,-11,1,-3,7,-3],INK)}};
const L1=40,L2=40,TO=52,A1=27,A2=27,rad=a=>a*Math.PI/180,sn=a=>Math.sin(rad(a)),cs=a=>Math.cos(rad(a));
/* draws one fighter; f.q = current pose, feet always touch the ground unless in the air */
function rig(d,q,o={}){
  const[t,h,a1,a2,b1,b2,c1,c2,e1,e2,rot]=q,hurt=o.hurt,T=o.t||0,v=o.v||0,z=(d.big||1)*S;
  const r=clamp(-rot/90,0,1),stand=Math.max(L1*cs(c1)+L2*cs(c2),L1*cs(e1)+L2*cs(e2)),hip=(stand+7)*(1-r)+17*r;
  C.save();C.scale(z,z);C.translate(0,-(o.air?Math.max(hip*.5+22,40)*(1-r)+17*r:hip));C.rotate(rad(rot));
  const shx=sn(t)*TO,shy=-cs(t)*TO,fat=d.big?1.18:1,P2=dark(d.pants,.32),K2=dark(d.skin,.28);
  const leg=(u,l,p,sh)=>{const kx=sn(u)*L1,ky=cs(u)*L1,fx=kx+sn(l)*L2,fy=ky+cs(l)*L2;limb(0,0,12*fat,kx,ky,9.5*fat,p);limb(kx,ky,9.5*fat,fx,fy,8*fat,p);const w=clamp(l,-50,100);C.save();C.translate(fx,fy);C.rotate(-rad(w>60?w:w*.35));box(-9,-5,25,14,INK,6);box(-6.5,-3,20,9.5,sh,4);C.restore()};
  const arm=(u,l,s,k,gl)=>{const ex=shx+sn(u)*A1,ey=shy+cs(u)*A1,hx=ex+sn(l)*A2,hy=ey+cs(l)*A2;limb(shx,shy+3,10*fat,ex,ey,7.5*fat,s);limb(ex,ey,7*fat,hx,hy,6*fat,k);dot(hx+sn(l)*4,hy+cs(l)*4,8.6*fat,gl);circ(hx+sn(l)*4-2,hy+cs(l)*4-3,3,lite(gl,.4));return[hx,hy]};
  arm(b1,b2,dark(d.top,.35),K2,dark(d.glove,.3));leg(e1,e2,P2,dark(d.shoe,.3));leg(c1,c2,d.pants,d.shoe);
  C.save();C.rotate(rad(t));hull(0,0,15.6*fat,2,-TO+7,20.6*fat,INK);hull(0,0,13*fat,2,-TO+7,18*fat,d.top);hull(5,-4,5,8,-TO+8,8,lite(d.top,.16));
  poly([4,-TO-8,19*fat,-TO+6,7,-24],d.top2);poly([8,-TO-6,17*fat,-TO+5,9,-32],d.head==='phish'||d.head==='krypt'?dark(d.top,.3):d.skin);box(-14*fat,-5,29*fat,8,INK,3);box(-13*fat,-4,27*fat,5.5,d.top2,2);C.restore();
  limb(shx,shy-2,7,shx+sn(t)*8,shy-9,7,d.skin);
  C.save();C.translate(shx+sn(t)*6,shy-8);C.rotate(rad(t*.5+h*.7));C.scale(1.12,1.12);HEAD[d.head](d,hurt,T,v);C.restore();
  const hand=arm(a1,a2,d.top,d.skin,d.glove);C.restore();return hand;
}

/* ---------- arenas (painted once, wider than the screen) ---------- */
const ART=[];
function arena(i){if(ART[i])return ART[i];const c=document.createElement('canvas');c.width=WORLD;c.height=560;const pc=C;C=c.getContext('2d');const g={W:WORLD,H:560,t:0},gr=(a,b,y0=0,y1=560)=>{const l=C.createLinearGradient(0,y0,0,y1);l.addColorStop(0,a);l.addColorStop(1,b);return l};let sd=7+i*13;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const tiles=(a,b,ln)=>{C.fillStyle=gr(a,b,385,560);C.fillRect(0,385,WORLD,175);for(let k=-14;k<=14;k++)line(700+k*76,385,700+k*175,560,ln,2);for(const y of[392,404,422,450,490,538])line(0,y,WORLD,y,ln,2)};
  try{
  if(i===0){C.fillStyle=gr('#06202c','#0c3a4a');C.fillRect(0,0,WORLD,560);for(let k=0;k<9;k++)box(60+k*160,0,90,9,'#c8fbff');
    for(let k=0;k<11;k++){const x=8+k*128;box(x,72,112,318,'#04121a',6);box(x+5,78,102,306,'#0d2836',4);for(let r=0;r<13;r++){const y=85+r*23;box(x+11,y,90,17,'#071922',2);for(let j=0;j<5;j++)box(x+16+j*9,y+6,6,5,rn()<.5?'#0b3a4c':rn()<.7?'#35e0b0':'#5fe3f3',1);line(x+66,y+8,x+94,y+8,'#1a4254',5)}}
    for(let k=0;k<6;k++){C.strokeStyle=['#ff9d4d','#5fe3f3','#ff7eb6'][k%3];C.lineWidth=5;C.beginPath();C.moveTo(k*260-40,30);C.quadraticCurveTo(k*260+90,84,k*260+220,30);C.stroke()}tiles('#12505f','#08222c','#1c7486')}
  if(i===1){C.fillStyle=gr('#120b33','#c2557a',0,420);C.fillRect(0,0,WORLD,560);stars(g,70);circ(1030,110,58,'#ffe9c4');circ(1012,96,13,'#f3d3a6');circ(1052,128,9,'#f3d3a6');
    for(const[l,col,w]of[[0,'#4c2560','#ffb45e'],[1,'#22133d','#ffd98a']])for(let x=-20;x<WORLD;){const bw=70+rn()*80,bh=(l?90:150)+rn()*130,y=400-bh;box(x,y,bw,bh,col);for(let a=x+10;a<x+bw-12;a+=17)for(let b=y+12;b<385;b+=22)if(rn()<.42){C.globalAlpha=l?.95:.5;box(a,b,8,11,w)}C.globalAlpha=1;if(rn()<.3)line(x+bw/2,y,x+bw/2,y-34,col,4);x+=bw+(l?8:-6)}
    box(0,368,WORLD,20,'#3a3450');box(0,364,WORLD,7,'#6b628a');for(const x of[150,1190]){box(x,268,120,104,'#59607c',6);box(x+6,274,108,92,'#424a66',4);circ(x+60,320,36,'#272d44');for(let a=0;a<6;a++)at(x+60,320,a*TAU/6,()=>ell(18,0,16,6,'#7e88a8'))}tiles('#514a6e','#221d38','#6d648e')}
  if(i===2){C.fillStyle=gr('#ff9a5a','#ffdf9a',0,300);C.fillRect(0,0,WORLD,560);circ(620,250,72,'#fff3c4');C.fillStyle=gr('#e28a63','#1c6a80',250,390);C.fillRect(0,250,WORLD,140);for(let k=0;k<90;k++){C.globalAlpha=.55;box(rn()*WORLD,258+rn()*126,20+rn()*60,2.5,'#fff0c8')}C.globalAlpha=1;
    poly([250,252,290,214,440,214,470,252],'#7a3a4a');box(330,178,50,38,'#e8d8c8');box(345,150,14,30,'#c9402f');
    const cr=(x,f)=>{C.save();C.translate(x,0);C.scale(f,1);box(0,90,18,300,'#b5432c');box(56,90,18,300,'#b5432c');for(let y=100;y<380;y+=46){line(9,y,65,y+44,'#8d2f20',5)}box(-150,74,310,18,'#d9583a');line(-120,92,-120,190,'#4a2a22',3);box(-146,190,56,34,'#2f7f8f');C.restore()};cr(1040,1);cr(150,-1);
    for(const[x,y,w,c]of[[500,330,170,'#2f7f8f'],[545,274,150,'#d9a03a'],[900,330,170,'#b5432c'],[1240,322,180,'#3a8f62'],[-30,326,170,'#d9a03a']]){box(x,y,w,58,c,3);for(let a=x+9;a<x+w-6;a+=14)line(a,y+7,a,y+51,dark(c,.28),4)}
    C.fillStyle=gr('#8a5a3a','#3f2618',385,560);C.fillRect(0,385,WORLD,175);for(const y of[385,402,424,456,500])line(0,y,WORLD,y,'#2e1a10',4);for(let k=0;k<40;k++){const y=[393,413,440,478,526][k%5];line(rn()*WORLD,y,rn()*WORLD,y,'#a06d48',1.5)}for(let x=60;x<WORLD;x+=210){box(x-12,350,24,44,'#4a2d1c',5);ell(x,350,12,5,'#a06d48')}}
  if(i===3){C.fillStyle=gr('#4aa8d8','#fbe3b0',0,360);C.fillRect(0,0,WORLD,560);circ(240,90,40,'#fffbe0');for(let k=0;k<6;k++){const x=rn()*WORLD,y=40+rn()*90;for(const[a,b,r]of[[0,0,26],[28,-8,32],[60,2,24]])ell(x+a,y+b,r*1.4,r*.6,'#ffffffcc')}
    poly([0,340,200,270,420,330,700,262,980,332,1200,280,1400,330,1400,400,0,400],'#dba566');box(0,300,WORLD,90,'#c98f52');for(let y=304;y<390;y+=22)for(let x=(y/22|0)%2*30-30;x<WORLD;x+=60)frame(x,y,60,22,'#a97138',2);for(let x=0;x<WORLD;x+=70)box(x,280,42,24,'#c98f52');
    box(560,150,300,240,'#b67b42');box(590,190,240,200,'#3a2416',10);box(545,130,330,30,'#d9a565',4);
    C.save();C.translate(712,382);const wd='#8d5a2c',w2='#6d4320';for(const x of[-62,-40,44,64])box(x-8,-84,17,84,w2,4);ell(0,-104,86,42,wd);for(let k=-3;k<4;k++)line(k*22,-104-36*Math.sqrt(1-(k/3.9)**2),k*22,-104+36*Math.sqrt(1-(k/3.9)**2),w2,3);poly([48,-120,78,-196,112,-188,128,-160,108,-158,92,-104],wd);poly([48,-124,62,-196,80,-204,74,-150],w2);circ(100,-176,4,'#ffd65c');box(-26,-116,44,26,'#1c120a',4);for(let k=0;k<4;k++)box(-20+k*9,-108,6,10,'#ffd65c');for(const x of[-62,62])dot(x,0,13,w2);C.restore();
    for(const x of[90,330,1060,1290]){box(x-24,120,48,270,'#efe2c4');for(const a of[-14,0,14])line(x+a,136,x+a,380,'#cdb98e',4);box(x-36,104,72,20,'#fff4d8',4);box(x-34,374,68,16,'#fff4d8',3)}tiles('#e0b67a','#9a6636','#b98a52')}
  if(i===4){C.fillStyle=gr('#160a2a','#3a1b5e');C.fillRect(0,0,WORLD,560);for(let k=0;k<12;k++)for(let r=0;r<4;r++){box(k*120+4,r*98+4,112,90,'#2a1546',5);frame(k*120+14,r*98+14,92,70,'#45256e',3,4);circ(k*120+60,r*98+49,8,'#6b3fa8');box(k*120+57,r*98+49,6,16,'#6b3fa8')}
    circ(700,212,186,'#0d0618');circ(700,212,172,'#6d6790');circ(700,212,150,'#494368');for(let a=0;a<16;a++)circ(700+Math.cos(a*TAU/16)*161,212+Math.sin(a*TAU/16)*161,7,'#cfd0e2');ring(700,212,112,'#8a84b4',10);for(let a=0;a<4;a++)at(700,212,a*TAU/8,()=>box(-88,-7,176,14,'#a9a4cc',7));circ(700,212,34,'#cfd0e2');circ(700,212,20,'#c07bff');
    for(const x of[120,360,1040,1280])for(let y=-10;y<330;y+=26)at(x+Math.sin(y)*2,y,(y/26|0)%2?0:.35,()=>{C.strokeStyle='#0c0518';C.lineWidth=11;C.beginPath();C.ellipse(0,0,9,16,0,0,TAU);C.stroke();C.strokeStyle='#8a84b4';C.lineWidth=5;C.stroke()});tiles('#4a2a78','#1a0d30','#6b41a6')}
  const sh=C.createLinearGradient(0,380,0,412);sh.addColorStop(0,'#0007');sh.addColorStop(1,'#0000');C.fillStyle=sh;C.fillRect(0,385,WORLD,28);
  }finally{C=pc}return ART[i]=c}
/* robots watch from the back and cheer after a K.O. */
const FANS=[['#00b2ca',.8],['#ff9d4d',.7],['#8fe388',.85],['#ff7eb6',.72],['#c9b2ff',.8]];
function fans(s,g){const up=s.ph==='ko'?1:s.cheer>0?.6:0;for(let i=0;i<9;i++){const[c,z]=FANS[i%5],x=80+i*156+(i%2)*24;if(Math.abs(x-700)<120&&s.k>2)continue;const j=calm?0:Math.abs(Math.sin(g.t*(3+up*5)+i*1.7))*(3+up*16);ell(x,400,20*z,4,'#0006');bit(x,384-j,z,x<s.mid?.7:-.7,dark(c,.25))}}

/* ---------- fight ---------- */
const mk=(d,x,dir,cpu)=>({d,x,y:0,vx:0,vy:0,dir,cpu,hp:100,red:100,en:0,st:'idle',n:0,mv:null,q:[...PO.idle],in:{},buf:null,inv:0,combo:0,ct:0,dirs:[],think:0,wins:0,dodge:0,gd:100,gt:0,jg:0,tb:0});
const live0=s=>s.ph==='fight'&&!s.card,busy=f=>f.st!=='idle'&&f.st!=='walk'&&f.st!=='crouch'&&f.st!=='guard',
 blocks=f=>!!(f.in.block||!f.cpu&&f.in.fire),lowSt=o=>o.st==='crouch'||o.low&&(o.st==='blk'||o.st==='guard')||o.st==='atk'&&MV[o.mv].low;
const set=(f,st,mv)=>{f.st=st;f.n=0;f.mv=mv||null;f.done=0};
const call=(s,f,t)=>{s.calls=(s.calls||[]).filter(c=>c.f!==f);s.calls.push({f,t,n:0})};
const fx=(s,k,x,y,c,o={})=>s.fx.push(Object.assign({k,x,y,c,n:0,a:R()*TAU},o));
/* air: whoosh of a strike or a fall, as filtered noise */
const air=(v,f0,f1,d)=>{if(!store.snd)return;try{beep(1,.001,'sine',.0001);const n=AC.createBufferSource(),b=air.b||(air.b=(()=>{const q=AC.createBuffer(1,AC.sampleRate/2,AC.sampleRate),a=q.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;return q})()),l=AC.createBiquadFilter(),a=AC.createGain(),t=AC.currentTime;n.buffer=b;l.type='bandpass';l.Q.value=1.3;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(v,t+d*.3);a.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(l).connect(a).connect(AC.destination);n.start(t);n.stop(t+d)}catch(e){}};
let nb=null;const thud=(v=.12,f=500)=>{if(!store.snd)return;try{beep(f<400?62:92,.16,'sine',v*1.5);beep(f<400?124:180,.06,'triangle',v*.6);if(!AC)return;if(!nb){nb=AC.createBuffer(1,4000,AC.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<4000;i++)a[i]=(R()*2-1)*(1-i/4000)**2}const b=AC.createBufferSource(),l=AC.createBiquadFilter(),a=AC.createGain();b.buffer=nb;l.type='lowpass';l.frequency.value=f*4;a.gain.value=v*1.6;b.connect(l).connect(a).connect(AC.destination);b.start()}catch(e){}};
/* ---------- training: twelve short lessons; the needed controls light up ---------- */
const LES=[
 {e:'walk',n:2,k:['left','right'],t:'Geh nach links und nach rechts',h:'Halte das Steuerkreuz oder die Tasten A und D.'},
 {e:'jump',n:2,k:['up'],t:'Spring zweimal',h:'Steuerkreuz nach oben oder Taste W.'},
 {e:'dash',n:2,k:['dl','dr'],t:'Mach zwei schnelle Schritte',h:'Tasten Q und E. Damit weichst du auch aus.'},
 {e:'punch',n:3,k:['punch'],t:'Triff dreimal mit dem Schlag',h:'Geh nah heran und drück Schlag (J).'},
 {e:'kick',n:2,k:['kick'],t:'Triff zweimal mit dem Kick',h:'Der Kick (K) reicht weiter als der Schlag.'},
 {e:'block',n:2,k:['block'],t:'Blocke zwei Angriffe',h:'Halte Blocken (Leertaste). Blockst du zu lange, bricht im Kampf deine Deckung.'},
 {e:'throw',n:1,k:['throw'],t:'Wirf deinen Gegner',h:'Geh ganz nah heran und drück Wurf (U). Das hilft gegen Gegner, die blocken.'},
 {e:'combo',n:1,k:['punch','kick'],t:'Lande eine Kombo mit drei Treffern',h:'Drück schnell nacheinander: Schlag, Schlag, Kick.'},
 {e:'shot',n:1,k:['shot'],t:'Triff mit dem Geschoss',h:'Geschoss (L) trifft auch aus der Ferne.'},
 {e:'rise',n:1,k:['rise'],t:'Triff mit dem Haken',h:'Haken (S und L) trifft Gegner, die springen.'},
 {e:'turbo',n:1,k:['turbo','rush'],t:'Triff mit einem Turbo-Kick',h:'Drück erst Turbo (O), dann Sprungkick. Turbo kostet ein Drittel deiner Energie.'},
 {e:'super',n:1,k:['super'],t:'Setz deinen Super ein',h:'Volle Energie, dann Super (I). Im Kampf füllt eine richtige Antwort die Energie.'}];
function T(s,e){const t=s.tr;if(!t||t.w||t.free)return;const l=LES[t.i];if(!l||l.e!==e)return;if(s.n-(t.at||-9)<8)return;t.at=s.n;t.n++;beep(740+t.n*90,.1,'triangle',.07);if(t.n>=l.n){t.w=70;sGood()}}
function coach(s,a,b){const t=s.tr,l=LES[t.i],ds=Math.abs(a.x-b.x);b.in={};a.gd=100;if(a.ct<=0)a.hp=Math.min(100,a.hp+.6);if(b.ct<=0)b.hp=Math.min(100,b.hp+.8);if(t.free||t.i>9)a.en=Math.min(100,a.en+(t.free?.25:4));
  if(t.w){if(--t.w===0){t.i++;t.n=t.l=t.r=0;if(t.i>=LES.length)trained(s,s.g)}return}if(!l)return;
  if(l.e==='walk'&&a.st==='walk'){const k=a.vx<0?'l':'r';if(++t[k]===22)T(s,'walk')}
  if(l.e==='block'&&!busy(b)){if(ds>96)b.in[a.x<b.x?'left':'right']=1;else if((t.q=(t.q||0)+1)>70){t.q=0;b.buf={b:R()<.5?'punch':'kick',t:9}}}}
const jump=(s,d)=>{const t=s.tr;if(!t||t.free)return;t.w=0;t.n=t.l=t.r=0;t.i=t.i+d;if(t.i>=LES.length)trained(s,s.g)};
function trained(s,g){F.tr=true;save();s.nk=s.nk||0;card(s,'end',`<div style="--k:${s.f[0].d.c}"><img src="fight/img/${s.f[0].d.id}.webp" alt=""><div><h2>Training geschafft!</h2><p>Du kennst jetzt alle Angriffe. Dein erster Gegner heißt <b>${FOE[s.nk].n}</b>.</p><div class="bt"><button class="go" data-a="fight">Kampf starten</button><button data-a="free">Frei üben</button><button data-a="pick">Kämpfer wechseln</button></div></div></div>`)}
function begin(s,f,name){if(name==='super'){if(f.en<100)return false;f.en=0;s.flash=1;s.stop=22;s.by=f;beep(220,.5,'sawtooth',.05);beep(660,.4,'triangle',.07,.12)}if(name.startsWith('shot')&&s.shots.some(p=>p.o===f))return false;
  const ex=MV[name].ex;if(ex){f.en=Math.max(0,f.en-EXC);f.tb=0;fx(s,'guard',f.x,FL-90,'#ffd65c');beep(330,.16,'sawtooth',.04);beep(660,.2,'triangle',.06,.05)}
  if((ex||name==='super')&&!s.demo)call(s,f,f.d.sig[['shot','rush','rise','super'].indexOf(baseMv(name))]);if(!f.cpu)lit[TOBTN[baseMv(name)]||name]=performance.now();
  set(f,'atk',name);f.vx=0;if(name!=='super'){const h=name==='kick'||name==='sweep'||MV[name].special;air(h?.13:.08,h?700:1100,h?1900:2600,h?.2:.13)}if(MV[name].inv)f.inv=MV[name].inv;return true}
const lit={},TOBTN={punch2:'punch',lpunch:'punch',jpunch:'punch',sweep:'kick',jkick:'kick'},ACT=['punch','kick','throw','special','shot','rush','rise','super','dl','dr'];
/* which move does a button mean right now? */
function pick(s,f,o,b){const i=f.in,fw=f.dir>0?i.right:i.left,near=Math.abs(o.x-f.x)<74&&!o.y&&!['hit','blk','fall','down','up'].includes(o.st),X=n=>f.tb&&f.en>=EXC?n+'X':n;
  if(b==='super')return f.en>=100?'super':X('shot');if(b==='throw')return b;if(b==='shot'||b==='rush'||b==='rise')return X(b);
  if(b==='special')return X(i.down||i.up?'rise':fw?'rush':'shot');
  if(b==='punch'){const h=f.dirs,n=s.n;if(h.length>1&&h[h.length-1].k==='f'&&h[h.length-2].k==='d'&&n-h[h.length-1].n<16&&n-h[h.length-2].n<34)return X('shot');if(fw&&near&&f.st!=='atk')return'throw';return i.down?'lpunch':f.st==='atk'&&f.mv==='punch'?'punch2':'punch'}
  return i.down?'sweep':'kick'}
function hurtF(s,f,o,m,x,y,chip){ /* f hits o */
  const lose=o.d.hp/100,away=o.dir>0?o.in.left:o.in.right,free=!busy(o)||o.st==='blk',easy=store.diff===0&&!o.cpu,bb=blocks(o);
  const guard=m.k!=='throw'&&!o.y&&free&&(away||bb)&&(easy||bb||(m.k==='low'?o.in.down:m.k==='high'?!o.in.down:true));
  if(guard){const pf=!o.cpu&&!s.demo&&o.bk<8&&!m.multi;if(pf){set(o,'blk');o.dur=8;o.low=!!o.in.down;o.gd=Math.min(100,o.gd+25);T(s,'block');o.en=Math.min(100,o.en+14);fx(s,'guard',x,y,'#ffe27a',{perfect:1});s.stop=11;s.sum.perfect++;if(!s.tr)s.g.score+=120;s.hudDue=1;call(s,o,'Perfekt geblockt');beep(1250,.18,'triangle',.08);beep(1870,.25,'sine',.06,.05);if(f.st==='atk'&&!m.special){set(f,'hit');f.dur=26;f.vx=-f.dir*5}return}
    if(!o.cpu){s.sum.blocks++;T(s,'block')}
    /* every blocked hit costs guard; an empty gauge breaks the guard */
    o.gt=0;o.gd-=m.d*(easy?1.3:2.5);if(o.gd<=0&&!s.tr){o.gd=100;set(o,'hit');o.dur=48;o.lowh=0;o.vx=f.dir*5;s.stop=14;s.g.shake=.18;fx(s,'guard',x,y,'#ff9a5a',{perfect:1});call(s,f,'Deckung gebrochen!');thud(.16,300);beep(180,.3,'sawtooth',.05);return}
    set(o,'blk');o.dur=m.bs;o.vx=f.dir*m.kb*.9;o.low=!!o.in.down;if(m.special)o.hp=Math.max(1,o.hp-m.d*.18/lose);fx(s,'guard',x,y,'#8fe8ff');s.stop=5;thud(.06,900);f.en=Math.min(100,f.en+2);return}
  const ch=o.st==='atk'&&o.n<MV[o.mv].s&&m.k!=='throw';if(ch){call(s,f,'Konter!');beep(980,.12,'square',.03)}f.combo=o.ct>0?f.combo+1:1;f.cdm=f.combo>1?(f.cdm||0):0;if(!f.cpu){s.sum.hits++;s.sum.combo=Math.max(s.sum.combo,f.combo)}o.ct=m.down||o.y>0?56:m.hs+6;if(!f.cpu){T(s,baseMv(f.mv)==='punch2'?'punch':TOBTN[f.mv]||baseMv(f.mv));if(m.ex)T(s,'turbo');if(f.combo>2)T(s,'combo')}const dmg=m.d*f.d.po*Math.pow(.88,f.combo-1)*(ch?1.25:1)/lose;f.cdm+=dmg;f.cn=0;o.hp=Math.max(s.tr?1:0,o.hp-dmg);
  f.en=Math.min(100,f.en+m.d*1.1);o.en=Math.min(100,o.en+m.d*.7);if(!f.cpu&&!s.demo&&!s.tr){s.g.score+=Math.round(m.d*10*(1+f.combo*.1));s.hudDue=1}
  s.stop=chip?3:m.d>9?9:6;if(m.d>9)s.g.shake=.16;thud(.13,m.d>9?300:600);fx(s,'hit',x,y,m.d>9?'#ffd65c':'#fff',{r:m.d>9?46:32});if(m.k==='throw')s.g.shake=.2;
  const ko=o.hp<=0;if(ko||m.down||o.y>0){const jug=o.st==='fall',up=o.y>0;o.jg=jug?o.jg+1:0;set(o,'fall');o.vy=ko?9.5:m.launch&&!jug?m.launch:m.k==='throw'?8:7;o.y=Math.max(o.y,2);o.vx=f.dir*(m.launch&&!jug&&!ko?2:m.kb+(ko?2:0));
    /* in the air: up to two more hits after a turbo kick or a jump that was stopped */
    o.inv=ko?999:o.jg<2&&(m.launch||(jug||up)&&!m.down)?0:60;if(jug&&!f.cpu&&!ko)call(s,f,'Lufttreffer!')}else{set(o,'hit');o.alt=!o.alt;o.dur=m.hs+(ch?6:0);o.vx=f.dir*m.kb;o.lowh=y>FL-80}
}
const reach=(f,m)=>m.x*(f.d.big||1)+((f.mv==='kick'||f.mv==='sweep'||f.mv==='jkick')&&f.d.kick||0);
function move(s,f,o){
  f.n++;if(f.inv>0)f.inv--;if(f.ct>0)f.ct--;if(f.buf&&(f.buf.t-=['hit','blk','up'].includes(f.st)?.45:1)<0)f.buf=null;if(++f.gt>50)f.gd=Math.min(100,f.gd+.35);const bl=blocks(f);const sp=f.d.sp,i=f.in,dirTo=o.x>=f.x?1:-1;
  const d=i.down?'d':(f.dir>0?i.right:i.left)?'f':'-';if(d!==f.ld){f.ld=d;if(d!=='-')f.dirs=[...f.dirs.slice(-3),{k:d,n:s.n}]}
  /* double tap: dash; bk counts how long the player has been moving away (perfect block) */
  const lr=i.left?'left':i.right?'right':'';f.bk=(f.dir>0?i.left:i.right)||bl?(f.bk||0)+1:0;if(f.cn!==undefined)f.cn++;
  const dash=v=>{f.dir=dirTo;set(f,'dash');f.dd=v;f.tk='';if(v!==f.dir)f.inv=Math.max(f.inv,7);fx(s,'dust',f.x,FL,'#fff');air(.05,900,300,.16);if(!f.cpu)T(s,'dash')};
  if(f.buf&&f.buf.b[0]==='d'&&!busy(f)&&live0(s)){const v=f.buf.b==='dr'?1:-1;f.buf=null;dash(v)}
  if(lr!==f.lk){if(lr&&f.tk===lr&&s.n-f.tn<15&&!busy(f)&&live0(s))dash(lr==='right'?1:-1);else if(lr){f.tk=lr;f.tn=s.n}f.lk=lr}
  if(f.st==='dash'){const fw=f.dd===f.dir,N=fw?15:18;f.vx=f.dd*(fw?10.5:9.2)*sp*Math.max(.12,1-f.n/N);if(f.n>5&&bl&&live0(s))set(f,'idle');else if(f.n>5&&i.up&&live0(s)){set(f,'air');f.vy=13.2;f.vx=f.dd*6*sp;f.y=1;f.air=1;return}
    if(f.buf&&f.buf.b[0]!=='d'&&fw&&f.n>5&&live0(s)){const m=pick(s,f,o,f.buf.b);f.buf=null;if(begin(s,f,m))return}if(f.n>=N)set(f,'idle')}
  else if(!busy(f)){f.dir=dirTo;f.vx=0;f.air=0;
    if(f.buf&&live0(s)&&f.st!=='dash'){const m=pick(s,f,o,f.buf.b);f.buf=null;if(begin(s,f,m))return}
    if(!live0(s)){f.st='idle'}
    else if(bl&&!i.up){if(f.st!=='guard')set(f,'guard');f.low=!!i.down}
    else if(i.up){set(f,'air');f.vy=13.2;f.vx=((i.right?1:0)-(i.left?1:0))*5*sp;f.y=1;f.air=1;fx(s,'dust',f.x,FL,'#fff');if(!f.cpu)T(s,'jump')}
    else if(i.down)f.st='crouch';else if(i.left||i.right){f.st='walk';const v=i.right?1:-1;f.vx=v*(v===f.dir?4.1:3)*sp}else f.st='idle'}
  else if(f.st==='air'){if(f.buf&&f.air&&(f.buf.b==='punch'||f.buf.b==='kick'||f.cpu)){const b=f.buf.b;f.buf=null;f.air=0;const vx=f.vx;set(f,'atk',b==='punch'?'jpunch':'jkick');f.vx=vx}}
  else if(f.st==='atk'){const m=MV[f.mv],n=f.n;
    if(f.mv.startsWith('shot')&&n===m.s){s.shots.push({o:f,x:f.x+f.dir*62,y:88*(f.d.big||1),v:f.dir*(6.6+sp)*(m.ex?1.35:1),n:0,ex:m.ex,h:m.ex?2:1,cd:0});beep(520,.18,'sine',.06)}
    if(f.mv==='super'&&n>m.s&&n<=m.s+m.a&&(n-m.s)%7===1){const lo=f.x+f.dir*50,inb=(o.x-lo)*f.dir>-20;if(inb&&o.y<150&&!(o.inv>0&&o.st!=='hit'))hurtF(s,f,o,{d:n+7>m.s+m.a?9:5,hs:18,bs:14,kb:3,k:'mid',down:n+7>m.s+m.a,special:1,multi:1},o.x-f.dir*20,FL-o.y-95,1)}
    if(m.dx)f.vx=n>=m.s&&n<m.s+m.a&&!f.done?f.dir*m.dx*sp:f.vx*.8;
    if(m.up&&n===m.s){f.vy=m.up;f.vx=f.dir*2.6;f.y=1}
    if(m.x&&!f.done&&n>=m.s&&n<m.s+m.a&&!o.inv){const hx=f.x+f.dir*reach(f,m),lo=Math.min(f.x+f.dir*4,hx),hi=Math.max(f.x+f.dir*4,hx),z=o.d.big||1,ob=24*z,ot=o.y+(lowSt(o)?102:172)*z,b=f.y+m.y[0],t=f.y+m.y[1];
      if(o.x+ob>lo&&o.x-ob<hi&&t>o.y&&b<ot&&!(m.k==='throw'&&(o.y>0||o.st==='hit'||o.st==='blk'))){f.done=1;hurtF(s,f,o,m,clamp(hx,o.x-ob,o.x+ob),FL-Math.min(m.e||(Math.max(b,o.y)+Math.min(t,ot))/2,ot-12));f.hitst=o.st!=='blk'}}
    /* a hit can be cancelled into a stronger move: that is how combos work */
    if(f.done&&f.buf&&f.buf.b[0]!=='d'&&m.tier&&n>=m.s){const nx=pick(s,f,o,f.buf.b),k=MV[nx];if(k.special||(k.tier||0)>m.tier){f.buf=null;begin(s,f,nx);return}}
    if(n>=m.s+m.a+m.r&&f.y<=0)set(f,'idle');else if(m.air&&f.y<=0&&n>2)set(f,'idle')}
  else if(f.st==='hit'||f.st==='blk'){f.vx*=.84;if(f.n>=f.dur)set(f,'idle')}
  else if(f.st==='down'){f.vx*=.8;if(f.hp>0&&f.n>24){set(f,'up');f.inv=22}}
  else if(f.st==='up'&&f.n>13)set(f,'idle');
  f.x+=f.vx;if(f.y>0||f.vy>0){f.y+=f.vy;f.vy-=.62;if(f.y<=0){f.y=0;f.vy=0;fx(s,'dust',f.x,FL,'#fff');if(f.st==='air')set(f,'idle');else if(f.st==='fall'){set(f,'down');f.inv=Math.max(f.inv,46);s.g.shake=Math.max(s.g.shake||0,.12);thud(.1,200)}else if(f.st==='atk'&&f.mv.startsWith('rise'))f.vx=0}}
}
const POSE=f=>{const m=f.mv&&MV[f.mv];switch(f.st){case'walk':{const a=f.n*.24*(f.vx*f.dir>0?1:-1),w=[...PO.idle],p=Math.sin(a);w[6]=p*30+4;w[7]=w[6]-12-Math.max(0,Math.cos(a))*34;w[8]=-p*30+2;w[9]=w[8]-12-Math.max(0,-Math.cos(a))*34;w[0]=9+4*Math.sign(f.vx*f.dir);return w}
  case'crouch':return PO.crouch;case'air':return PO.jump;case'atk':return f.n<m.s?PO[m.p0]:f.n<m.s+m.a+(m.air?0:m.r*.45)?PO[m.p]:m.air?PO.jump:m.low?PO.crouch:PO.idle;
  case'hit':return f.lowh?PO.hitlow:PO.hit;case'guard':case'blk':return f.low?PO.lblock:PO.block;case'fall':return PO.fall;case'down':return PO.down;case'up':return PO.crouch;case'win':return f.d.id==='nova'||f.d.id==='pixel'?PO.win2:PO.win}
  const w=[...PO.idle],b=Math.sin(f.t0||0);w[0]+=b*2;w[2]+=b*5;w[4]-=b*4;w[6]+=b*2.5;w[8]-=b*2;return w};
const ease=f=>{f.t0=(f.t0||R()*6)+.1;const t=POSE(f),k=f.st==='atk'?.55:f.st==='hit'?.6:f.st==='walk'?.4:.3;for(let i=0;i<t.length;i++)f.q[i]+=(t[i]-f.q[i])*k};

/* computer player: decides every few frames, reacts to attacks depending on its level (0 to 1) */
function think(s,f,o){const L=f.lvl,ds=Math.abs(o.x-f.x),fw=o.x>f.x?'right':'left',bk=fw==='right'?'left':'right',hit=(b,...k)=>{f.in={};for(const x of k)f.in[x]=1;f.buf={b,t:9};f.tb=b==='special'&&L>.3&&f.en>=EXC&&f.en<92&&R()<.1+L*.35?1:0};
  const shot=s.shots.find(p=>p.o!==f&&(f.x-p.x)*p.v>0&&Math.abs(p.x-f.x)<150),danger=o.st==='atk'&&(ds<150||o.mv==='super'||o.mv.startsWith('rush')&&ds<260);
  if((danger||shot)&&!busy(f)){const id=danger?o.mv+(s.n-o.n):shot;if(f.seen!==id){f.seen=id;const r=R();if(r<.12+L*.7){if(shot&&!danger&&r<L*.35){f.in={up:1,[fw]:1};f.think=8}else{f.in={[bk]:1};if(danger&&MV[o.mv].k==='low'&&R()<.3+L*.7)f.in.down=1;f.think=danger&&o.mv==='super'?60:24}return}}}
  if(o.st==='air'&&ds<130&&o.vy<0&&!busy(f)&&f.seen!==o.n-s.n){f.seen=o.n-s.n;if(R()<L*.6)return hit('special','down')}
  if(f.st==='atk'&&f.done&&MV[f.mv].tier&&!f.buf&&R()<L*.12){f.buf={b:R()<.5?'kick':'special',t:8};return}
  if(f.st==='air'&&f.vy<2&&ds<120&&R()<.12+L*.15)f.buf={b:R()<.6?'kick':'punch',t:4};
  if(--f.think>0)return;const r=R();f.think=(26-L*16)*(.6+R())|0;f.in={};if(busy(f))return;
  if(f.en>=100&&ds>90&&ds<480&&R()<.2+L*.3)return hit('super');
  if(o.st==='down'||o.st==='fall'){if(ds<130)f.in[bk]=1;return}
  if(ds>280&&R()<.08+L*.12){set(f,'dash');f.dd=o.x>f.x?1:-1;return}if(ds>330){if(r<.5)f.in[fw]=1;else if(r<.6+L*.12)hit('special');else if(r<.8)f.in={up:1,[fw]:1};return}
  if(ds>125){if(r<.5)f.in[fw]=1;else if(r<.6)f.in={up:1,[fw]:1};else if(r<.66+L*.06)hit('special',fw);else if(r<.74+L*.05)hit('special');else if(r<.88)f.in[bk]=1;return}
  if(o.st==='guard'&&ds<74&&R()<.3+L*.4)return hit('throw');const a=.42+L*.38;if(r>a){f.in[R()<.6?bk:'down']=1;return}const w=R();
  if(w<.34)hit('punch');else if(w<.6)hit('kick');else if(w<.76)hit('kick','down');else if(w<.86)hit('punch','down');else if(w<.93&&ds<74)hit('punch',fw);else hit('special',...(R()<.5?['down']:[fw]))}

function sim(s,g){
  s.n++;s.pt++;const[a,b]=s.f;for(const e of s.fx)e.n++;s.fx=s.fx.filter(e=>e.n<26);if(s.flash>0&&s.stop<=0)s.flash=0;if(s.cheer>0)s.cheer--;
  for(const f of s.f)f.red+=(f.hp-f.red)*(f.ct>0?.01:.07);
  if(s.stop>0){s.stop--;ease(a);ease(b);return}
  if(s.ph==='vs'&&s.pt>(s.tr?50:150)&&(!L3||L3.off||L3.v&&L3.v.ready(s)||s.pt>1500))round(s);
  else if(s.ph==='intro'&&s.pt>95){s.ph='fight';s.pt=0;beep(880,.25,'triangle',.08)}
  if(s.ph==='intro'&&s.rd===1){if(s.pt===1)s.f.forEach(f=>set(f,'pose'));if(s.pt===56)s.f.forEach(f=>f.st==='pose'&&set(f,'idle'))}for(const c of s.calls||[])c.n++;
  if(s.demo)a.cpu=1;else if(live0(s)&&!a.cpu)a.in=g.keys;
  if(live0(s)&&s.tr)coach(s,a,b);else if(live0(s)){for(const f of s.f)if(f.cpu)think(s,f,f===a?b:a);s.time-=1/60;if(!s.demo)s.left-=1/60}else for(const f of s.f)f.in={};
  move(s,a,b);move(s,b,a);
  const gap=54*((a.d.big||1)+(b.d.big||1))/2,dx=b.x-a.x;if(Math.abs(dx)<gap&&Math.abs(a.y-b.y)<120&&a.st!=='down'&&b.st!=='down'&&a.st!=='fall'&&b.st!=='fall'){const p=(gap-Math.abs(dx))/2*(dx<0?-1:1);a.x-=p*.6;b.x+=p*.6}
  const room=Math.min(g.W,1080)-110;for(const[f,o]of[[a,b],[b,a]]){f.x=clamp(f.x,60,WORLD-60);if(Math.abs(f.x-o.x)>room)f.x=o.x+Math.sign(f.x-o.x)*room}
  for(const p of s.shots){p.n++;p.x+=p.v;if(p.cd>0)p.cd--;const o=p.o===a?b:a,z=o.d.big||1;if(p.x<-40||p.x>WORLD+40)p.dead=1;
    if(!o.inv&&!p.cd&&Math.abs(p.x-o.x)<44&&p.y>o.y-14&&p.y-14<o.y+170*z&&live0(s)){p.h--;p.cd=9;if(p.h<1)p.dead=1;else p.x-=p.v*4;const dir=p.o.dir,mv=p.o.mv;p.o.dir=Math.sign(p.v);p.o.mv=p.ex?'shotX':'shot';hurtF(s,p.o,o,{d:p.ex?8:9,hs:22,bs:16,kb:p.h?3:7,k:'mid',special:1,ex:p.ex},p.x,FL-p.y);if(p.o.st==='atk'||p.o.st==='hit')p.o.mv=mv;p.o.dir=dir}
    for(const q of s.shots)if(q!==p&&!q.dead&&!p.dead&&q.o!==p.o&&Math.abs(q.x-p.x)<36){if(--p.h<1)p.dead=1;if(--q.h<1)q.dead=1;fx(s,'hit',(p.x+q.x)/2,FL-p.y,'#fff',{r:50})}}
  s.shots=s.shots.filter(p=>!p.dead);ease(a);ease(b);
  s.mid=(a.x+b.x)/2;const half=g.W/2,cx=clamp(s.mid,half,WORLD-half);s.cam+=(cx-s.cam)*.12;
  if(live0(s)){
    if(a.hp<=0||b.hp<=0||s.time<=0){s.ph='ko';s.pt=0;s.to=a.hp>0&&b.hp>0;s.shots=[];s.w=Math.abs(a.hp-b.hp)<.5?-1:a.hp>b.hp?0:1;if(s.w>=0)s.f[s.w].wins++;if(!s.to)s.slow=70;for(const f of s.f)f.buf=null;
      if(s.w===0&&!s.demo){g.score+=500+Math.round(a.hp*5)+(a.hp>99.5?1000:0);s.hudDue=1}thud(.2,240);air(.12,1800,160,.7);[196,147,98].forEach((f,i)=>beep(f,.3,'sawtooth',.04,i*.1))}
    /* the question waits for a quiet moment, at most 4 seconds */
    else if(!s.demo&&s.left<=0&&((!busy(a)&&!busy(b)&&!s.shots.length)||s.left<-4))askQ(s,g)}
  else if(s.ph==='ko'){if(s.slow>0)s.slow--;if(s.w>=0&&s.pt>80&&!busy(s.f[s.w])&&s.f[s.w].y<=0)set(s.f[s.w],'win');if(s.to&&s.w>=0&&s.pt===80&&!busy(s.f[1-s.w]))set(s.f[1-s.w],'lose');
    if(s.pt>210){if(s.demo){for(const f of s.f)f.wins=0;reset(s);s.ph='fight'}else if(a.wins>1||b.wins>1)after(s,g);else round(s)}}
}
function reset(s){s.f.forEach((f,i)=>Object.assign(f,{x:i?860:540,y:0,vx:0,vy:0,dir:i?-1:1,hp:100,red:100,inv:0,buf:null,in:{},ct:0,think:20,combo:0,gd:100,gt:0,jg:0,tb:0,dq:0}));s.f.forEach(f=>set(f,'idle'));s.shots=[];s.time=60;s.pt=0;s.stop=0;s.flash=0;s.slow=0;s.mid=700}
function round(s){const d=s.f[0].wins+s.f[1].wins;s.rd=s.ph==='vs'?1:s.rd+1;reset(s);s.ph='intro';beep(440,.12);beep(440,.12,'triangle',.08,.2);if(d&&s.left<10&&!s.demo){s.after=1;askQ(s,s.g)}}
function match(s,g,k,tr){s.tr=tr?{i:0,n:0,w:0,l:0,r:0}:null;s.k=k;const hero=HERO.find(h=>h.id===F.who)||HERO[0],en=s.f?s.f[0].en:0;s.f=[mk(hero,540,1,0),mk(FOE[k],860,-1,1)];s.f[0].en=en;s.f[1].lvl=clamp(.06+k*.1+(store.diff-1)*.15+Math.min(F.won,4)*.06,.03,.95);reset(s);s.ph='vs';s.rd=0;s.MV=MV;s.calls=[];s.sum={hits:0,blocks:0,perfect:0,combo:0,taken:0,won:0};if(L3&&L3.v&&!L3.off)get3(s);else if(L3&&!L3.off)L3.want=s}

/* ---------- picture ---------- */
function big(t,y,z,c,sub,W){C.font=`700 ${z}px Outfit,sans-serif`;const m=C.measureText(t).width;if(m>W-50)z*=(W-50)/m;C.lineJoin='round';C.font=`700 ${z}px Outfit,sans-serif`;C.textAlign='center';C.textBaseline='middle';C.strokeStyle=INK;C.lineWidth=z*.2;C.strokeText(t,W/2,y);C.fillStyle=c;C.fillText(t,W/2,y);if(sub){C.font='600 25px Outfit,sans-serif';C.lineWidth=7;C.strokeText(sub,W/2,y+z*.5+24);C.fillStyle='#fff';C.fillText(sub,W/2,y+z*.5+24)}}
function warrior(s,f,g){C.save();C.translate(f.x,FL-f.y);if(f.st==='hit'&&s.stop>0&&!calm)C.translate(s.stop%2?3:-3,0);C.scale(f.dir,1);rig(f.d,f.q,{t:g.t+(f.cpu?2:0),v:f.vx*f.dir,air:f.y>4&&f.st!=='down',hurt:f.st==='hit'||f.st==='fall'||f.st==='down'});C.restore()}
function shotArt(p,t){const c=p.o.d.c,x=p.x,y=FL-p.y,d=Math.sign(p.v);C.save();for(let i=4;i>0;i--){C.globalAlpha=.13*(5-i);circ(x-d*i*13,y,21-i*3,c)}C.globalAlpha=.35;circ(x,y,30+Math.sin(t*20)*2,c);C.globalAlpha=1;circ(x,y,19,lite(c,.35));circ(x,y,11,'#fff');at(x,y,t*9*d,()=>{for(let k=0;k<3;k++)at(0,0,k*TAU/3,()=>box(17,-4,8,8,'#fff',2))});C.restore()}
function beam(s,f,t){const m=MV.super,n=f.n-m.s;if(f.st!=='atk'||f.mv!=='super')return;const c=f.d.c,x=f.x+f.dir*66,y=FL-90*(f.d.big||1);if(n<=0){const k=f.n/m.s;C.globalAlpha=.4;circ(f.x-f.dir*20,y+10,50*k,c);C.globalAlpha=1;circ(f.x-f.dir*20,y+10,24*k,'#fff');return}if(n>m.a)return;
  const h=(n<5?n/5:n>m.a-8?(m.a-n)/8:1)*(1+Math.sin(t*40)*.06),e=f.dir>0?WORLD+60:-60,x0=Math.min(x,e),w=Math.abs(e-x);C.globalAlpha=.35;box(x0,y-52*h,w,104*h,c);C.globalAlpha=1;box(x0,y-34*h,w,68*h,lite(c,.35));box(x0,y-18*h,w,36*h,'#fff');circ(x,y,58*h,lite(c,.35));circ(x,y,36*h,'#fff');for(let i=0;i<9;i++){const q=((i*157+t*1500)%w)*f.dir;box(x+q,y-46*h+(i*37%92)*h,14,9,'#fff',2)}}
function sparks(s){for(const e of s.fx){const p=e.n/(e.k==='dust'?26:e.k==='guard'?16:14);if(p>1)continue;C.save();C.translate(e.x,e.y);C.globalAlpha=1-p*p;if(e.k==='hit'){C.rotate(e.a);const r=e.r*(.5+p*.8),q=[];for(let i=0;i<16;i++){const k=i%2?r*.42*(1-p*.6):r*(i%4?1:1.35);q.push(Math.cos(i*TAU/16)*k,Math.sin(i*TAU/16)*k)}poly(q,e.c==='#fff'?'#ffb648':'#ff7a3d');C.scale(.62,.62);poly(q,'#fff')}else if(e.k==='guard'){ring(0,0,16+p*26,e.c,6*(1-p)+1);ring(0,0,8+p*14,'#fff',3)}else for(let i=-2;i<3;i++)circ(i*(10+p*24),-4-p*8,8*(1-p)+2,'#ffffff66');C.restore()}}
function draw2(g,c){const s=g.s,W=g.W,H=g.H;C=c;if(!s.f)return;const[a,b]=s.f,off=H-540,l=s.cam-W/2,I=arena(s.k);
  C.fillStyle=['#06202c','#120b33','#ff9a5a','#4aa8d8','#160a2a'][s.k];C.fillRect(0,0,W,H);C.save();C.translate(-l,off);C.drawImage(I,0,0);fans(s,g);
  if(s.flash){C.fillStyle='#050614b8';C.fillRect(l-10,-off,W+20,H)}
  for(const f of s.f)ell(f.x,FL+3,(44-Math.min(24,f.y*.13))*(f.d.big||1),8,'#0007');
  const back=a.st==='atk'?b:a;warrior(s,back,g);warrior(s,back===a?b:a,g);for(const f of s.f)beam(s,f,g.t);for(const p of s.shots)shotArt(p,g.t);sparks(s);C.restore();
}
/* ---------- 3D picture: loaded when the game opens; without it draw2 is used ---------- */
let L3=null;const IMG={},pic=(id,k='')=>{const n=id+k;if(!IMG[n]){const i=IMG[n]=new Image;i.src='fight/img/'+n+'.webp'}return IMG[n]};
const okPic=i=>i&&i.complete&&i.naturalWidth>0;
const js=u=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=()=>no(Error(u));document.head.appendChild(e)});
function load3(){if(L3)return;L3={off:F.gq==='2d',v:null};if(L3.off)return;(async()=>{try{const t=document.createElement('canvas');if(!t.getContext('webgl2'))throw Error('no WebGL2');for(const f of['three.min','anim','view','stage'])await js('fight/'+f+'.js');const v=new FVIEW.View();v.base='fight/';const small=innerWidth<861||(navigator.hardwareConcurrency||8)<5;v.bq=small?1.5:1.2;L3.v=v;setQ();mount();if(L3.want)get3(L3.want)}catch(e){console.warn('3D aus:',e);L3.off=true}})()}
const setQ=()=>{const v=L3&&L3.v;if(!v)return;const n={hoch:2,mittel:1,niedrig:0}[F.gq];v.fixed=n!==undefined;v.q=n!==undefined?n:innerWidth<861?1:2;v.sz=''};
const mount=()=>{const v=L3&&L3.v;if(v&&!L3.off&&ME.def&&ME.def.id==='fighter'&&v.cv.parentNode!==$('stage')){$('stage').insertBefore(v.cv,$('cv'))}};
const get3=s=>{const v=L3.v;v.prepare(s).then(()=>{v.cut=true;const n=FOE[s.k+1];if(n)v.body(n.id);if(s.k===2)v.body('horse',1)}).catch(e=>{console.warn('3D aus:',e);L3.off=true})};
const on3=()=>L3&&L3.v&&!L3.off;
let lastT=0;
function draw(g,c){const s=g.s;C=c;if(g.demo)return tileShow(g,c);if(!s.f)return;const now=performance.now(),dt=window.FT&&FT.dt||Math.min(.05,(now-lastT)/1000);lastT=now;
  /* picture follows the shape of the stage, also after a change to full screen */
  const w=clamp(540*cv.width/Math.max(1,cv.height),640,1240)|0;if(Math.abs(w-g.W)>1){g.W=w;fit();c.setTransform(sc,0,0,sc,ox,oy)}
  let ok=false;if(on3()){if(L3.v.ready(s)&&!(s.ph==='vs'&&s.pt<4)){try{g.shake=0;const b=ds();ok=L3.v.frame(s,g,dt,b[0],b[1]);if(!ok)L3.off=true}catch(e){console.warn('3D aus:',e);L3.off=true}}else if(s.ph!=='vs'){c.fillStyle='#050b12';c.fillRect(0,0,g.W,g.H);ok='wait'}}
  if(L3&&L3.v)L3.v.cv.hidden=ok!==true;
  s.deck=onStage()?clamp(dU*96/Math.max(1,$('stage').clientHeight),.1,.27):0;if(ok===true){c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.restore()}else if(!ok&&!(L3&&!L3.off&&!L3.v)&&s.ph!=='vs')draw2(g,c);
  hud3(s,g);deck(s,g)}
const ds=()=>{const d=Math.min(2,devicePixelRatio||1);return[cv.width/d,cv.height/d]};
/* tile and demo in the arcade hall: real pictures of the game */
const TILE=['tile1','tile2','tile3'];
function tileShow(g,c){const n=TILE.length,u=g.t/4,i=Math.floor(u)%n,f=u%1,a=pic(TILE[i]),b=pic(TILE[(i+1)%n]);if(!okPic(a)){box(0,0,g.W,g.H,'#0a0614');big('Tech Term Fighter',270,84,'#ffd65c','',g.W);return}const put=(m,z,al)=>{c.globalAlpha=al;const w=960*z,h=540*z;c.drawImage(m,(960-w)/2,(540-h)*.6,w,h);c.globalAlpha=1};put(a,1.02+f*.05,1);if(f>.82&&okPic(b))put(b,1.02,(f-.82)/.18)}

/* ---------- display over the fight ---------- */
const SK=.32; /* slant of all bars */
const slab=(x,y,w,h,f,d=1)=>{const k=h*SK*d;poly([x+k,y,x+w+k,y,x+w,y+h,x,y+h],f)};
const grad=(x0,y0,x1,y1,...c)=>{const l=C.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l};
const ital=(t,x,y,z,f,al='center',o={})=>{C.save();C.translate(x,y);C.transform(1,0,-.18,1,0,0);C.font=`${o.w||700} ${z}px Outfit,sans-serif`;C.textAlign=al;C.textBaseline='middle';C.lineJoin='round';if(o.s!==0){C.strokeStyle=o.sc||'#03070ce6';C.lineWidth=o.s||z*.16;C.strokeText(t,0,0)}C.fillStyle=f;C.fillText(t,0,0);C.restore()};
function hpBar(s,f,W,L){const d=L?-1:1,p=v=>clamp(v/100,0,1),x0=L?84:W/2+44,w=W/2-128,y=22,h=20,X=v=>L?x0+w*(1-p(v)):x0,sl=L?-1:1;
  slab(x0-4,y-4,w+8,h+8,'#02060bd9',sl);slab(x0-2,y-2,w+4,h+4,'#c9e6f22e',sl);slab(x0,y,w,h,'#180d14',sl);
  if(f.red>f.hp)slab(X(f.red),y,w*p(f.red),h,'#ffefe0',sl);
  if(f.hp>0){const low=f.hp<26,c=low?['#ffb08a','#ff4b32','#9c1712']:[lite(f.d.c,.62),f.d.c,dark(f.d.c,.42)];slab(X(f.hp),y,w*p(f.hp),h,grad(0,y,0,y+h,...c),sl);C.globalAlpha=.42;slab(X(f.hp),y+2,w*p(f.hp),5,'#fff',sl);C.globalAlpha=1}
  for(let i=1;i<4;i++){const q=x0+w*i/4;C.globalAlpha=.3;line(q+(L?-h*SK:h*SK),y,q,y+h,'#02060b',2);C.globalAlpha=1}
  /* portrait in a slanted frame */
  const px=L?12:W-76,pw=60,ph=64,k=ph*SK*.55*sl;C.save();C.beginPath();C.moveTo(px+k,12);C.lineTo(px+pw+k,12);C.lineTo(px+pw,12+ph);C.lineTo(px,12+ph);C.closePath();C.fillStyle=grad(0,12,0,12+ph,dark(f.d.c,.35),'#050b12');C.fill();const im=pic(f.d.id,'-b');if(okPic(im)){C.save();C.clip();const hurt=f.st==='hit'||f.st==='fall'||f.st==='down';C.translate(px+pw/2+k/2+(hurt&&!calm?Math.sin(f.n*2)*2:0),12+ph/2);C.scale(d>0?-1:1,1);C.drawImage(im,-38,-36,76,76);if(hurt){C.globalAlpha=.28;C.fillStyle='#ff3a22';C.fillRect(-60,-60,120,120)}C.restore()}C.lineWidth=2.5;C.strokeStyle=f.d.c;C.stroke();C.restore();
  ital(f.d.n.toUpperCase(),L?84:W-86,60,19,'#fff',L?'left':'right',{s:5});C.font='700 19px Outfit,sans-serif';const nw=C.measureText(f.d.n.toUpperCase()).width;if(W>800)ital(f.d.job,L?96+nw:W-98-nw,61,14,'#b9cfda',L?'left':'right',{w:500,s:4});
  for(let i=0;i<2;i++){const q=L?W/2-62-i*24:W/2+62+i*24,on=i<f.wins;at(q,61,Math.PI/4,()=>{box(-8,-8,16,16,'#02060be6');box(-5.5,-5.5,11,11,on?'#ffd65c':'#2b3c4a');if(on)box(-5.5,-5.5,11,4,'#fff3c4')})}
  /* guard gauge: thin line under the health */
  const gw=w*.5,gx=L?x0:x0+w-gw;C.globalAlpha=f.gd>99.5?.55:1;slab(L?gx-9:gx+9,46,gw,4,'#02060be0',sl);slab(L?gx-9:gx+9+gw*(1-p(f.gd)),46,gw*p(f.gd),4,f.gd<35?'#ff8a4a':'#a9e4ff',sl);C.globalAlpha=1;
  /* energy in three parts */
  const ew=Math.min(250,W*.26),ex=L?84:W-84-ew,ey=78,full=f.en>=100;slab(ex-4,ey-4,ew+8,19,'#02060bd9',sl);for(let i=0;i<3;i++){const a=ex+i*(ew/3)+1.5,b=ew/3-3,j=L?i:2-i,v=clamp((f.en-j*33.34)/33.33,0,1);slab(a,ey,b,11,'#1b2833',sl);if(v>0)slab(L?a:a+b*(1-v),ey,b*v,11,full?grad(0,ey,0,ey+11,'#fff6cf','#ffd65c','#e2952a'):grad(0,ey,0,ey+11,lite(f.d.c,.55),f.d.c,dark(f.d.c,.3)),sl)}
  if(full)ital('SUPER BEREIT',L?ex+ew+14:ex-14,ey+6,17,'#ffe28a',L?'left':'right',{s:4})}
let H0=540;
function hud3(s,g){const W=g.W,H=g.H,[a,b]=s.f;H0=H;
  if(s.ph==='vs')return versus(s,g);
  if(s.ph!=='pick'){const t=C.createLinearGradient(0,0,0,104);t.addColorStop(0,'#02060bb8');t.addColorStop(1,'#02060b00');C.fillStyle=t;C.fillRect(0,0,W,104);/* red edges when the student is in danger (no flashing) */if(a.hp<26&&s.ph==='fight')for(const L of[1,0]){C.fillStyle=grad(L?0:W,0,L?W*.13:W*.87,0,'#ff2b1a5c','#ff2b1a00');C.fillRect(L?0:W*.87,0,W*.13,H)}
    hpBar(s,a,W,true);hpBar(s,b,W,false);
    /* clock; the ring shows how long until the next question */
    const cx=W/2,low=s.time<10;circ(cx,39,34,'#02060bea');ring(cx,39,31,'#29404f',4);C.strokeStyle='#5fe3f3';C.lineWidth=4;C.lineCap='round';C.beginPath();C.arc(cx,39,31,-Math.PI/2,-Math.PI/2+TAU*(s.tr?1:clamp(1-s.left/F.every,.001,1)));C.stroke();txt(s.tr?'∞':Math.max(0,Math.ceil(s.time)),cx,40,31,low?'#ff9a7a':'#fff');
    for(const f of s.f){const o=f===a?b:a,L=f===a,x=L?26:W-26;if(f.combo>1&&(o.ct>0||f.cn<46)){const n=f.cn||0,z=calm?1:1+.5*Math.max(0,1-n/7);C.globalAlpha=o.ct>0?1:clamp((46-n)/18,0,1);ital(String(f.combo),L?x:x-112,144,60*z,grad(0,-30,0,30,'#fff8dd','#ffd65c','#ff9a2e'),L?'left':'right');C.font='700 60px Outfit,sans-serif';const nw=C.measureText(String(f.combo)).width;ital('TREFFER',L?x+nw+22:x,138,21,'#fff',L?'left':'right');ital(Math.round(f.cdm)+' % Schaden',L?x+nw+18:x+2,161,14,'#ffdf9a',L?'left':'right',{w:600});C.globalAlpha=1}}
    for(const c of s.calls||[])if(c.n<64){const L=c.f===a,k=calm?1:1-Math.pow(1-clamp(c.n/9,0,1),3),x=L?26-(1-k)*120:W-26+(1-k)*120;C.globalAlpha=clamp((64-c.n)/14,0,1)*k;C.font='700 23px Outfit,sans-serif';const w=C.measureText(c.t).width+36;slab(L?x-14:x-w+14,186,w,32,grad(L?x:x-w,0,L?x+w:x,0,L?dark(c.f.d.c,.45):'#0000',L?'#0000':dark(c.f.d.c,.45)),L?-1:1);ital(c.t,x,203,23,'#fff',L?'left':'right');C.globalAlpha=1}
    if(live0(s)&&!s.tr&&s.left<=5){const t=s.left>0?'Frage in '+Math.ceil(s.left):'Gleich kommt eine Frage';C.font='700 19px Outfit,sans-serif';const m=C.measureText(t).width+34;slab(cx-m/2,82,m,30,'#0a4657f0',1);txt(t,cx+4,98,19,'#dffbff')}}
  if(s.card)return;
  if(s.ph==='intro')s.pt<56?shout(s.tr?'TRAINING':s.rd>2?'LETZTE RUNDE':'RUNDE '+s.rd,PLACE[s.k],s.pt,56,W,'#eaf6f9'):shout(s.tr?'LOS!':'KAMPF!','',s.pt-56,40,W,'#ffd65c',1);
  if(s.ph==='ko'&&s.pt>14)shout(s.to?'ZEIT!':'K. O.',s.pt<70?'':s.w<0?'Unentschieden':s.w?b.d.n+' gewinnt die Runde':a.hp>99.5?'Perfekt! Kein Treffer kassiert':a.d.n+' gewinnt die Runde',s.pt-14,196,W,'#ffd65c',1)}
/* big announcement on a slanted band */
function shout(t,sub,n,N,W,col,hard){const k=calm?1:1-Math.pow(1-clamp(n/10,0,1),3),out=clamp((N-n)/8,0,1),y=352,z=(hard?112:84)*(calm?1:hard?1+.55*(1-k):1);C.save();C.globalAlpha=out;const bh=sub?158:104,bw=W*k;poly([W/2-bw*.62,y-bh/2+10,W/2+bw*.66,y-bh/2-14,W/2+bw*.62,y+bh/2-10,W/2-bw*.66,y+bh/2+14],grad(0,0,W,0,'#02060b00','#02060bd0','#02060be6','#02060bd0','#02060b00'));C.globalAlpha=out*k*.9;poly([W/2-bw*.5,y-bh/2+8,W/2+bw*.5,y-bh/2-10,W/2+bw*.5,y-bh/2-7,W/2-bw*.5,y-bh/2+11],col);poly([W/2-bw*.5,y+bh/2+8,W/2+bw*.5,y+bh/2-10,W/2+bw*.5,y+bh/2-7,W/2-bw*.5,y+bh/2+11],col);C.globalAlpha=out*k;C.translate(W/2+(calm?0:(1-k)*-160),y-(sub?14:0));C.rotate(-.02);let zz=z;C.font=`700 ${zz}px Outfit,sans-serif`;const m=C.measureText(t).width;if(m>W-90)zz*=(W-90)/m;ital(t,0,0,zz,grad(0,-zz*.4,0,zz*.4,'#ffffff',col,mix(col,'#7a3a08',.35)),'center',{s:zz*.12});if(sub)ital(sub,0,zz*.5+16,24,'#fff','center',{w:600,s:5});C.restore()}
/* both fighters before the match */
function versus(s,g){const W=g.W,H=g.H,[a,b]=s.f,e=calm?1:1-Math.pow(1-clamp(s.pt/22,0,1),3),t=s.pt/60;C.fillStyle='#04080e';C.fillRect(0,0,W,H);
  const side=(f,L)=>{C.save();const m=W/2+40,p=L?[0,0,m*e+44,0,m*e-124,H,0,H]:[W,0,W-(m-80)*e+44,0,W-(m+84)*e+40,H,W,H];C.beginPath();for(let i=0;i<8;i+=2)C[i?'lineTo':'moveTo'](p[i],p[i+1]);C.closePath();C.fillStyle=grad(L?0:W,0,W/2,H,dark(f.d.c,.28),dark(f.d.c,.62),'#070b14');C.fill();C.clip();C.globalAlpha=.1;for(let i=-4;i<16;i++){const x=(i*110+t*46*(L?1:-1));slab(x,0,46,H,lite(f.d.c,.4),-.9)}C.globalAlpha=.5;const gl=C.createRadialGradient(L?W*.25:W*.75,H*.45,20,L?W*.25:W*.75,H*.45,H*.7);gl.addColorStop(0,f.d.c);gl.addColorStop(1,'#0000');C.fillStyle=gl;C.fillRect(0,0,W,H);C.globalAlpha=1;
    const im=pic(f.d.id);if(okPic(im)){const h=H*1.2,w=h*im.naturalWidth/im.naturalHeight,z=calm?0:Math.sin(t*.9)*3;C.translate((L?W*.25-(1-e)*260:W*.76+(1-e)*260)+(L?t*5:-t*5)*(calm?0:1),H*.03+z);C.scale(L?1:-1,1);C.drawImage(im,-w*.5,0,w,h)}C.restore()};
  side(b,false);side(a,true);C.save();C.globalAlpha=e;line(W/2+84,-10,W/2-84,H+10,'#ffffff',5);C.restore();
  const n=(f,L)=>{const x=L?30-(1-e)*200:W-34+(1-e)*200;C.fillStyle=grad(L?0:W,0,L?W*.46:W*.54,0,'#02060be0','#02060b00');C.fillRect(L?0:W*.54,H-128,W*.46,92);ital(f.d.n.toUpperCase(),x,H-92,W<800?44:60,grad(0,-28,0,28,'#fff',lite(f.d.c,.35)),L?'left':'right');ital(f.d.job,x,H-54,19,'#dbe8ee',L?'left':'right',{w:600,s:4})};n(a,true);n(b,false);
  const z=calm?1:1+.9*Math.max(0,1-(s.pt-14)/12);if(s.pt>14||calm){C.globalAlpha=clamp((s.pt-14)/6,calm?1:0,1);ital('VS',W/2,H*.47,118*z,grad(0,-50,0,50,'#fffbe8','#ffd65c','#ff8a1e'));C.globalAlpha=1}
  C.fillStyle=grad(0,0,0,62,'#02060bf0','#02060b00');C.fillRect(0,0,W,70);ital(s.tr?'Training: '+PLACE[s.k]:'Kampf '+(s.k+1)+' von 5: '+PLACE[s.k],W/2,28,24,'#fff','center',{w:600});
  if(s.pt>150&&on3()&&!L3.v.ready(s)||L3&&!L3.off&&!L3.v&&s.pt>150){const q=(t*1.4)%1;ital('Arena wird aufgebaut …',W/2,H-20,17,'#dff6fb','center',{w:600});slab(W/2-90,H-8,180,4,'#1b2b38');slab(W/2-90+130*q,H-8,50,4,'#5fe3f3')}
  else if(s.pt>60)ital('„'+b.d.say+'“',W/2,H-20,18,'#fff','center',{w:500})}

/* ---------- cards on the stage (choice of fighter, question, result) ---------- */
let ov=null,sd=null,css=null;
const card=(s,k,html)=>{s.card=k;s.ct=performance.now();if(s.g.keys)s.g.keys={};ov.className='k-'+k;ov.innerHTML=html;ov.hidden=false;ov.scrollTop=0};
const shut=s=>{s.card=null;ov.hidden=true;ov.innerHTML='';s.g.keys={};if(s.f)for(const f of s.f)f.buf=null;cv.focus({preventScroll:true})};
const ready=s=>performance.now()-s.ct>450; /* no accidental choice while still hammering the buttons */
const STAT=h=>[['Tempo',(h.sp-.8)/.4],['Kraft',(h.id==='root'?.96:h.id==='pixel'?.6:h.id==='nova'?.76:.64)],['Reichweite',h.kick?.95:h.big?.8:.62],['Ausdauer',(h.hp-92)/13]];
const heroInfo=h=>`<h3>${h.n}</h3><p class="jb">${h.t} · ${h.job}</p><q>${h.say}</q><dl>${STAT(h).map(([n,v])=>`<dt>${n}</dt><dd><i style="width:${Math.round(clamp(v,.12,1)*100)}%"></i></dd>`).join('')}<dt class="x">Spezial</dt><dd class="tx">${h.sig.slice(0,3).join(', ')}</dd><dt class="x">Super</dt><dd class="tx">${h.sig[3]}</dd></dl>`;
function choose(s){const k=s.nk||0,h=HERO.find(h=>h.id===F.who)||HERO[0];card(s,'pick',`<div class="sel" style="--k:${h.c}"><img class="hero" src="fight/img/${h.id}.webp" alt=""><div class="inf"><h2>Wähle deinen Kämpfer</h2><div class="hi">${heroInfo(h)}</div><div class="ros">${HERO.map(h=>`<button data-h="${h.id}" style="--k:${h.c}" aria-pressed="${h.id===F.who}"><img src="fight/img/${h.id}-b.webp" alt=""><b>${h.n}</b></button>`).join('')}</div><div class="ft"><div class="lad" aria-label="Deine Gegner"><span>Gegner</span>${FOE.map((f,i)=>`<i class="${i<k?'won':i===k?'now':''}" style="--k:${f.c}" title="${f.n}"><img src="fight/img/${f.id}-b.webp" alt="${f.n}"></i>`).join('')}</div><button class="tr" data-a="train">${F.tr?'Training':'Erst trainieren'}</button><button class="go" data-a="fight">Kampf starten</button></div></div></div>`);if(L3&&L3.v&&!L3.off){L3.v.body(F.who);L3.v.body(FOE[k].id)}}
const take=id=>{F.who=id;save();const h=HERO.find(h=>h.id===id),e=ov.querySelector('.sel');ov.querySelectorAll('[data-h]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===id));if(e){e.style.setProperty('--k',h.c);if(hu)hu.style.setProperty('--c',h.c);const i=e.querySelector('.hero');i.src='fight/img/'+id+'.webp';i.classList.remove('in');void i.offsetWidth;i.classList.add('in');e.querySelector('.hi').innerHTML=heroInfo(h)}if(on3())L3.v.body(id);sTick()};
/* grade of a won fight: energy left, longest combo, blocks */
const grade=s=>{const a=s.f[0],m=s.sum,p=a.hp*.4+Math.min(m.combo,8)*4+Math.min(m.perfect,4)*5+Math.min(m.blocks,10)+(s.f[1].wins?0:18);return p>74?'S':p>54?'A':p>34?'B':'C'};
function after(s,g){const won=s.f[0].wins>1,m=s.sum;s.ph='wait';if(won)g.score+=1000;hud(g);if(g.score>(store.best.fighter||0))store.best.fighter=g.score;save();
  if(won&&s.k===4){F.won++;save();g.finish(true,'Alle Gegner besiegt!');return}
  const n=FOE[won?s.k+1:s.k];card(s,'end',`<div style="--k:${n.c}"><img src="fight/img/${n.id}.webp" alt=""><div>${won?`<b class="gr" aria-label="Note ${grade(s)}">${grade(s)}</b>`:''}<h2>${won?'Kampf gewonnen!':'Diesmal hat '+n.n+' gewonnen'}</h2><ul class="sts"><li><b>${m.hits}</b>Treffer</li><li><b>${m.combo}</b>längste Kombo</li><li><b>${m.blocks+m.perfect}</b>geblockt</li><li><b>${m.perfect}</b>perfekt geblockt</li></ul><p>${won?'Dein nächster Gegner heißt':'Deine Punkte bleiben. Tipp: Halte die Richtung weg vom Gegner, dann blockst du.'} ${won?`<b>${n.n}</b>: „${n.say}“`:''}</p><div class="bt"><button class="go" data-a="${won?'next':'again'}">${won?'Weiter kämpfen':'Revanche'}</button><button data-a="pick">Kämpfer wechseln</button><button data-a="stop">Aufhören</button></div></div></div>`);s.nk=won?s.k+1:s.k}

/* ---------- questions ---------- */
function build(s,g,keep){const m=store.mode;if(!keep){g.w=g.newWord();s.ans=null}const w=g.w,side=m==='en'?'de':'en',def=m==='def'&&w.clue,gap=m==='gap'&&w.sen;g.opts=shuf([w,...wrong(w,side)]);g.ok=g.opts.indexOf(w);
  card(s,'ask',`<div role="group" aria-label="Frage"><small>${m==='en'?'Was bedeutet das auf Deutsch?':def?'Welcher Begriff passt zur Erklärung?':gap?`Welcher Begriff fehlt? (${esc(w.de)})`:'Wie heißt das auf Englisch?'}</small><h2 class="${def||gap?'long':''}" lang="${m==='en'||def||gap?'en':'de'}">${esc(m==='en'?w.en:def?w.clue:gap?w.sen.replace('{}','_____'):w.de)}</h2><ol lang="${side}">${g.opts.map((o,i)=>`<li><button data-i="${i}" style="--k:${COL[i]}"><i>${i+1}</i><span>${esc(o[side])}</span></button></li>`).join('')}</ol><div class="out" aria-live="polite"><p>Richtig: volle Super-Energie und etwas Gesundheit. Falsch: Dein Gegner bekommt Energie.</p></div></div>`)}
function askQ(s,g){$('last').hidden=true;beep(700,.1);beep(930,.14,'triangle',.07,.1);build(s,g);freq()}
function reply(s,g,i){if(s.card!=='ask'||!ready(s)||s.ans!==null)return;const ok=i===g.ok,w=g.w,[a,b]=s.f;s.ans=i;s.ct=performance.now();
  if(ok){g.good(w,300);a.en=100;a.hp=Math.min(100,a.hp+20);a.red=a.hp}else{g.bad(w);b.en=Math.min(100,b.en+50);g.queue.splice(1,0,w)}$('last').hidden=true;
  ov.querySelectorAll('[data-i]').forEach((e,k)=>{e.disabled=true;e.className=k===g.ok?'ok':k===i?'no':'dim'});
  ov.querySelector('.out').innerHTML=`<p><b class="${ok?'ok':'no'}">${ok?'Richtig! Super-Energie ist voll.':'Leider falsch.'}</b> <strong><span lang="en">${esc(w.en)}</span> = ${esc(w.de)}</strong></p>${w.def?`<p lang="en">${esc(w.def)}</p>`:''}${w.sen?`<p lang="en">Example: ${esc(w.sen.replace('{}',w.en))}</p>`:''}<p class="ln"><a href="${esc(duck(w.en))}" target="_blank" rel="noopener">Mehr Infos bei Duck.ai</a><a href="${esc(YT(w.en))}" target="_blank" rel="noopener">YouTube</a></p><div class="nx"><button class="go" data-a="on">Weiter kämpfen</button><span>Nächste Frage: <b data-ev></b></span><button data-f="-1">Seltener</button><button data-f="1">Öfter</button></div>`;freq();ov.querySelector('.out').scrollIntoView({block:'nearest'})}
function on(s,g){s.left=F.every;shut(s);$('last').hidden=false;if(s.ph==='fight'){for(const f of s.f)f.in={};s.stop=30;s.go=1}freq()}
/* time between questions: what has already been fought counts */
function every(d){const s=ME.g&&ME.g.s,i=clamp(Q_STEPS.indexOf(F.every)-d,0,Q_STEPS.length-1),n=Q_STEPS[i];if(n===F.every)return;if(s&&s.left!==undefined&&s.card!=='ask')s.left=Math.max(3,n-Math.max(0,F.every-s.left));F.every=n;save();sTick();freq()}
function freq(){const i=Q_STEPS.indexOf(F.every);document.querySelectorAll('#play [data-ev]').forEach(e=>e.textContent=qName(F.every));document.querySelectorAll('#play [data-f]').forEach(b=>b.disabled=b.dataset.f==='1'?i===0:i===Q_STEPS.length-1);const r=$('fSl');if(r){r.value=Q_STEPS.length-1-i;r.setAttribute('aria-valuetext',qName(F.every))}tick(true)}
let lt='';function tick(force){const s=ME.g&&ME.g.s,e=$('fLeft');if(!e||!s)return;const t=s.tr?'nach dem Training':s.card==='ask'?'jetzt':s.left<=0?'gleich':clock(s.left);if(t!==lt||force){lt=t;e.textContent=t}}

/* ---------- HUD: every move as a button in the picture (mouse, finger) with its key; lights up with the keyboard too ---------- */
let hu=null,tb=null,HB={},hk='',tk0='';const fingers=new Map(),coarse=matchMedia('(pointer:coarse)');
const thumb=()=>coarse.matches&&innerHeight>innerWidth,onStage=()=>!!hu&&F.hud!=='off'&&!ht; /* thumb: phone or tablet held upright */
let ht=false;
const IC={punch:'<path d="M5 10.5h12.5a2.5 2.5 0 0 1 2.5 2.5v2a5 5 0 0 1-5 5H9.5a4.5 4.5 0 0 1-4.5-4.5z"/><path d="M5 10.5V7.5a1.7 1.7 0 0 1 3.5 0v3M8.5 10V6.2a1.75 1.75 0 0 1 3.5 0V10M12 10V6.2a1.75 1.75 0 0 1 3.5 0V10M15.5 10.5V7.5a1.7 1.7 0 0 1 3.5 0v3.5M5 14.5h6.5"/>',
 kick:'<path d="M6 3l2.5 9L6.5 19.5H20c0-2.5-2-3.5-4-3.7l-3.3-.5L14.5 11 12 3"/><path d="M6.5 19.5V21.5h13.5v-2"/>',throw:'<path d="M4 17A8.5 8.5 0 0 1 18.5 9.5"/><path d="M19.5 4v6h-6M11 20.5h9"/><circle cx="5" cy="20" r="1.6"/>',
 block:'<path d="M12 2.8l8 2.9v5.8c0 4.9-3.3 8.3-8 9.7-4.7-1.4-8-4.8-8-9.7V5.7z"/><path d="M12 7v9.5"/>',shot:'<circle cx="15.5" cy="12" r="5.5"/><circle cx="15.5" cy="12" r="1.8" fill="currentColor"/><path d="M2.5 7.5H8M1.5 12h5.5M2.5 16.5H8"/>',
 rush:'<path d="M3 19.5l8.5-4L20 5.5"/><path d="M13 4.5h8v8M3 13.5h4.5M5 9.5h4.5"/>',rise:'<path d="M5 20.5c7.5 0 9.5-5 9.5-16"/><path d="M9 9.5l5.5-6 5.5 6M4 15.5h4"/>',
 turbo:'<path fill="currentColor" d="M13.5 2L5 14h6l-1.5 8L19 9.5h-6.3z"/>',super:'<path fill="currentColor" d="M12 1.5l2.7 7.8 7.8 2.7-7.8 2.7L12 22.5l-2.7-7.8L1.5 12l7.8-2.7z"/>',dl:'<path d="M12.5 5l-7 7 7 7M19.5 5l-7 7 7 7"/>',dr:'<path d="M11.5 5l7 7-7 7M4.5 5l7 7-7 7"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const HL=[['shot','Geschoss','L'],['rush','Sprungkick','vor L'],['rise','Haken','S L'],['turbo','Turbo','O'],['punch','Schlag','J'],['kick','Kick','K'],['throw','Wurf','U'],['block','Blocken','Leertaste']];
function mkHud(g,click){hu=document.createElement('div');hu.id='fHud';hu.setAttribute('role','group');hu.setAttribute('aria-label','Steuerung im Bild');const bt=([k,n,key])=>`<button type="button" tabindex="-1" data-b="${k}" class="${['shot','rush','rise'].includes(k)?'sp':k==='turbo'?'tu':''}" aria-label="${n}">${svg(k)}<span>${n}</span><kbd>${key}</kbd>${k==='turbo'?'<em></em>':''}</button>`;
  hu.innerHTML=`<div class="mv"><button type="button" tabindex="-1" data-b="dl" class="ds" aria-label="schneller Schritt nach links">${svg('dl')}<kbd>Q</kbd></button><div class="st" aria-label="Bewegen"><i data-d="up">W</i><i data-d="left">A</i><i data-d="right">D</i><i data-d="down">S</i><u></u></div><button type="button" tabindex="-1" data-b="dr" class="ds" aria-label="schneller Schritt nach rechts">${svg('dr')}<kbd>E</kbd></button></div><div class="ac">${HL.map(bt).join('')}</div><button type="button" tabindex="-1" data-b="super" class="su" aria-label="Super"><s></s>${svg('super')}<span>Super</span><kbd>I</kbd></button>`;
  tb=document.createElement('div');tb.id='fTr';tb.hidden=true;tb.setAttribute('aria-live','polite');tb.onclick=click;
  HB={};hu.querySelectorAll('[data-b],[data-d]').forEach(e=>HB[e.dataset.b||e.dataset.d]=e);const st=hu.querySelector('.st'),knob=st.querySelector('u');
  /* stick: eight directions, the finger may slide */
  const steer=(e,off)=>{const k=ME.g&&ME.g.keys;if(!k)return;const b=st.getBoundingClientRect(),r=b.width/2,x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r,d=Math.hypot(x,y),on=!off&&d>.2,a=Math.atan2(y,x),c=Math.cos(a),q=Math.sin(a);k.left=on&&c<-.42;k.right=on&&c>.42;k.up=on&&q<-.5;k.down=on&&q>.5;knob.style.transform=on?`translate(${c*Math.min(d,1)*r*.42}px,${q*Math.min(d,1)*r*.42}px)`:''};
  hu.addEventListener('mousedown',e=>e.preventDefault());hu.addEventListener('contextmenu',e=>e.preventDefault());
  hu.addEventListener('pointerdown',e=>{e.preventDefault();if(e.button>0||!ME.g||ME.g!==g)return;const b=e.target.closest('[data-b]'),s=e.target.closest('.st');try{hu.setPointerCapture(e.pointerId)}catch(_){}
    if(s){fingers.set(e.pointerId,'st');if(live()&&!g.s.card)steer(e)}else if(b){const k=b.dataset.b;fingers.set(e.pointerId,k);b.classList.add('dn');if(!live()||g.s.card)return;if(k==='block')g.keys.block=true;else g.def.press(g,k)}cv.focus({preventScroll:true})});
  hu.addEventListener('pointermove',e=>{if(fingers.get(e.pointerId)==='st'&&live()&&!g.s.card)steer(e)});
  const up=e=>{const k=fingers.get(e.pointerId);if(!k)return;fingers.delete(e.pointerId);if(k==='st')steer(e,true);else{HB[k].classList.remove('dn');if(k==='block'&&ME.g)ME.g.keys.block=false}};hu.addEventListener('pointerup',up);hu.addEventListener('pointercancel',up);hu.addEventListener('lostpointercapture',up);
  hu.style.setProperty('--c',(HERO.find(h=>h.id===F.who)||HERO[0]).c);hudSet()}
/* place and size: over the picture with a mouse, under the picture with fingers */
function hudSet(){if(!hu)return;const c=ht=thumb(),home=c?$('pad'):$('stage');if(coarse.matches&&F.hud==='off')F.hud='m';if(hu.parentNode!==home){$('pad').innerHTML='';home.appendChild(tb);home.appendChild(hu)}hu.className=(c?'thumb':'ovl')+(F.swap?' sw':'');hk='';const h=$('fHs');if(h)h.value=F.hud;HB.shot.title=HERO.find(h=>h.id===F.who).sig[0];hudFit()}
let hw=0,dU=1;function hudFit(){hw=cv.width+F.hud;const w=(ht?innerWidth:$('stage').clientWidth);dU=+(ht?clamp(w/390,.82,1.5)*(F.hud==='s'?.9:1):clamp(w/1010,.62,1.2)*({s:.84,l:1.16}[F.hud]||1)).toFixed(3);hu.style.setProperty('--u',dU)}
coarse.addEventListener&&coarse.addEventListener('change',hudSet);
/* which button would be a good idea right now? */
function tip(s,a,b){if(s.tr&&!s.tr.free)return s.tr.w?[]:(LES[s.tr.i]||{k:[]}).k;if(!F.help||s.ph!=='fight')return[];
  if(a.st==='atk'&&a.done&&a.hitst){const t=MV[a.mv].tier;if(t)return t<1.5?(a.mv==='punch'?['punch','kick']:['kick','shot']):t<2?['kick']:a.en>=100?['super']:['shot','rush']}
  if(b.st==='fall'&&!b.inv&&b.y>20&&Math.abs(a.x-b.x)<230)return['kick'];
  const ds=Math.abs(a.x-b.x);if(b.st==='atk'&&b.n<=MV[b.mv].s+2&&ds<(baseMv(b.mv)==='rush'?300:150)||s.shots.some(p=>p.o===b&&Math.abs(p.x-a.x)<200))return['block'];
  if((b.st==='guard'||b.st==='blk')&&ds<90)return['throw'];if(a.en>=100&&ds<420)return['super'];return[]}
function deck(s,g){if(!hu)return;if(ht!==thumb())hudSet();if(hw!==cv.width+F.hud)hudFit();const show=!!s.f&&!s.card&&s.ph!=='vs'&&s.ph!=='pick'&&F.hud!=='off';if(ht)hu.hidden=false;else if(hu.hidden===show)hu.hidden=!show;if(tb.hidden===!!(s.tr&&show||s.tr&&!s.card&&s.ph!=='vs'))tb.hidden=!tb.hidden;if(!s.f)return;
  const[a,b]=s.f,k=g.keys,now=performance.now(),t=tip(s,a,b),en=Math.floor(a.en),on=x=>x==='block'?blocks(a)&&live0(s):x in lit?now-lit[x]<150:0,off={shot:s.shots.some(p=>p.o===a),turbo:a.en<EXC&&!a.tb,super:a.en<100};
  let q='';for(const x in HB){const c=(k[x]&&HB[x].dataset.d||on(x)?'on ':'')+(t.includes(x)?'tip ':'')+(off[x]?'off ':'')+(x==='turbo'&&a.tb||a.tb&&a.en>=EXC&&['shot','rush','rise'].includes(x)?'arm ':'')+(x==='super'&&a.en>=100?'full ':'');q+=x+c}q+=en;
  if(q!==hk){hk=q;for(const x in HB){const e=HB[x],c=(k[x]&&e.dataset.d||on(x)?'on ':'')+(t.includes(x)?'tip ':'')+(off[x]?'off ':'')+(x==='turbo'&&a.tb||a.tb&&a.en>=EXC&&['shot','rush','rise'].includes(x)?'arm ':'')+(x==='super'&&a.en>=100?'full ':'');for(const n of['on','tip','off','arm','full'])e.classList.toggle(n,c.includes(n+' '))}HB.super.style.setProperty('--e',en+'%');HB.turbo.querySelector('em').textContent=Math.floor(a.en/EXC)}
  if(s.tr){const r=s.tr,l=LES[r.i],n=r.free?'free':r.i+'/'+r.n+'/'+!!r.w;if(n!==tk0){tk0=n;tb.innerHTML=r.free?'<div><b>Freies Training</b><p>Probier alles aus. Deine Energie füllt sich von selbst.</p></div><button data-a="leave">Beenden</button>':l?`<div class="${r.w?'ok':''}"><small>Übung ${r.i+1} von ${LES.length}</small><i>${Array.from({length:l.n},(_,i)=>`<s class="${i<r.n?'y':''}"></s>`).join('')}</i><b>${r.w?'Gut gemacht!':l.t}</b><p>${l.h}</p></div><button data-a="skip">Überspringen</button><button data-a="leave">Beenden</button>`:''}}else tk0=''}

/* ---------- side panel ---------- */
const style=()=>{css=document.createElement('style');css.textContent=`
#play[data-g=fighter]{grid-template-columns:minmax(250px,300px) minmax(0,1fr)}[data-g=fighter] #ask,[data-g=fighter] #gHow{display:none!important}
#fSd{display:grid;gap:12px}#fSd section{background:linear-gradient(180deg,color-mix(in srgb,var(--k) 15%,#0b1d29),#0b1d29);border:1px solid color-mix(in srgb,var(--k) 40%,#12303f);border-radius:16px;padding:12px 14px}#fSd h2{font-size:18px;margin:0 0 2px}#fSd p{margin:0;color:var(--soft);font-size:15px;line-height:1.4}#fSd p b{color:#fff}
#fSd [data-ev]{display:block;font:700 23px/1.2 Outfit,sans-serif;color:#ffe28a}#fSl{accent-color:var(--k);padding:0!important;border:0!important;background:none!important;min-height:36px!important;margin:0}.fB{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:2px 0 10px}#fSd .go{width:100%;margin-top:8px}
#fSd dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:8px 0 0;font-size:14.5px;line-height:1.3;align-items:center}#fSd dt{display:flex;gap:4px}#fSd dd{margin:0;color:var(--soft)}#fSd kbd{font:600 13px/1 Outfit,sans-serif;background:#04101a;border:1px solid #3a5a6c;border-bottom-width:3px;border-radius:6px;padding:5px 7px;color:#fff;white-space:nowrap}
#fOv{position:absolute;inset:0;z-index:3;overflow:auto;display:grid;place-items:safe center;padding:12px;background:#040a12c9}#fOv>div{background:#0b1d29;border:2px solid var(--k);border-radius:20px;padding:16px 20px;width:min(760px,100%)}#fOv h2{font-size:clamp(24px,3vw,38px);overflow-wrap:break-word;margin:2px 0 12px}#fOv h2.long{font:600 clamp(17px,1.7vw,21px)/1.4 Outfit,sans-serif}#fOv small{font-size:16px;font-weight:600;color:var(--k)}
#fOv ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}#fOv ol button{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:center;width:100%;height:100%;text-align:left;font-size:17px;line-height:1.25;min-height:54px;border:2px solid var(--k);padding:6px 10px;overflow-wrap:anywhere;hyphens:auto}#fOv ol i{font:700 19px/34px Outfit,sans-serif;text-align:center;border-radius:50%;background:var(--k);color:#10202b}#fOv ol .ok{border-color:#5df0a4;background:#124a38}#fOv ol .no{border-color:#ff6b6b;background:#4a1d26}#fOv ol .dim{opacity:.45}
#fOv .out{margin-top:12px;font-size:15.5px;line-height:1.4}#fOv .out p{margin:0 0 5px}.out>p:only-child{color:var(--soft)}.out .ok{color:#7dffb0}.out .no{color:#ffb347}.out .ln{display:flex;gap:18px;flex-wrap:wrap}.nx{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}.nx .go{min-width:180px;font-size:18px}.nx span{margin-left:auto;color:var(--soft)}.nx span b{color:#ffe28a}
#f3{position:absolute;inset:0;width:100%;height:100%;display:block}
[data-g=fighter] #stage{background:#04080e}[data-g=fighter] #cv{outline:0}[data-g=fighter] #intro{background:linear-gradient(#02060bb0,#02060b55 45%,#02060be8),url(fight/img/tile1.webp) 50% 40%/cover}[data-g=fighter] #intro b{color:#fff;font-style:italic;text-transform:uppercase;letter-spacing:-.01em;text-shadow:0 4px 0 #a81f4e,0 0 40px #000}
#fOv{container-type:size}#fOv.k-pick{padding:0;place-items:stretch;background:#04080e}#fOv.k-pick>.sel{width:100%;border:0;border-radius:0;padding:0;position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);background:radial-gradient(80% 100% at 24% 42%,color-mix(in srgb,var(--k) 62%,#050b12),color-mix(in srgb,var(--k) 16%,#050b12) 58%,#050b12);min-height:100%}
.sel::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(105deg,#ffffff0a 0 34px,#0000 34px 86px)}.sel .hero{position:absolute;left:25.5%;top:2%;height:128%;translate:-50% 0;filter:drop-shadow(0 18px 26px #000a)}.sel .hero.in{animation:hin .32s cubic-bezier(.2,.9,.3,1)}@keyframes hin{from{transform:translateX(-46px);opacity:0}}
.sel .inf{grid-column:2;position:relative;display:flex;flex-direction:column;justify-content:center;gap:clamp(4px,1.7cqh,16px);padding:clamp(6px,2cqh,26px) clamp(14px,3cqw,44px) clamp(6px,2cqh,26px) 14px}
#fOv .sel h2{font-size:clamp(15px,3.6cqh,24px);font-weight:600;color:#dcebf1;margin:0}.sel h3{font:italic 700 clamp(30px,12cqh,84px)/.95 Outfit,sans-serif;text-transform:uppercase;color:#fff;margin:0;text-shadow:0 3px 0 color-mix(in srgb,var(--k) 60%,#000)}.sel .jb{margin:4px 0 2px;font-weight:600;color:color-mix(in srgb,var(--k) 62%,#fff);font-size:clamp(13px,3.3cqh,19px)}.sel q{quotes:"„" "“";color:#d3e0e7;font-size:clamp(13px,3cqh,17px)}
.sel dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:clamp(1px,.7cqh,8px) 14px;margin:clamp(2px,1.2cqh,12px) 0 0;align-items:center;max-width:460px;font-size:clamp(12.5px,2.9cqh,16px);line-height:1.35}.sel dt{color:#c5d6de}.sel dd{margin:0;height:9px;background:#0008;transform:skewX(-18deg);overflow:hidden}.sel dd i{display:block;height:100%;background:linear-gradient(90deg,color-mix(in srgb,var(--k) 55%,#000),var(--k) 60%,#fff);transition:width .35s}.sel dd.tx{height:auto;background:none;transform:none;color:#fff;font-weight:600}
.ros{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;max-width:min(470px,78cqh)}.ros button{position:relative;padding:0!important;aspect-ratio:1/1.02;border:2px solid #ffffff38!important;border-radius:4px!important;overflow:hidden;background:linear-gradient(color-mix(in srgb,var(--k) 62%,#0b1d29),#071019)!important;transform:skewX(-6deg);min-height:0!important}.ros img{position:absolute;inset:0 0 auto;width:112%;left:-6%;top:-2%;transform:skewX(6deg)}.ros b{position:absolute;inset:auto 0 0;padding:16px 4px 4px;background:linear-gradient(#0000,#02060be8);font-size:clamp(13px,1.15vw,17px);transform:skewX(6deg)}.ros [aria-pressed=true]{border-color:#fff!important;box-shadow:0 0 0 3px var(--k),0 0 26px var(--k)}
.ft{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px}.lad{display:flex;align-items:center;gap:6px;color:#c5d6de;font-size:14px}.lad span{margin-right:6px}.lad i{width:clamp(30px,8cqh,48px);aspect-ratio:1;overflow:hidden;border:2px solid #ffffff2b;background:color-mix(in srgb,var(--k) 34%,#071019);transform:skewX(-6deg)}.lad img{width:100%;display:block;filter:brightness(.62)}.lad .now{border-color:var(--k)}.lad .now img{filter:none}.lad .won img{filter:grayscale(1) brightness(.5)}
#fOv.k-pick .go{order:-2;min-width:min(210px,100%);font-size:19px;border-radius:4px!important;transform:skewX(-6deg);min-height:48px}
#fOv.k-end>div{display:grid;grid-template-columns:minmax(0,230px) minmax(0,1fr);gap:18px;align-items:center;width:min(820px,100%);padding:0 24px 0 0;overflow:hidden;position:relative;background:linear-gradient(100deg,color-mix(in srgb,var(--k) 48%,#07121b),#07121b 46%)}.k-end>div>div{padding:18px 0}.k-end img{width:150%;margin-left:-25%;align-self:start;height:330px;object-fit:cover;object-position:50% 0}.k-end .bt{justify-content:start}.k-end p{font-size:16.5px;margin:0}.gr{float:right;font:italic 700 84px/.85 Outfit,sans-serif;color:#ffd65c;text-shadow:0 4px 0 #9a5a10;margin-left:12px}
.sts{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:6px 22px;color:#b9cfda;font-size:14px}.sts b{display:block;font:700 27px/1.1 Outfit,sans-serif;color:#fff}
#fSd select{min-height:44px;margin-top:6px}
#fSd label{display:block;margin-top:8px;font-size:14.5px;color:var(--soft)}#fSd label.ck{display:flex;align-items:center;gap:10px;color:#eaf6f9;min-height:36px;margin-top:4px}#fSd .ck input{width:20px;height:20px;min-height:0;flex:none;accent-color:var(--k);padding:0}#fSd .hd0 button{width:100%;margin-top:8px}#fSd summary{font:700 18px/1.3 Outfit,sans-serif;cursor:pointer;min-height:32px}
#fHud{--u:1;--c:#5fe3f3;display:flex;align-items:end;gap:calc(14px*var(--u));user-select:none;-webkit-user-select:none;touch-action:none;pointer-events:none;font-family:Outfit,sans-serif}#fHud>*,#fHud button,#fHud .st{pointer-events:auto}#fHud .ac,#fHud .mv{pointer-events:none}
#fHud.ovl{position:absolute;inset:auto calc(14px*var(--u)) calc(12px*var(--u));z-index:2}#fHud.ovl .ac{margin-left:auto}#fHud.sw{flex-direction:row-reverse}#fHud.ovl.sw .ac{margin:0 auto 0 0}
#fHud kbd{font:700 calc(11.5px*var(--u))/1 Outfit,sans-serif;color:#0b1620;background:#e9f3f6;border-radius:3px;padding:calc(2.5px*var(--u)) calc(5px*var(--u));white-space:nowrap}
#fHud svg{width:calc(25px*var(--u));height:calc(25px*var(--u));fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#fHud button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(3px*var(--u));padding:0;min-height:0;color:#f2fafc;background:linear-gradient(#1b2b38e8,#0a141ce8);border:calc(2px*var(--u)) solid #ffffff3d;border-radius:calc(12px*var(--u));cursor:pointer;box-shadow:0 calc(4px*var(--u)) 0 #02060bb0,inset 0 1px 0 #ffffff38;transition:transform .05s,opacity .150s,border-color .120s,background .120s}
#fHud .ac{display:flex;gap:calc(6px*var(--u))}#fHud .ac button{width:calc(66px*var(--u));height:calc(66px*var(--u))}#fHud.ovl .ac button[data-b=punch]{order:-4}#fHud.ovl .ac button[data-b=kick]{order:-3}#fHud.ovl .ac button[data-b=throw]{order:-2}#fHud.ovl .ac button[data-b=block]{order:-1;margin-right:calc(8px*var(--u))}
#fHud span{font:600 calc(11.8px*var(--u))/1 Outfit,sans-serif}#fHud.ovl .ac kbd,#fHud.ovl .su kbd,#fHud.ovl .ds kbd{position:absolute;top:calc(-9px*var(--u));left:50%;translate:-50% 0;box-shadow:0 1px 4px #000a}
#fHud .sp{color:color-mix(in srgb,var(--c) 45%,#fff);background:linear-gradient(color-mix(in srgb,var(--c) 42%,#0f1c26ee),color-mix(in srgb,var(--c) 14%,#0a141cee));border-color:color-mix(in srgb,var(--c) 70%,#0000)}
#fHud .tu{color:#ffe08a;border-color:#ffd65c80}#fHud .tu em{position:absolute;right:calc(3px*var(--u));bottom:calc(17px*var(--u));font:700 calc(13px*var(--u))/1 Outfit,sans-serif;color:#fff}
#fHud .su{flex:none;width:calc(92px*var(--u));height:calc(92px*var(--u));border-radius:50%;border:0;color:#fff;background:conic-gradient(#ffd65c var(--e,0%),#ffffff2e 0);isolation:isolate}#fHud .su s{position:absolute;inset:calc(6px*var(--u));border-radius:50%;z-index:-1;background:radial-gradient(circle at 50% 28%,#33475a,#0a141c 75%)}#fHud .su svg{width:calc(34px*var(--u));height:calc(34px*var(--u))}#fHud .su span{font-size:calc(14px*var(--u));font-weight:700}#fHud .su.full s{background:radial-gradient(circle at 50% 28%,#ffe9a6,#f0a51f 60%,#b8650c)}#fHud .su.full{color:#2a1500;box-shadow:0 0 calc(26px*var(--u)) #ffc83dbb,0 4px 0 #02060bb0}
#fHud .mv{display:flex;align-items:center;gap:calc(5px*var(--u));flex:none}#fHud .ds{width:calc(38px*var(--u));height:calc(60px*var(--u))}#fHud .ds svg{width:calc(20px*var(--u));height:calc(20px*var(--u))}
#fHud .st{position:relative;width:calc(118px*var(--u));height:calc(118px*var(--u));border-radius:50%;background:radial-gradient(circle,#0a141cf0 27%,#1b2b38d8 29%,#0a141cd8 70%);border:calc(2px*var(--u)) solid #ffffff3d;box-shadow:0 calc(4px*var(--u)) 0 #02060bb0,inset 0 1px 0 #ffffff38;cursor:pointer;touch-action:none}
#fHud .st i{position:absolute;display:grid;place-items:center;width:34%;height:34%;font:700 calc(12px*var(--u))/1 Outfit,sans-serif;color:#fff;pointer-events:none}#fHud .st i::before{content:"";position:absolute;border:calc(7px*var(--u)) solid #0000;border-bottom-color:currentColor;top:calc(-6px*var(--u))}#fHud .st i[data-d=up]{left:33%;top:7%}#fHud .st i[data-d=down]{left:33%;bottom:7%}#fHud .st i[data-d=down]::before{top:auto;bottom:calc(-6px*var(--u));rotate:180deg}#fHud .st i[data-d=left]{left:7%;top:33%}#fHud .st i[data-d=left]::before{left:calc(-6px*var(--u));top:calc(50% - 7px*var(--u));rotate:-90deg}#fHud .st i[data-d=right]{right:7%;top:33%}#fHud .st i[data-d=right]::before{right:calc(-6px*var(--u));top:calc(50% - 7px*var(--u));rotate:90deg}
#fHud .st u{position:absolute;inset:39%;border-radius:50%;background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--c) 45%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 40%,#000));pointer-events:none}
@media(hover:hover){#fHud button:hover:not(.off){border-color:#fff}}
#fHud .off{opacity:.5}#fHud .su.off{opacity:.88}#fHud .arm{border-color:#ffd65c;background:linear-gradient(#8a6410f0,#33240af0);color:#fff3c8}
#fHud .tip{border-color:#ffe28a;box-shadow:0 0 0 calc(3px*var(--u)) #ffd65c,0 0 calc(22px*var(--u)) #ffd65ccc;opacity:1}#fHud .st i.tip{color:#ffd65c;box-shadow:none}
#fHud button.on,#fHud button.dn{transform:translateY(calc(4px*var(--u))) scale(.96);background:linear-gradient(#fff,color-mix(in srgb,var(--c) 60%,#fff));color:#06202a;box-shadow:0 0 calc(18px*var(--u)) var(--c)}#fHud .st i.on{color:var(--c)}#fHud .su.on,#fHud .su.dn{background:#ffd65c}
/* fingers: two blocks under the picture */
#play[data-g=fighter] #pad{padding:10px 10px 14px;touch-action:none}#fHud.thumb{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;align-items:center}#fHud.thumb .mv{display:grid;grid-template-columns:1fr 1fr;grid-row:1/3}#fHud.thumb .st{grid-column:1/-1;grid-row:1;width:calc(132px*var(--u));height:calc(132px*var(--u))}#fHud.thumb .ds{width:auto;height:calc(44px*var(--u))}#fHud.thumb .ac{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-column:2;grid-row:2;gap:7px}#fHud.thumb .ac button{width:auto;height:calc(64px*var(--u));min-width:0;max-width:none}#fHud.thumb .ac span{font-size:calc(10.4px*var(--u))}#fHud.thumb .su{grid-column:2;grid-row:1;width:100%;height:calc(48px*var(--u));border-radius:12px;flex-direction:row;gap:8px;background:linear-gradient(90deg,#ffd65c var(--e,0%),#ffffff2e 0)}#fHud.thumb .su s{border-radius:9px;inset:4px}#fHud.thumb .su svg{width:22px;height:22px}#fHud.thumb kbd,#fHud.thumb .st i{font-size:0;padding:0}#fHud.thumb button{max-width:none}#fHud.thumb.sw{grid-template-columns:minmax(0,1fr) auto}#fHud.thumb.sw .mv{grid-column:2}#fHud.thumb.sw .ac,#fHud.thumb.sw .su{grid-column:1}
#fTr{position:absolute;z-index:2;left:50%;top:17.5%;width:max-content;translate:-50% 0;display:flex;align-items:center;gap:8px;max-width:calc(100% - 24px);padding:8px 10px 8px 18px;background:#071019ea;border:1px solid #ffffff30;border-radius:14px}#fTr small{color:#ffe28a;font-weight:600;font-size:13px}#fTr b{display:block;font:700 clamp(17px,1.7vw,22px)/1.15 Outfit,sans-serif}#fTr p{margin:2px 0 0;font-size:14px;line-height:1.3;color:#c5d6de;max-width:62ch}#fTr .ok b{color:#7dffb0}#fTr i{display:inline-flex;gap:5px;margin-left:10px}#fTr s{width:26px;height:6px;border-radius:3px;background:#ffffff2e}#fTr s.y{background:#5df0a4}#fTr button{flex:none;font-size:14px;padding:4px 12px}
@media(pointer:coarse){#fHud.ovl kbd{display:none}#fHud.ovl .st i{color:#0000}#fHud.ovl .st i::before{border-bottom-color:#fff}#fHud.ovl .st i.tip::before{border-bottom-color:#ffd65c}}
#play[data-g=fighter] #pad{flex-wrap:wrap}#play[data-g=fighter] #pad #fTr{position:static;translate:0;width:100%;max-width:none;justify-content:space-between}#pad #fTr button{flex:none;min-height:44px;font-size:14px}#pad #fTr>div{flex:1}
#fOv.k-pick .tr{order:-1;border-radius:4px;transform:skewX(-6deg);min-height:48px;font-size:17px;background:#04101ab8;border-color:#ffffff66}
@media(max-width:860px){#fSd{display:contents}#fSd section{margin:0 12px 8px;order:3}#fSd .mo{order:8}#fSd .gq{order:9}#fSd .hd0{order:7}#fTr{padding:6px 8px 6px 10px;top:21%;gap:5px}#fTr p{font-size:12px}#fTr small{font-size:11.5px}#fTr b{font-size:14.5px}#fTr i{margin-top:3px}#fTr button{padding:2px 8px;font-size:12px;min-height:36px}#fOv.k-pick .tr,#fOv.k-pick .go{min-height:38px!important;font-size:14px!important;padding:4px 6px;min-width:0!important;flex:1 1 40%;line-height:1.1}.sel dt.x,.sel dd.tx{display:none}[data-g=fighter] #stage{height:calc(100vw*.76)!important;max-height:70vh}#fOv{padding:6px}#fOv>div{padding:10px 12px;border-radius:14px}#fOv h2{font-size:21px;margin-bottom:6px}#fOv ol button{font-size:14px;grid-template-columns:24px 1fr;gap:6px;min-height:44px;padding:4px 6px}#fOv ol i{font-size:14px;line-height:24px}#fOv small{font-size:14px}#fOv .out{font-size:14px;margin-top:8px}#fOv.k-pick>.sel{grid-template-columns:minmax(0,.62fr) minmax(0,1fr)}.sel .hero{left:14%;height:112%}.sel .inf{gap:5px;padding:7px 9px}#fOv .sel h2,.sel q{display:none}.sel h3{font-size:27px}.sel .jb{font-size:12px;margin:0}.sel dl{margin:2px 0 0;gap:2px 8px;font-size:12px}.sel dd{height:6px}.ros{gap:5px}.ros b{font-size:12px;padding:8px 2px 2px}.lad{display:none}#fOv.k-pick .go{min-height:40px;font-size:16px;padding:4px}#fOv.k-end>div{padding:0 10px 0 0;gap:6px;grid-template-columns:90px 1fr}.k-end>div>div{padding:8px 0}.k-end p{font-size:14px}.k-end img{height:220px;width:210%;margin-left:-55%}.gr{font-size:48px}.sts{gap:2px 12px;font-size:12px;margin-bottom:6px}.sts b{font-size:19px}.nx .go{width:100%}.nx span{margin-left:0;flex:1}
 #fSd .fr{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px;align-items:center;padding:8px 12px}#fSd .fr h2,#fSl,#fSd .hn{display:none}#fSd [data-ev]{font-size:17px}.fB{margin:0}#fSd .go{margin:0}#fSd .fB button{padding:4px}}
@media(max-width:860px) and (pointer:coarse){#fSd .kb{display:none}}`;document.head.appendChild(css)};style();
function side(g){
  sd=document.createElement('div');sd.id='fSd';sd.innerHTML=`<section class="fr"><h2>Wie oft eine Frage?</h2><p><b data-ev></b></p><input type="range" id="fSl" min="0" max="${Q_STEPS.length-1}" step="1" aria-label="Häufigkeit der Fragen, links selten, rechts oft"><div class="fB"><button data-f="-1">Seltener</button><button data-f="1">Öfter</button></div><p>Nächste Frage: <b id="fLeft"></b></p><button class="go" data-a="now">Frage jetzt</button><p class="hn" style="margin-top:8px">Eine richtige Antwort füllt deine Super-Energie.</p></section>
<section class="hd0"><h2>HUD</h2><p>Die Knöpfe im Bild steuern alles: per Maus, per Finger oder mit der Taste, die darauf steht.</p><label>Größe<select id="fHs"><option value="s">Klein</option><option value="m">Normal</option><option value="l">Groß</option><option value="off">Aus (nur Tastatur)</option></select></label><label class="ck"><input type="checkbox" id="fHh"> Tipps: Der passende Knopf leuchtet</label><label class="ck"><input type="checkbox" id="fHw"> Seiten tauschen</label><button data-a="train2">Training starten</button></section>
<section class="mo"><details><summary>Alle Angriffe</summary><dl class="kb"><dt><kbd>A</kbd><kbd>D</kbd></dt><dd>gehen</dd><dt><kbd>W</kbd><kbd>S</kbd></dt><dd>springen, ducken</dd><dt><kbd>Q</kbd><kbd>E</kbd></dt><dd>schneller Schritt, ausweichen</dd><dt><kbd>Leertaste</kbd></dt><dd>blocken</dd><dt><kbd>J</kbd></dt><dd>Schlag</dd><dt><kbd>K</kbd></dt><dd>Kick</dd><dt><kbd>U</kbd></dt><dd>Wurf</dd><dt><kbd>L</kbd></dt><dd>Geschoss</dd><dt><kbd>vor</kbd><kbd>L</kbd></dt><dd>Sprungkick</dd><dt><kbd>S</kbd><kbd>L</kbd></dt><dd>Haken</dd><dt><kbd>O</kbd></dt><dd>Turbo für die nächste Spezialattacke</dd><dt><kbd>I</kbd></dt><dd>Super</dd><dt><kbd>H</kbd></dt><dd>HUD an und aus</dd></dl><p class="kb" style="margin-top:6px">Oder Pfeiltasten mit <b>X C V B</b> für Schlag, Kick, Spezial und Super. Fragen: <b>1 bis 4</b>, Häufigkeit: <b>+</b> und <b>−</b>.</p></details><p style="margin-top:8px"><b>Kombo:</b> Schlag, Schlag, Kick, Spezial schnell nacheinander.<br><b>Lufttreffer:</b> Der Turbo-Sprungkick wirft den Gegner hoch. Triff ihn noch einmal, bevor er landet.<br><b>Deckung:</b> Die dünne Linie unter der Gesundheit. Ist sie leer, bricht die Deckung. Das gilt auch für deinen Gegner.<br><b>Perfekt blocken:</b> erst im letzten Moment blocken. Dein Gegner taumelt.</p></section><section class="gq"><h2>Grafik</h2><select id="fGq" aria-label="Grafik"><option value="auto">Automatisch</option><option value="hoch">Hoch</option><option value="mittel">Mittel</option><option value="niedrig">Niedrig (schwacher PC)</option><option value="2d">Einfach (ohne 3D)</option></select></section>`;
  $('side').prepend(sd);ov=document.createElement('div');ov.id='fOv';ov.hidden=true;$('stage').appendChild(ov);
  const click=e=>{const b=e.target.closest('button,a');if(!b||!ME.g||ME.g!==g)return;const s=g.s,a=b.dataset.a;if(b.tagName==='A')return;
    if(b.dataset.f){every(+b.dataset.f);b.blur();return}if(b.dataset.h)return take(b.dataset.h);if(b.dataset.i)return reply(s,g,+b.dataset.i);if(a==='now'){b.blur();if(s.ph==='fight'&&!s.card&&!s.tr){if(ME.pause)togglePause(false);askQ(s,g)}return}if(a==='train2'){b.blur();if(s.card==='ask'||s.ph==='pick'&&s.card!=='pick')return;s.nk=s.nk||0;if(s.f&&s.ph!=='pick'&&!s.tr&&s.card!=='end')s.nk=s.k;if(ME.pause)togglePause(false);shut(s);match(s,g,0,true);return}if(a)act(s,g,a)};
  sd.onclick=ov.onclick=click;$('fSl').oninput=e=>every(+e.target.value-(Q_STEPS.length-1-Q_STEPS.indexOf(F.every)));$('fSl').onchange=e=>e.target.blur();$('fHs').value=F.hud;$('fHs').onchange=e=>{F.hud=e.target.value;save();e.target.blur();hudSet()};$('fHh').checked=F.help;$('fHh').onchange=e=>{F.help=e.target.checked;save();e.target.blur()};$('fHw').checked=F.swap;$('fHw').onchange=e=>{F.swap=e.target.checked;save();e.target.blur();hudSet()};$('fGq').value=F.gq;$('fGq').onchange=e=>{F.gq=e.target.value;save();e.target.blur();if(F.gq==='2d'){if(L3)L3.off=true}else{if(L3&&!L3.v)L3=null;else if(L3)L3.off=false;load3();setQ();mount();if(L3.v)get3(g.s);else L3.want=g.s}};
  mkHud(g,click)}
function act(s,g,a){if(a==='train'){if(!ready(s))return;shut(s);match(s,g,0,true);return}if(a==='free'){if(s.card)shut(s);s.tr.free=1;s.tr.w=0;return}if(a==='skip')return jump(s,1);if(a==='leave'){s.tr=null;s.ph='pick';return choose(s)}
  if(a==='fight'){if(!ready(s))return;const k=s.nk||0;shut(s);match(s,g,k)}else if(a==='next'||a==='again'){if(!ready(s))return;shut(s);match(s,g,s.nk)}else if(a==='pick')choose(s);else if(a==='stop'){const w=s.nk>s.k||s.nk>0;shut(s);g.finish(w,'Gut gekämpft!')}else if(a==='on'&&ready(s))on(s,g)}
const clean=()=>{for(const e of[sd,ov,hu,tb,document.getElementById('fHint')])e&&e.remove();sd=ov=hu=tb=null};

const RAW={q:'dl',e:'dr',u:'throw',o:'turbo',h:'hud',j:'punch',x:'punch',k:'kick',c:'kick',l:'special',v:'special',i:'super',b:'super','+':'more','*':'more','-':'less'};
game({id:'fighter',clear:true,n:'Tech Term Fighter',cat:'Action',manual:true,free:true,pad:['left'],
 d:'Kämpfe gegen Bug, Spam und Kryptor. Wie oft Fragen kommen, bestimmst du.',h:'Besiege fünf Gegner, zwei gewonnene Runden pro Kampf. Die Knöpfe im Bild steuern deinen Kämpfer. Zwischendurch kommt eine Frage. Wie oft, stellst du jederzeit selbst ein.',
 init(g){g.s={g,n:0,pt:0,fx:[],shots:[],cam:700,mid:700,k:0,acc:0,MV,sum:{hits:0,blocks:0,perfect:0,combo:0},left:F.every,demo:g.demo,f:null,ph:'pick'}},
 begin(g){const s=g.s;if(!g.demo){const b=$('stage').getBoundingClientRect();if(b.width>b.height)g.W=clamp(540*b.width/b.height,640,1240)|0;fit()}if(g.demo){s.k=ri(5);s.f=[mk(HERO[ri(4)],0,1,1),mk(FOE[s.k],0,-1,1)];s.f.forEach(f=>f.lvl=.62);reset(s);s.f[0].x=600;s.f[1].x=800;s.f[0].wins=1;s.ph='fight';return}
  clean();side(g);load3();mount();for(const h of[...HERO,...FOE]){pic(h.id);pic(h.id,'-b')}match(s,g,0);s.ph='pick';choose(s);freq()},
 step(g,dt){const s=g.s;if(!s.f||g.demo)return;g.zoom=0;if(!g.demo){tick();if(s.card)return;dt*=[.86,1,1.12][store.diff]/[.72,1,1.3][store.diff]}g.read=0;
  s.acc+=dt*(s.slow>0?.4:1);let n=0;while(s.acc>1/60-1e-6&&n++<4&&!s.card&&!g.over){s.acc-=1/60;sim(s,g)}if(n>4)s.acc=0;if(s.hudDue&&!g.demo){s.hudDue=0;hud(g)}},
 draw,
 press(g,k){const s=g.s;if(s.card){if(s.card==='pick'&&(k==='left'||k==='right')){const i=HERO.findIndex(h=>h.id===F.who);take(HERO[(i+(k==='left'?3:1))%4].id)}else if(k==='fire'||k==='punch')act(s,g,s.card==='pick'?'fight':s.card==='end'?(s.nk>s.k?'next':'again'):s.ans!==null?'on':'');return}
  if(!s.f||s.ph!=='fight')return;const f=s.f[0];if(ACT.includes(k))f.buf={b:k,t:9};else if(k==='turbo'){if(f.tb)f.tb=0;else if(f.en>=EXC){f.tb=1;beep(520,.08,'square',.03)}else{call(s,f,'Zu wenig Energie');beep(150,.12)}}},
 raw(g,k){const b=RAW[k];if(!b)return false;if(b==='more')every(1);else if(b==='less')every(-1);else if(b==='hud'){F.hud=F.hud==='off'?'m':'off';save();hudSet()}else if(!g.s.card)this.press(g,b);return true},
 num(g,n){reply(g.s,g,n)},
 swap(g){const s=g.s;if(s.card==='ask'&&s.ans===null)build(s,g)},
 end(){clean();if(L3&&L3.v)L3.v.cv.remove()},
 thumb(g,c){const s=g.s={},i=pic(TILE[0]),go=()=>c.drawImage(i,0,0,960,540);if(okPic(i))go();else{box(0,0,960,540,'#0a0614');big('Tech Term Fighter',270,84,'#ffd65c','',960);i.addEventListener('load',go,{once:true})}}});
if(location.protocol==='http:'&&location.hostname==='localhost')window.FT={get L3(){return L3},LES,T,pick,hurtF,lit,MV,begin,set,draw,sim,think,match,askQ,reply,on,every,HERO,FOE,F,PO,rig,mk,reset};
}
