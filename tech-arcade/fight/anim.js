/* Tech Term Fighter: poses and movement of the 3D fighters.
   A pose is a list of numbers (CH). Hands are measured from the base of the neck, feet from the middle of the body on the ground.
   Arms and legs find their own bend (two-bone IK), so new poses only need places for hands and feet.
   The fighter looks along +x; the camera stands at +z and sees chest and right arm. */
(function(){
const CH=['hx','hy','hz','py','pl','pr','cy','cl','cr','ny','np','lx','ly','lz','rx','ry','rz','ax','ay','az','ap','bx','by','bz','bp','rot','op','le','re','aw','bw','spin'],IX=Object.fromEntries(CH.map((k,i)=>[k,i]));
/* hips x,y,z; hips turn, lean, roll; chest turn, lean, roll; head turn, nod; left hand; right hand; left foot + pitch; right foot + pitch; whole body tilt; open hands; elbows out; feet turned */
const BASE={hx:0,hy:.86,hz:0,py:.8,pl:.06,pr:0,cy:.62,cl:.16,cr:0,ny:.34,np:.04,lx:.40,ly:-.05,lz:-.09,rx:.22,ry:-.07,rz:.13,ax:.31,ay:0,az:-.13,ap:0,bx:-.3,by:.02,bz:.15,bp:.12,rot:0,op:0,le:0,re:0,aw:.3,bw:1.05,spin:0};
const P=(o,b=BASE)=>({...b,...o});
const cr=P({hy:.54,hx:-.02,pl:.18,cl:.32,ax:.3,bx:-.28,by:.05,bp:.6,ly:-.03,ry:-.05});
const jp=P({hy:.98,ax:.2,ay:.34,az:-.1,ap:.5,bx:-.16,by:.22,bp:.9,pl:.12,cl:.2,lx:.36,ly:-.1,rx:.12,ry:-.16,rz:.2});
const POSE={idle:BASE,crouch:cr,jump:jp,
 walkA:P({}),dash:P({hy:.76,hx:.12,pl:.36,cl:.42,ax:.5,bx:-.55,by:.16,bp:.9,lx:.34,ly:-.16,rx:.0,ry:-.3,rz:.2}),back:P({hy:.78,hx:-.12,pl:-.12,cl:-.02,ax:.42,ay:.12,bx:-.4,by:.02}),
 jab0:P({cy:.8,lx:.24,ly:-.09,hx:-.03}),jab:P({hx:.13,hy:.82,py:1.05,cy:1.12,cl:.2,lx:.80,ly:.0,lz:.0,rx:.2,ry:-.02,rz:.1,ax:.44,bp:.5}),
 crs0:P({cy:1.0,py:1.0,rx:.05,ry:-.12,rz:.24,hx:-.04}),crs:P({hx:.22,hy:.8,py:-.1,cy:-.62,cl:.24,rx:.86,ry:.01,rz:-.02,lx:.2,ly:-.04,lz:-.18,ax:.42,bp:1.0,bw:.2,bx:-.34,ny:-.1}),
 hok0:P({cy:1.15,py:1.0,hx:-.05,rx:-.04,ry:-.1,rz:.34,re:.6}),
 kick0:P({hx:.04,hy:.9,py:.2,cy:.2,cl:-.02,bx:.3,by:.62,bz:.16,bp:.9,lx:.32,rx:.02,ry:-.2,rz:.3,ax:.06}),
 kick:P({hx:.16,hy:.93,py:-.75,pr:-.1,pl:-.2,cy:-.05,cl:-.3,cr:-.2,ny:.1,bx:1.12,by:1.2,bz:-.02,bp:-.5,ax:.02,ap:.22,aw:1.5,lx:.3,ly:-.12,lz:-.12,rx:-.32,ry:-.34,rz:.34}),
 lp0:P({lx:.24,ly:-.08},cr),lp:P({hx:.1,cy:1.0,cl:.42,lx:.8,ly:-.12,lz:0},cr),
 sw0:P({hy:.5,cy:.9,bx:.05,by:.12,bz:.3},cr),sw:P({hx:-.02,hy:.42,py:-.5,pl:-.12,cy:-.3,cl:-.04,ax:-.02,az:-.06,ap:.9,bx:.98,by:.0,bz:.06,bp:-.35,lx:.26,ly:-.1,rx:-.26,ry:-.42,rz:.26},cr),
 jp0:P({cy:1.1,rx:-.02,ry:.12,rz:.26},jp),jp1:P({cy:-.35,cl:.5,rx:.62,ry:-.42,rz:.02,lx:.06,ly:-.2,ax:.12,ay:.4,bx:-.36,by:.42},jp),
 jk0:P({bx:.1,by:.5,ay:.55},jp),jk:P({hx:.0,hy:1.0,py:-.55,pl:-.2,cy:.1,cl:-.1,bx:.88,by:.34,bz:.0,bp:-.4,ax:.02,ay:.62,az:-.12,ap:.9,lx:.24,ly:-.06,rx:-.3,ry:-.2,rz:.34},jp),
 grab0:P({hx:.06,lx:.4,ly:.02,rx:.36,ry:.02,op:1,cy:.3}),grab:P({hx:.2,hy:.8,cl:.34,cy:.15,py:.3,lx:.68,ly:.0,lz:-.1,rx:.68,ry:-.02,rz:.12,op:1,ax:.44}),toss:P({hx:.0,hy:.78,py:-.4,cy:-1.1,cl:.5,lx:.5,ly:-.4,lz:.1,rx:.45,ry:-.55,rz:.1,op:1,ax:.36,bw:.2}),
 fire0:P({hx:-.1,hy:.76,py:1.15,cy:1.35,cl:.1,lx:-.02,ly:-.42,lz:.34,rx:-.14,ry:-.36,rz:.3,op:1,ax:.36,bx:-.36}),fire:P({hx:.26,hy:.7,py:.3,cy:-.05,cl:.3,lx:.72,ly:-.05,lz:-.05,rx:.72,ry:-.12,rz:.07,op:1,ax:.6,bx:-.46,bp:.8,ny:.12}),
 beam:P({hx:.18,hy:.7,py:.3,cy:-.05,cl:.14,lx:.68,ly:-.05,lz:-.05,rx:.68,ry:-.12,rz:.07,op:1,ax:.55,bx:-.5,bp:.7,ny:.12}),
 rush0:P({hy:.72,hx:-.05,pl:.3,bx:-.1,by:.3,bp:.8}),rush:P({hx:-.06,hy:.98,py:-1.05,pr:-.5,pl:0,cy:-.7,cl:-.1,cr:-.75,ny:-.2,bx:.92,by:1.02,bz:.04,bp:-.65,ax:.2,ay:.74,az:-.16,ap:1.2,lx:.34,ly:.0,lz:-.12,rx:-.46,ry:-.2,rz:.16}),
 rise0:P({hy:.5,cy:1.2,rx:.05,ry:-.5,rz:.24,cl:.4},cr),rise:P({hx:.1,hy:1.0,py:-.2,cy:-.5,cl:-.12,np:-.45,rx:.22,ry:.62,rz:.04,lx:.12,ly:-.34,lz:-.2,ax:.22,ay:.42,ap:.8,bx:-.1,by:.06,bp:1.0}),
 hit:P({hx:-.08,hy:.84,py:1.0,pl:-.18,cy:1.1,cl:-.42,cr:.1,ny:.9,np:-.5,lx:.34,ly:-.3,lz:-.2,rx:.12,ry:-.44,rz:.36,op:1}),hit2:P({hx:-.06,hy:.84,cy:.1,py:.5,cl:-.25,ny:-.55,np:-.1,lx:.26,ly:-.36,lz:-.24,rx:.3,ry:-.34,rz:.3,op:1}),
 hitlow:P({hx:-.16,hy:.78,pl:.35,cl:.75,ny:.3,np:.45,lx:.34,ly:-.42,lz:-.02,rx:.24,ry:-.46,rz:.12,op:1}),
 block:P({hx:-.08,hy:.82,cy:.5,cl:.12,np:.2,lx:.3,ly:.14,lz:-.1,rx:.25,ry:.06,rz:.1,re:-.2}),lblock:P({lx:.32,ly:.1,lz:-.08,rx:.27,ry:.0,rz:.1,np:.2},cr),
 fall:P({hx:0,hy:.62,py:1.1,pl:-.2,cy:1.1,cl:-.35,ny:.6,np:-.4,lx:.3,ly:.3,lz:-.2,rx:.2,ry:.32,rz:.4,ax:.42,ay:.16,ap:-.2,bx:.2,by:-.02,bp:-.2,rot:1.1,op:1}),
 down:P({hx:0,hy:.15,py:1.2,pl:0,cy:1.25,cl:-.05,ny:1.0,np:0,lx:.12,ly:-.2,lz:-.5,rx:.1,ry:-.3,rz:.5,ax:.08,ay:-.62,az:-.16,ap:-.5,bx:.2,by:-.55,bz:.2,bp:-.5,rot:1.52,op:1}),
 up:P({hy:.48,pl:.4,cl:.55,rx:.2,ry:-.62,rz:.2,lx:.34,ly:-.3},cr),
 win:P({hx:0,hy:.92,py:1.15,pl:0,cy:1.2,cl:-.08,ny:1.1,np:-.14,ax:.16,az:-.12,bx:-.16,bz:.16,bp:0,rx:.06,ry:.6,rz:.18,lx:.05,ly:-.42,lz:-.3,aw:.9,bw:1.5}),
 win2:P({hx:0,hy:.92,py:1.2,pl:0,cy:1.25,cl:-.04,ny:1.15,np:-.06,ax:.15,az:-.12,bx:-.15,bz:.16,bp:0,lx:.2,ly:-.24,lz:.14,rx:.22,ry:-.2,rz:-.04,aw:.9,bw:1.5}),
 pose:P({hx:0,hy:.92,py:1.1,pl:0,cy:1.05,cl:0,ny:.8,np:0,ax:.17,az:-.13,bx:-.17,bz:.16,bp:0,lx:.1,ly:-.5,lz:-.24,rx:.04,ry:-.5,rz:.32,aw:.7,bw:1.4}),
 kneel:P({hx:-.02,hy:.44,pl:.3,cl:.6,ny:.4,np:.55,rx:.22,ry:-.5,rz:.1,lx:.26,ly:-.56,lz:-.1,bx:-.34,by:.02,bp:1.2,ax:.26,op:0},cr)};
const V={};for(const k in POSE)V[k]=Float64Array.from(CH.map(c=>POSE[k][c]));
/* attack clips: [frame, pose]; s, a, r = start-up, active, recovery frames of the move */
const CLIP={punch:m=>[[0,'jab0'],[m.s-1,'jab'],[m.s+m.a+1,'jab'],[m.s+m.a+m.r,'idle']],punch2:m=>[[0,'crs0'],[m.s-1,'crs'],[m.s+m.a+2,'crs'],[m.s+m.a+m.r,'idle']],
 kick:m=>[[0,'idle'],[m.s*.55,'kick0'],[m.s,'kick'],[m.s+m.a+2,'kick'],[m.s+m.a+7,'kick0'],[m.s+m.a+m.r,'idle']],lpunch:m=>[[0,'lp0'],[m.s-1,'lp'],[m.s+m.a+1,'lp'],[m.s+m.a+m.r,'crouch']],
 sweep:m=>[[0,'crouch'],[m.s*.6,'sw0'],[m.s,'sw'],[m.s+m.a+5,'sw'],[m.s+m.a+m.r,'crouch']],jpunch:m=>[[0,'jp0'],[m.s,'jp1'],[40,'jp1']],jkick:m=>[[0,'jk0'],[m.s,'jk'],[40,'jk']],
 throw:m=>[[0,'grab0'],[m.s,'grab'],[m.s+4,'grab'],[m.s+9,'toss'],[m.s+15,'toss'],[m.s+m.a+m.r,'idle']],shot:m=>[[0,'idle'],[m.s*.6,'fire0'],[m.s-3,'fire0'],[m.s,'fire'],[m.s+m.a+11,'fire'],[m.s+m.a+m.r,'idle']],
 rush:m=>[[0,'rush0'],[m.s-3,'rush0'],[m.s,'rush'],[m.s+m.a,'rush'],[m.s+m.a+8,'crouch'],[m.s+m.a+m.r,'idle']],rise:m=>[[0,'rise0'],[m.s-1,'rise0'],[m.s+1,'rise'],[m.s+m.a+4,'rise'],[m.s+m.a+m.r,'jump']],
 super:m=>[[0,'idle'],[7,'fire0'],[m.s-4,'fire0'],[m.s,'beam'],[m.s+m.a+4,'beam'],[m.s+m.a+m.r,'idle']]};
const LIMB={punch:'handL',punch2:'handR',kick:'footR',lpunch:'handL',sweep:'footR',jpunch:'handR',jkick:'footR',rush:'footR',rise:'handR'};
for(const k of['shot','rush','rise']){CLIP[k+'X']=CLIP[k];if(LIMB[k])LIMB[k+'X']=LIMB[k]} /* turbo versions look the same */
const tmp=new Float64Array(CH.length);
const mixV=(o,a,b,t)=>{for(let i=0;i<o.length;i++)o[i]=a[i]+(b[i]-a[i])*t;return o};
/* pose that belongs to the present moment of the fight; t = seconds, for breathing */
function target(f,mv,t,who){const o=tmp,st=f.st,n=f.n;
  if(st==='atk'){const m=mv[f.mv],c=(CLIP[f.mv]||CLIP.punch)(m);let i=0;while(i<c.length-2&&n>=c[i+1][0])i++;const[a,p]=c[i],[b,q]=c[i+1],u=Math.max(0,Math.min(1,(n-a)/Math.max(1,b-a)));mixV(o,V[p],V[q],u*u*(3-2*u));if(f.mv==='super'&&n>m.s&&n<m.s+m.a){o[IX.hx]-=.02+Math.sin(n*1.3)*.008;o[IX.ly]+=Math.sin(n*2.1)*.008}if((f.mv==='rise'||f.mv==='riseX')&&n>m.s)o[IX.py]+=Math.min(1,(n-m.s)/10)*.5;return o}
  const pose=st==='crouch'?'crouch':st==='air'?'jump':st==='hit'?(f.lowh?'hitlow':f.alt?'hit2':'hit'):st==='blk'||st==='guard'?(f.low?'lblock':'block'):st==='fall'?'fall':st==='down'?'down':st==='up'?'up':st==='dash'?(f.vx*f.dir>0?'dash':'back'):st==='win'?(who==='nova'||who==='pixel'||who==='krypt'?'win2':'win'):st==='lose'?'kneel':st==='pose'?'pose':'idle';
  o.set(V[pose]);const br=Math.sin(t*2.6);
  if(pose==='idle'||pose==='crouch'){const k=pose==='idle'?1:.5,b2=Math.sin(t*5.2);o[IX.hy]+=(-.012+b2*.012)*k;o[IX.hx]+=Math.sin(t*2.6)*.018*k;o[IX.cl]+=br*.025;o[IX.ly]+=Math.sin(t*5.2-.7)*.016;o[IX.ry]+=Math.sin(t*5.2-1)*.016;o[IX.lx]+=Math.sin(t*2.6+1)*.015}
  if(st==='win'||st==='pose'||st==='lose'){o[IX.cl]+=br*.03;o[IX.ry]+=br*.01;o[IX.ly]+=br*.01}
  if(st==='walk'){const d=f.vx*f.dir>0?1:-1,a=n*.2*d,s=Math.sin(a),c=Math.cos(a);o[IX.ax]=.2+s*.2;o[IX.ay]=Math.max(0,c)*.11;o[IX.ap]=c>0?.25-s*.3:0;o[IX.bx]=-.2-s*.2;o[IX.by]=Math.max(0,-c)*.11+.01;o[IX.bp]=c<0?.35+s*.3:.12;o[IX.hy]+=Math.abs(s)*-.02+.01;o[IX.hx]=.03*d;o[IX.cl]+=.05*d;o[IX.py]-=.1;o[IX.cy]+=s*.06}
  if(st==='air'){const u=Math.max(-1,Math.min(1,f.vy/12));o[IX.ay]+=(u<0?-.2:-.02)*Math.abs(u);o[IX.by]-=.18*Math.abs(u);o[IX.ly]-=u*.1;o[IX.ry]-=u*.16}
  if(st==='dash'&&f.vx*f.dir>0){const s=Math.min(1,n/9);o[IX.ax]=.5-s*.12}
  if(st==='down'){o[IX.cl]+=br*.02}
  return o}
window.FANIM={CH,IX,V,POSE,target,LIMB,mixV};
})();
