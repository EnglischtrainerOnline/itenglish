/* Tech Term Fighter: sculpts the fighters. Runs in a Web Worker (also in Node for tests).
   A fighter is a list of layers (skin, shirt, trousers, hair ...). Each layer is a solid described by simple
   shapes that melt into each other (E ellipsoid, K cone, X box, T ring) and is turned into a smooth mesh.
   Axes: +x forward, +y up, +z the right-hand side of the body. Metres. Arms hang at 45 degrees while sculpting.
   To change a look: edit the fighter in WHO below. Bones move the mesh later in fight/view.js. */
(function(G){
'use strict';
const S2=Math.SQRT1_2,BONES=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const UA=.29,FA=.265;

/* ---------- shapes ---------- */
function rot(ax=0,ay=0,az=0){const[a,b,c]=[ax,ay,az].map(v=>v*Math.PI/180),cx=Math.cos(a),sx=Math.sin(a),cy=Math.cos(b),sy=Math.sin(b),cz=Math.cos(c),sz=Math.sin(c);
  /* columns = images of the axes, order Rz*Ry*Rx */
  return[cz*cy,cz*sy*sx-sz*cx,cz*sy*cx+sz*sx,sz*cy,sz*sy*sx+cz*cx,sz*sy*cx-cz*sx,-sy,cy*sx,cy*cx]}
const E=(x,y,z,a,b,c,r)=>({t:0,p:[x,y,z],m:r?rot(...r):null,a,b,c});
const X=(x,y,z,a,b,c,d,r)=>({t:2,p:[x,y,z],m:r?rot(...r):null,a:a-d,b:b-d,c:c-d,d});
const T=(x,y,z,R,r,q,ro)=>({t:3,p:[x,y,z],m:ro?rot(...ro):null,a:R,b:r,c:q||1});
function K(x,y,z,ra,a,b,c,rb,sx=1,sz=1){const h=Math.hypot(a-x,b-y,c-z),Y=[(a-x)/h,(b-y)/h,(c-z)/h];let U=[1-Y[0]*Y[0],-Y[0]*Y[1],-Y[0]*Y[2]],l=Math.hypot(...U);if(l<.05){U=[-Y[2]*Y[0],-Y[2]*Y[1],1-Y[2]*Y[2]];l=Math.hypot(...U)}U=U.map(v=>v/l);
  const V=[U[1]*Y[2]-U[2]*Y[1],U[2]*Y[0]-U[0]*Y[2],U[0]*Y[1]-U[1]*Y[0]];return{t:1,p:[x,y,z],m:[U[0],Y[0],V[0],U[1],Y[1],V[1],U[2],Y[2],V[2]],a:ra,b:rb,c:h,sx,sz,ms:Math.min(sx,sz)}}
const flip=o=>{const q={...o,p:[o.p[0],o.p[1],-o.p[2]]};if(o.m){const m=o.m;q.m=[m[0],m[1],-m[2],m[3],m[4],-m[5],-m[6],-m[7],m[8]]}return q};
const both=l=>[...l,...l.map(flip)];
const grow=(l,o)=>l.map(q=>{const r={...q};if(q.t===0){r.a+=o;r.b+=o;r.c+=o}else if(q.t===1){r.a+=o/q.ms;r.b+=o/q.ms}else if(q.t===2)r.d+=o;else r.b+=o;return r});
function sd(o,x,y,z){let X=x-o.p[0],Y=y-o.p[1],Z=z-o.p[2];const m=o.m;if(m){const a=m[0]*X+m[3]*Y+m[6]*Z,b=m[1]*X+m[4]*Y+m[7]*Z,c=m[2]*X+m[5]*Y+m[8]*Z;X=a;Y=b;Z=c}
  switch(o.t){
  case 0:{const u=X/o.a,v=Y/o.b,w=Z/o.c,k0=Math.sqrt(u*u+v*v+w*w);if(k0<1e-4)return-Math.min(o.a,o.b,o.c);const s=u/o.a,t=v/o.b,r=w/o.c;return k0*(k0-1)/Math.sqrt(s*s+t*t+r*r)}
  case 1:{X/=o.sx;Z/=o.sz;const b=(o.a-o.b)/o.c,a=Math.sqrt(Math.max(.0001,1-b*b)),q=Math.sqrt(X*X+Z*Z),k=-b*q+a*Y;return(k<0?Math.sqrt(q*q+Y*Y)-o.a:k>a*o.c?Math.sqrt(q*q+(Y-o.c)*(Y-o.c))-o.b:a*q+b*Y-o.a)*o.ms}
  case 2:{const a=Math.abs(X)-o.a,b=Math.abs(Y)-o.b,c=Math.abs(Z)-o.c,i=Math.min(Math.max(a,b,c),0),A=a>0?a:0,B=b>0?b:0,D=c>0?c:0;return Math.sqrt(A*A+B*B+D*D)+i-o.d}
  default:{const q=Math.sqrt(X*X+Z*Z)-o.a;return Math.sqrt(q*q+Y*Y/(o.c*o.c))-o.b}}}
const smin=(a,b,k)=>{const h=k-Math.abs(a-b);return h>0?Math.min(a,b)-h*h/(4*k):Math.min(a,b)},smax=(a,b,k)=>-smin(-a,-b,k);
function dist(L,x,y,z,A){A=A||L.add;let d=9;const k=L.k===undefined?.03:L.k;for(let i=0;i<A.length;i++){const o=A[i],q=sd(o,x,y,z);d=o.k===0?Math.min(d,q):k?smin(d,q,o.k||k):Math.min(d,q)}
  if(L.sub)for(const o of L.sub)d=smax(d,-sd(o,x,y,z),o.k||.012);if(L.fold)d+=L.fold(x,y,z);if(L.cut)d=smax(d,L.cut(x,y,z),L.ck||.006);return d}

/* ---------- mesh from a solid (surface nets with skipping of empty blocks) ---------- */
function mesh(L,all,sk,q){const h=(L.res||.012)*q;let lo=[9,9,9],hi=[-9,-9,-9];for(const o of L.add){const r=o.t===1?0:o.t===3?o.a+o.b:Math.hypot(o.a,o.b,o.c)*(o.t===2?1:0)+(o.t===2?o.d:Math.max(o.a,o.b,o.c));
    const pts=o.t===1?[[...o.p,o.a*Math.max(o.sx,o.sz)],[o.p[0]+o.m[1]*o.c,o.p[1]+o.m[4]*o.c,o.p[2]+o.m[7]*o.c,o.b*Math.max(o.sx,o.sz)]]:[[...o.p,r]];for(const p of pts)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-p[3]);hi[i]=Math.max(hi[i],p[i]+p[3])}}
  if(L.box){lo=lo.map((v,i)=>Math.max(v,L.box[i]));hi=hi.map((v,i)=>Math.min(v,L.box[i+3]))}
  lo=lo.map(v=>v-h*2.5-.01);const n=hi.map((v,i)=>Math.ceil((v+h*2.5+.01-lo[i])/h/8)*8+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz).fill(1),I=(i,j,k)=>i+nx*(j+ny*k),R=h*4*1.74,live=[];
  for(let c=0;c<nz-1;c+=8)for(let b=0;b<ny-1;b+=8)for(let a=0;a<nx-1;a+=8){const x=lo[0]+(a+4)*h,y=lo[1]+(b+4)*h,z=lo[2]+(c+4)*h,ds=L.add.map(o=>sd(o,x,y,z)),m=Math.min(...ds);
    if(m>R*1.5+.03)continue;const A=L.add.filter((o,i)=>ds[i]<m+R*2.4+.05);let mn=9,mx=-9;
    for(let k=c;k<=c+8;k++)for(let j=b;j<=b+8;j++)for(let i=a;i<=a+8;i++){const v=dist(L,lo[0]+i*h,lo[1]+j*h,lo[2]+k*h,A);F[I(i,j,k)]=v;if(v<mn)mn=v;if(v>mx)mx=v}
    if(mn<0&&mx>0)live.push([a,b,c,A])}
  const V=new Int32Array(nx*ny*nz).fill(-1),P=[],Q=[],bl=[],e=[0,1,nx,nx+1,nx*ny,nx*ny+1,nx*ny+nx,nx*ny+nx+1],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(const[a,b,c,A]of live)for(let k=c;k<c+8;k++)for(let j=b;j<b+8;j++)for(let i=a;i<a+8;i++){const o=I(i,j,k);let s=0;for(let t=0;t<8;t++)if(F[o+e[t]]<0)s|=1<<t;if(!s||s===255)continue;let x=0,y=0,z=0,m=0;
    for(const[u,v]of ED)if((s>>u&1)!==(s>>v&1)){const f=F[o+e[u]],g=F[o+e[v]],t=f/(f-g);x+=(u&1)+((v&1)-(u&1))*t;y+=(u>>1&1)+((v>>1&1)-(u>>1&1))*t;z+=(u>>2)+((v>>2)-(u>>2))*t;m++}
    V[o]=P.length/3;P.push(lo[0]+(i+x/m)*h,lo[1]+(j+y/m)*h,lo[2]+(k+z/m)*h);bl.push(A)}
  for(const[a,b,c]of live)for(let k=c;k<c+8;k++)for(let j=b;j<b+8;j++)for(let i=a;i<a+8;i++){const o=I(i,j,k),f=F[o]<0;
    for(const[d,u,v]of[[1,nx,nx*ny],[nx,nx*ny,1],[nx*ny,1,nx]]){if((F[o+d]<0)===f)continue;const A=V[o],B=V[o-u],D=V[o-u-v],H=V[o-v];if(A<0||B===undefined||B<0||D<0||H<0)continue;f?Q.push(A,B,D,A,D,H):Q.push(A,D,B,A,H,D)}}
  const N=P.length/3,no=new Int8Array(N*4),ao=new Uint8Array(N),si=new Uint8Array(N*4),sw=new Uint8Array(N*4),pos=new Float32Array(P),w=new Float64Array(17),g=.0025;
  for(let i=0;i<N;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];const A=bl[i],f=(a,b,c)=>dist(L,a,b,c,A);let a,b,c,l;for(let r=0;r<2;r++){a=f(x+g,y,z)-f(x-g,y,z);b=f(x,y+g,z)-f(x,y-g,z);c=f(x,y,z+g)-f(x,y,z-g);l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;if(!r){const d=Math.max(-h*.6,Math.min(h*.6,f(x,y,z)/Math.max(.5,l/(2*g))));x-=a*d;y-=b*d;z-=c*d}}
    pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;no[i*4]=a*127;no[i*4+1]=b*127;no[i*4+2]=c*127;
    /* soft shadow in creases, measured on the finished fighter */
    let oc=0;for(const[t,k]of[[.012,1.3],[.035,.9],[.08,.6]]){let m=9;const X=x+a*t,Y=y+b*t,Z=z+c*t;for(const M of all){if(M.noao)continue;const bb=M.bb;if(X<bb[0]-t||Y<bb[1]-t||Z<bb[2]-t||X>bb[3]+t||Y>bb[4]+t||Z>bb[5]+t)continue;const d=M===L?dist(M,X,Y,Z,A):dist(M,X,Y,Z);if(d<m)m=d}oc+=Math.max(0,t-m)/t*k}ao[i]=255*Math.max(.12,Math.min(1,1-oc*.42));
    if(L.bone){si[i*4]=BONES.indexOf(L.bone);sw[i*4]=255}else{let mn=9;for(let j=0;j<17;j++){const v=sd(sk[j],x,y,z);w[j]=v;if(v<mn)mn=v}const o=[...w.keys()].sort((p,q)=>w[p]-w[q]).slice(0,4),e=o.map(j=>Math.exp(-(w[j]-mn)/(L.soft||.02))),s=e.reduce((p,q)=>p+q);let left=255;for(let t=3;t>=0;t--){const v=t?Math.round(e[t]/s*255):left;left-=v;si[i*4+t]=o[t];sw[i*4+t]=v}}}
  return{n:L.n,mat:L.mat,tag:L.tag,pos,no,ao,si,sw,ix:N>65535?new Uint32Array(Q):new Uint16Array(Q)}}
function bounds(L){const b=[9,9,9,-9,-9,-9];for(const o of L.add){const r=o.t===1?Math.max(o.a,o.b)*Math.max(o.sx,o.sz):o.t===3?o.a+o.b:o.t===2?Math.hypot(o.a,o.b,o.c)+o.d:Math.max(o.a,o.b,o.c),P=[o.p];if(o.t===1)P.push([o.p[0]+o.m[1]*o.c,o.p[1]+o.m[4]*o.c,o.p[2]+o.m[7]*o.c]);for(const p of P)for(let i=0;i<3;i++){b[i]=Math.min(b[i],p[i]-r);b[i+3]=Math.max(b[i+3],p[i]+r)}}L.bb=b}

/* ---------- anatomy ---------- */
function anatomy(o){const W=o.sh||1,M=o.mus||1,w=o.waist||1,H=o.hip||1,A=o.arm||1,Lg=o.leg||1,f=o.fem,SH=[-.012,1.445,.185*W],HP=[0,.93,.098*H],KN=[.012,.5,.122*H],AN=[-.012,.085,.132*H];
  const arm=(x,y,z)=>[SH[0]+x,SH[1]-y*S2+z*S2,SH[2]+y*S2+z*S2],ae=(x,y,z,a,b,c)=>E(...arm(x,y,z),a,b,c,[135,0,0]),ak=(x,y,z,r,a,b,c,s,p,q)=>K(...arm(x,y,z),r,...arm(a,b,c),s,p,q);
  const g={};
  g.torso=[E(0,.975,0,.108,.115,.15*H),E(.004,1.1,0,.094*w,.16,.124*w),E(-.006,1.31,0,.122,.185,.158*W),K(-.03,1.33,-.09*W,.085,-.03,1.33,.09*W,.085),...both([K(-.028,1.5,.02,.058,-.022,1.45,.15*W,.055*A),E(-.045,1.27,.115*W,.06*M,.14,.052*M),E(-.062,.945,.078*H,.088,.095,.082*H)])];
  if(f)g.torso.push(...both([E(.066,1.335,.062,.05,.058,.062)]));else g.torso.push(...both([E(.078,1.365,.074*W,.05*M,.062*M,.088*W),...[0,1,2].map(i=>E(.082*w+.008-i*.002,1.215-i*.066,.036,.026*M,.034,.035))]));
  g.neck=[K(-.024,1.46,0,.056*Math.pow(A,.7),.0,1.63,0,.049*Math.pow(A,.7)),...both([K(-.036,1.475,.085,.03*A,-.026,1.555,.028,.028)])];
  g.upper=both([ak(0,0,0,.052*A,0,UA,0,.038*A),ae(0,.025,.012,.064*A,.09,.064*A),ae(.022,.155,0,.041*A*M,.088,.04*A*M),ae(-.024,.14,0,.042*A*M,.1,.041*A*M)]);
  g.fore=both([ak(0,UA,0,.039*A,0,UA+FA,0,.028*A),ae(.004,UA+.075,.004,.046*A,.09,.044*A)]);
  g.thigh=both([K(...HP,.098*Lg,...KN,.058*Lg),E(.032,.75,.112*H,.066*Lg,.17,.07*Lg),E(-.035,.73,.108*H,.058*Lg,.17,.062*Lg)]);
  g.shin=both([K(...KN,.056*Lg,...AN,.037*Lg),E(.028,.505,.122*H,.042*Lg,.052,.046*Lg),E(-.036,.375,.127*H,.05*Lg,.115,.052*Lg)]);
  g.foot=both([K(-.045,.055,AN[2],.047,.07,.045,AN[2]+.006,.044,1,1),E(.125,.036,AN[2]+.008,.075,.036,.05),K(...AN,.044,-.02,.05,AN[2],.05)]);
  const hz=y=>arm(0,y,0),HN=UA+FA;g.HN=HN;
  /* closed fist and open hand, right side; mirrored for the left */
  const fist=[],open=[],hx=(x,y,z)=>arm(x,HN+y,z);const ph=(a,b,c,...r)=>X(...hx(a,b,c),...r);
  fist.push(ph(0,.052,0,.042,.045,.026,.02,[135,0,0]));for(let i=0;i<4;i++){const x=.034-i*.0225;fist.push(K(...hx(x,.09,.012),.0145,...hx(x,.098,-.022),.0145),K(...hx(x,.098,-.022),.0138,...hx(x,.062,-.04),.0135))}fist.push(K(...hx(.05,.03,-.012),.0165,...hx(.044,.075,-.045),.0145),K(...hx(.044,.075,-.045),.0145,...hx(.006,.083,-.05),.0135),K(...hx(0,-.02,0),.03,...hx(0,.03,0),.033,1.1,.85));
  open.push(ph(0,.052,0,.042,.045,.02,.018,[135,0,0]));for(let i=0;i<4;i++){const x=.036-i*.024;open.push(K(...hx(x,.09,0),.0135,...hx(x*1.25,.13+(i===1||i===2?.008:0),-.004),.0125),K(...hx(x*1.25,.13,-.004),.0125,...hx(x*1.35,.165+(i===1||i===2?.012:0),-.018),.0105))}open.push(K(...hx(.04,.03,-.008),.018,...hx(.075,.075,-.02),.0145),K(...hx(.075,.075,-.02),.0145,...hx(.088,.108,-.026),.012),K(...hx(0,-.02,0),.03,...hx(0,.03,0),.033,1.1,.85));
  g.fist=fist;g.open=open;g.arm=arm;g.ae=ae;g.ak=ak;Object.assign(g,{SH,HP,KN,AN,W,H,A,M,Lg,w});
  g.J={hips:[0,.95,0],spine:[0,1.08,0],chest:[0,1.24,0],neck:[-.015,1.5,0],head:[.004,1.6,0],arm:SH,fore:arm(0,UA,0),hand:arm(0,HN,0),thigh:HP,shin:KN,foot:AN};
  /* simple bones for the skin weights */
  const J=g.J,s=[K(0,.9,-.04,.12,0,1,.04,.12),K(0,1.07,-.03,.115,0,1.13,.03,.115),K(-.01,1.27,-.08,.12,-.01,1.42,.08,.1),K(-.015,1.5,0,.055,0,1.56,0,.055),K(0,1.64,0,.09,0,1.76,0,.1)],ar=[K(...J.arm,.055*A,...J.fore,.045*A),K(...J.fore,.045*A,...J.hand,.035*A),K(...J.hand,.034*A,...arm(0,HN+.1,0),.05)],le=[K(HP[0],HP[1]-.03,HP[2],.085,...KN,.06),K(...KN,.06,...AN,.045),K(...AN,.045,.12,.035,AN[2],.045)];g.sk=[...s,...ar.map(flip),...ar,...le.map(flip),...le];return g}

/* a human head: skull, jaw, nose, lips, ears; eyes and brows are layers of their own */
function head(o={}){const j=o.jaw||1,f=o.fem,q=.965,skin=[E(-.018,1.752,0,.098,.1,.078),E(.02,1.69,0,.076,.084,.062*(.92+.08*j)),K(.03,1.628,-.022*j,.03*j,.03,1.628,.022*j,.03*j),K(.058,1.622,-.008,.021,.058,1.622,.008,.021),
    E(.066,1.757,0,.026,.017,.054),...both([E(.05,1.697,.036,.03,.022,.024),E(.066,1.752,.03,.02,.0105,.022)]),K(.082,1.742,0,.0085,.105,1.697,0,.0125),...both([E(.092,1.692,.0115,.011,.0085,.0085)]),
    E(.082,1.66,0,.0155,.007,.022),E(.08,1.649,0,.0155,.0075,.019),...both([E(-.022,1.713,.079,.019,.031,.009,[0,-18,8])])];
  for(const s of skin)if(s.t===0&&s.a<.021)s.k=.009;
  const L=[{n:'face',tag:'face',bone:'head',res:.0062,k:.024,add:skin,sub:both([Object.assign(E(.087,1.727,.031,.02,.0145,.019),{k:.012}),Object.assign(E(-.016,1.713,.089,.009,.017,.006),{k:.006}),Object.assign(E(.099,1.6545,0,.012,.0024,.022),{k:.004})]),mat:o.skin}];
  L.push({n:'eye',bone:'head',res:.0036,k:0,add:both([E(.0675,1.727,.031,.0158,.0158,.0165)]),mat:{c:'#f4f1ea',r:.25,eye:o.eye||'#3a2414'}});
  L.push({n:'lid',bone:'head',res:.0036,k:.004,add:both([E(.0675,1.7275,.031,.0178,.0176,.0185)]),cut:(x,y,z)=>-(y-1.7315-(f?.0:-.0)+Math.abs(Math.abs(z)-.031)*.18+(Math.abs(z)<.03?(.03-Math.abs(z))*.45:0)),mat:f?{c:'#2a1716',r:.6}:o.skin});
  if(!o.nobrow)L.push({n:'brow',bone:'head',res:.0036,k:.006,add:both([K(.0905,1.748,.014,.0055*(f?.75:1),.086,1.757,.036,.0062*(f?.7:1)),K(.086,1.757,.036,.006*(f?.7:1),.068,1.752,.055,.0032)]),mat:{c:o.brow||'#1b1210',r:.9}});
  if(o.lips)L.push({n:'lips',bone:'head',res:.0034,k:.004,add:[E(.0835,1.66,0,.0155,.0062,.0205),E(.0815,1.6488,0,.0155,.007,.0175)],cut:(x,y,z)=>Math.abs(y-1.6545)<.0011?.002:-.01,ck:.001,mat:{c:o.lips,r:.4}});
  return L}
const noise=(x,y,z)=>Math.sin(x*1.7+Math.sin(y*1.3+z)*1.4)*Math.sin(y*1.1+Math.sin(z*1.9+x)*1.3)*Math.sin(z*1.5+Math.sin(x*1.2-y)*1.2);
/* creases: soft waves with sharp valleys, strongest around the given heights */
const folds=(amp,zones)=>(x,y,z)=>{let k=.12;for(const[a,b]of zones)k+=Math.exp(-(((y-a)/b)**2));const a=Math.atan2(z-Math.sign(z)*(y<.9?.115:0),x),w=1-Math.abs(Math.sin(y*34+Math.sin(a*1.5+y*9)*1.5+Math.sin(z*17+1)*.8)),v=1-Math.abs(Math.sin(y*21-a*1.3+Math.sin(y*13)*1.1));return amp*Math.min(1.15,k)*(w*w*.8+v*v*.5-.4)};
const hands=(g,mat,o=.003,tag)=>[['handR',g.fist,'fist'],['handR',g.open,'open'],['handL',g.fist.map(flip),'fist'],['handL',g.open.map(flip),'open']].map(([b,l,t])=>({n:'hand',tag:t,bone:b,res:.0068,k:.008,add:grow(l,o),mat}));
const boots=(g,o)=>['footR','footL'].flatMap((b,i)=>{const s=i?-1:1,z=g.AN[2]*s,q=o.w||0;const L=[{n:'boot',bone:b,res:.009,k:.022,add:[K(-.05,.066,z,.053+q,.07,.056,z+.004*s,.05+q),E(.122,.05,z+.006*s,.08,.045+q*.6,.056+q),K(-.012,.12+(o.h||0)*.5,z,.054+q,-.018,.07,z,.056+q)],cut:(x,y)=>Math.max(y-(o.top||.165),.016-y),mat:o.mat},{n:'sole',bone:b,res:.008,k:.02,add:[X(.02,.014,z+.003*s,.108+q,.014+(o.sole||0),.043+q,.012),E(.12,.014,z+.006*s,.082,.018,.052+q),E(-.06,.014,z,.05,.018,.047+q)],cut:(x,y)=>Math.max(-y,y-.032-(o.sole||0)),mat:o.smat||{c:'#e9eef0',r:.7}}];return L});
const cloth=(g,groups,o,L)=>({k:.028,add:grow(groups.flatMap(n=>g[n]),o),...L});
/* distance along the arm (0 shoulder, .29 elbow, .555 wrist) for cutting sleeves and gloves */
const along=(g,y,z)=>{const a=(Math.abs(z)-g.SH[2]),p=((y-g.SH[1])+a)*S2+.085*Math.max(1,g.A);return((g.SH[1]-y)+a)*S2-Math.max(0,-p)*9};
const sk=(c,r=.52)=>({c,r,skin:1});

/* ---------- the fighters ---------- */
const WHO={
 ping(){const g=anatomy({mus:1,sh:1.0,w:.95}),skin=sk('#8f5836'),cy='#14b4d4';
  const hair=[E(-.03,1.785,0,.1,.088,.084)];for(const[x,y,z,a,b,c,r]of[[.03,1.84,0,.1,1.915,.012,.032],[.03,1.835,.035,.095,1.895,.06,.028],[.03,1.835,-.035,.1,1.9,-.045,.028],[-.02,1.85,.02,.02,1.945,.03,.034],[-.02,1.85,-.03,.015,1.94,-.05,.034],[-.07,1.84,.03,-.07,1.93,.05,.034],[-.07,1.84,-.03,-.075,1.93,-.045,.034],[-.1,1.8,.02,-.165,1.87,.03,.034],[-.1,1.8,-.03,-.16,1.865,-.05,.034],[-.1,1.75,.03,-.165,1.775,.045,.03],[-.1,1.75,-.03,-.165,1.775,-.045,.03],[.05,1.82,.05,.085,1.845,.085,.022],[.05,1.82,-.05,.09,1.85,-.08,.022]])hair.push(K(x,y,z,r,a,b,c,.006));
  return{g,l:[cloth(g,['neck','upper','fore'],0,{n:'skin',mat:skin}),...head({skin,brow:'#120d0c',eye:'#2a160c'}),
   {n:'hair',bone:'head',res:.0068,k:.012,add:hair,cut:(x,y,z)=>Math.max((x>.035&&y<1.79)?.02:-.05,1.7-y+Math.max(0,x)*1.2,x*.9+1.735-y),mat:{c:'#14151c',r:.42,hair:1}},
   cloth(g,['torso','upper'],.013,{n:'top',res:.0115,cut:(x,y,z)=>Math.max(1.0-y,along(g,y,z)-.055,y>1.5?(Math.hypot(x+.01,z)-.088)*-1:-.1),fold:folds(.0035,[[1.05,.06],[1.2,.05]]),mat:{c:'#0f8fb0',r:.62,fab:1,pat:'ping'}}),
   {n:'collar',res:.009,k:.01,add:[T(-.012,1.508,0,.083,.019,1.5,[0,0,-14])],bone:'chest',mat:{c:'#0b3344',r:.6,fab:1}},
   cloth(g,['torso','thigh','shin'],.017,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.035,.135-y),fold:folds(.007,[[.5,.09],[.18,.07],[.88,.06]]),mat:{c:'#1c2a3d',r:.78,fab:2,pat:'side',c2:cy}}),
   {n:'belt',res:.009,k:.01,bone:'hips',add:[T(0,1.012,0,.128,.014,2.1)],fold:(x,y,z)=>(Math.hypot(x/.118,z/.152)-1)*.0,mat:{c:'#0a1018',r:.45}},
   {n:'pads',res:.009,k:.008,add:both([K(.05,.555,g.KN[2],.032,.052,.47,g.KN[2],.028,.55,1.5)]),mat:{c:'#d9eef3',r:.35,m:.1,edge:cy}},
   {n:'sleeve',res:.0095,k:.02,add:grow(g.fore,.007),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.375-a,a-.565)},mat:{c:'#0c2230',r:.5,fab:1,pat:'ring',c2:cy}},
   ...hands(g,{c:'#e8f1f4',r:.55},.004),...boots(g,{top:.17,mat:{c:'#e8f0f3',r:.42,pat:'shoe',c2:cy},smat:{c:'#12b7d8',r:.5,glow:.25}}),
   {n:'phones',bone:'head',res:.0068,k:.006,add:[...both([K(-.012,1.725,.082,.034,-.012,1.725,.098,.03)]),Object.assign(T(-.012,1.735,0,.1,.0095,1.4,[90,0,0]),{k:.004})],cut:(x,y,z)=>1.69-y,mat:{c:'#0d1a22',r:.3,m:.4}},
   {n:'phonel',bone:'head',res:.005,k:0,noao:1,add:both([T(-.012,1.725,.104,.021,.0042,1,[90,0,0])]),mat:{c:'#5ff0ff',glow:2.6}},
   {n:'mic',bone:'head',res:.0042,k:.004,add:[K(.0,1.71,.1,.0045,.075,1.655,.07,.004),E(.086,1.65,.06,.011,.008,.011)],mat:{c:'#0d1a22',r:.4,m:.4}}]}},

 root(){const g=anatomy({mus:1.22,sh:1.17,waist:1.2,arm:1.28,leg:1.14,hip:1.08}),skin=sk('#d39a75');const be=[E(.05,1.628,0,.05,.05,.062),E(.066,1.592,0,.036,.052,.044),K(.062,1.585,0,.036,.075,1.515,0,.01),...both([K(.0,1.7,.066,.016,.03,1.64,.056,.026),K(.075,1.672,.004,.0115,.066,1.655,.042,.007),K(.05,1.585,.03,.024,.066,1.53,.028,.006)])];
  return{g,l:[cloth(g,['neck','upper','fore'],0,{n:'skin',mat:skin}),...head({skin,jaw:1.25,brow:'#7a3317',eye:'#2d4a2a'}),
   {n:'beard',bone:'head',res:.0066,k:.016,add:be,sub:[E(.092,1.655,0,.016,.006,.022)],fold:(x,y,z)=>.0022*Math.sin(z*330+Math.sin(y*60)*2)*Math.min(1,(1.7-y)*14),mat:{c:'#a3431c',r:.6,hair:1}},
   {n:'hairb',bone:'head',res:.0068,k:.014,add:[E(-.045,1.74,0,.085,.085,.083),...both([E(-.012,1.7,.074,.02,.035,.012)])],cut:(x,y,z)=>Math.max(1.665-y,x-.012),mat:{c:'#8f3b19',r:.6,hair:1}},
   {n:'bandana',bone:'head',res:.0062,k:.014,add:[E(-.018,1.768,0,.107,.1,.087)],cut:(x,y,z)=>1.772+x*.12-y,fold:(x,y,z)=>.0016*Math.sin(y*150+x*40),mat:{c:'#2f8a3e',r:.75,fab:1,pat:'band',c2:'#c9f59b'}},
   {n:'knot',bone:'head',res:.006,k:.01,add:[E(-.125,1.752,0,.02,.02,.022)],mat:{c:'#2f8a3e',r:.75}},
   cloth(g,['torso','upper'],.012,{n:'top',res:.012,cut:(x,y,z)=>Math.max(1.0-y,along(g,y,z)-.02,y>1.4?(Math.hypot(x-.03,z)-.112+Math.max(0,1.5-y)*.55)*-1:-.1),fold:folds(.004,[[1.05,.08],[1.18,.06]]),mat:{c:'#2c7038',r:.8,fab:1,pat:'root',c2:'#d2ffb0'}}),
   cloth(g,['torso','thigh','shin'],.024,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.04,.16-y),fold:folds(.0085,[[.5,.1],[.22,.08],[.86,.07]]),mat:{c:'#5a4632',r:.88,fab:2}}),
   {n:'pocket',res:.009,k:.008,add:both([X(.01,.68,g.HP[2]+.106,.062,.07,.018,.012,[6,0,0]),X(.01,.742,g.HP[2]+.107,.066,.02,.021,.008,[6,0,0])]),mat:{c:'#4c3a29',r:.88,fab:2}},
   {n:'belt',res:.009,k:.01,bone:'hips',add:[Object.assign(E(0,1.02,0,.142,.09,.175),{})],cut:(x,y)=>Math.abs(y-1.02)-.024,mat:{c:'#22170e',r:.5}},{n:'buckle',bone:'hips',res:.007,k:.004,add:[X(.142,1.02,0,.01,.03,.042,.006)],mat:{c:'#d8c26a',r:.28,m:1}},
   {n:'sleeve',res:.0098,k:.02,add:grow(g.fore,.009),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.36-a,a-.565)},fold:(x,y,z)=>.0014*Math.sin(along(g,y,z)*190),mat:{c:'#6b4322',r:.55,fab:3}},
   {n:'stud',res:.007,k:.004,add:both([0,1,2].map(i=>E(...g.arm(.005,.41+i*.05,.056),.011,.011,.011))),mat:{c:'#d8c26a',r:.25,m:1}},
   ...hands(g,{c:'#6b4322',r:.55,fab:3},.0095),...boots(g,{top:.25,h:.12,w:.008,sole:.006,mat:{c:'#2c2018',r:.5,fab:3},smat:{c:'#15100c',r:.8}})]}},

 nova(){const g=anatomy({fem:1,mus:.86,sh:.88,waist:.84,arm:.8,leg:.94,hip:.98}),skin=sk('#e0ae88'),or='#ff6a1c';const hr=[E(-.028,1.77,0,.103,.098,.088),...both([K(.03,1.845,.012,.024,.078,1.79,.05,.013),K(.078,1.79,.05,.013,.052,1.71,.077,.005),K(.03,1.845,.02,.02,.09,1.8,.026,.008)]),K(-.09,1.83,0,.035,-.14,1.85,0,.032)];
  return{g,l:[cloth(g,['neck','upper','fore','shin','foot'],0,{n:'skin',mat:skin}),...head({skin,fem:1,jaw:.72,brow:'#1c0f0b',eye:'#5a2f12',lips:'#b4564a'}),
   {n:'hair',bone:'head',res:.0064,k:.012,add:hr,cut:(x,y,z)=>Math.max(x>.05&&y<1.77&&Math.abs(z)<.042?.02:-.05,Math.min(1.7-y,.02)+(x>.03?-.02:0),(x*.85+1.71-y)*(Math.abs(z)>.05&&x>.02?0:1)-(Math.abs(z)>.05&&x>.02?.02:0)),fold:(x,y,z)=>.0012*Math.sin(z*260+x*80),mat:{c:'#1d1210',r:.38,hair:1}},
   {n:'hband',bone:'head',res:.006,k:.01,add:[E(-.02,1.79,0,.112,.05,.0945)],cut:(x,y,z)=>Math.abs(y-1.79+x*-.1)-.0145,mat:{c:or,r:.6,fab:1}},{n:'knot',bone:'head',res:.006,k:.008,add:[E(-.132,1.782,0,.016,.018,.02)],mat:{c:or,r:.6}},
   {n:'tie',bone:'head',res:.006,k:.006,add:[T(-.142,1.85,0,.026,.011,1,[0,0,70])],mat:{c:or,r:.5}},
   cloth(g,['torso','upper'],.02,{n:'gi',res:.0115,cut:(x,y,z)=>{const v=Math.max(0,y-1.3)*.42;return Math.max(.845-y,along(g,y,z)-.2,x>0&&y>1.27?-(Math.abs(z)-v):-.1,y>1.49?(Math.hypot(x+.02,z)-.075)*-1:-.1)},fold:folds(.005,[[1.08,.06],[.92,.06],[1.3,.05]]),mat:{c:'#f3eee2',r:.82,fab:2}}),
   cloth(g,['torso','upper'],.029,{n:'lapel',res:.009,cut:(x,y,z)=>{const v=y>1.29?Math.max(0,y-1.3)*.42+.012:0,q=y>1.29?Math.abs(Math.abs(z)-v):Math.abs(z+(1.29-y)*.16);return Math.max(q-.021,x>0?-.1:y>1.44&&Math.abs(z)<.1?-.1:.02,y-1.525,1.0-y,along(g,y,z)-.02,y>1.49?(Math.hypot(x+.02,z)-.07)*-1:-.1)},mat:{c:or,r:.75,fab:2}}),
   cloth(g,['torso'],.008,{n:'under',res:.0115,cut:(x,y,z)=>Math.max(1.27-y,y-1.475+Math.max(0,x)*.25,Math.abs(z)-.1,.02-x),mat:{c:'#2a1d22',r:.7,fab:1}}),
   cloth(g,['torso','thigh','shin'],.028,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.0,.235-y),fold:folds(.0085,[[.5,.1],[.3,.08],[.86,.07]]),mat:{c:'#f3eee2',r:.82,fab:2}}),
   {n:'belt',res:.0088,k:.01,bone:'hips',add:[E(0,1.055,0,.126,.1,.15)],cut:(x,y)=>Math.abs(y-1.055)-.024,mat:{c:or,r:.65,fab:2}},{n:'bknot',bone:'hips',res:.008,k:.01,add:[E(.128,1.052,0,.022,.026,.03),K(.13,1.045,.012,.014,.16,.86,.05,.015,.5,1.6),K(.13,1.045,-.012,.014,.155,.88,-.045,.015,.5,1.6)],mat:{c:or,r:.65,fab:2}},
   {n:'wrap',res:.0095,k:.02,add:grow([...g.shin,...g.foot],.006),cut:(x,y,z)=>Math.max(y-.27,x-.075),fold:(x,y,z)=>.0016*Math.sin(y*210+x*70),mat:{c:'#ff7a2e',r:.8,fab:1}},
   {n:'sleeve',res:.0092,k:.02,add:grow(g.fore,.006),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.42-a,a-.57)},fold:(x,y,z)=>.0014*Math.sin(along(g,y,z)*230),mat:{c:'#fff4e6',r:.85,fab:1}},...hands(g,{c:or,r:.5},.007)]}},

 pixel(){const g=anatomy({fem:1,mus:.84,sh:.88,waist:.82,arm:.78,leg:.95,hip:.98}),skin=sk('#b97f58'),pk='#ff4f9e';
  const hr=[E(-.022,1.775,0,.112,.098,.098),E(-.045,1.72,0,.092,.1,.1),...both([K(-.02,1.76,.082,.032,.012,1.64,.09,.022),K(-.06,1.74,.075,.036,-.045,1.625,.085,.026),K(-.09,1.73,.035,.04,-.09,1.635,.045,.028),K(.03,1.85,.02,.026,.09,1.79,.05,.013),K(.09,1.79,.05,.013,.05,1.68,.085,.014)]),K(.03,1.85,-.03,.026,.098,1.785,.02,.013),K(-.02,1.86,.02,.03,.05,1.9,.03,.004)];
  return{g,l:[...head({skin,fem:1,jaw:.74,brow:'#8c2a5a',eye:'#3b1d52',lips:'#c2497a'}),cloth(g,['neck','upper'],0,{n:'skin',mat:skin}),
   {n:'hair',bone:'head',res:.0064,k:.012,add:hr,cut:(x,y,z)=>x>.03&&y<1.775&&Math.abs(z)<.058?.02:-.05,ck:.012,fold:(x,y,z)=>.0014*Math.sin(Math.atan2(z,x+.02)*34),mat:{c:'#ff4a97',r:.36,hair:1,pat:'hair',c2:'#ffb0d6'}},
   {n:'goggle',bone:'head',res:.0052,k:.008,add:[E(.05,1.727,0,.062,.024,.076)],cut:(x,y,z)=>.03-x,mat:{c:'#ffc531',r:.08,m:.35,glow:.35}},{n:'gframe',bone:'head',res:.0052,k:.004,add:[E(.047,1.727,0,.0635,.031,.079)],sub:[X(.11,1.727,0,.06,.0185,.063,.012)],cut:(x,y,z)=>.0-x,mat:{c:'#1c1030',r:.3,m:.3}},{n:'strap',bone:'head',res:.0065,k:.01,add:[E(-.032,1.73,0,.148,.06,.131)],cut:(x,y)=>Math.max(Math.abs(y-1.73)-.012,x-.02),mat:{c:'#1c1030',r:.6}},
   cloth(g,['torso','upper'],.009,{n:'suit',res:.011,cut:(x,y,z)=>Math.max(.95-y,along(g,y,z)-.12,y-1.545),fold:folds(.0018,[[1.1,.06]]),mat:{c:'#5a2fb4',r:.45,fab:1,pat:'pixel',c2:pk}}),
   cloth(g,['torso','thigh','shin'],.0095,{n:'legs',res:.0118,cut:(x,y,z)=>Math.max(y-1.02,.3-y),fold:folds(.0022,[[.5,.07],[.9,.05]]),mat:{c:'#2a1954',r:.48,fab:1,pat:'side',c2:pk}}),
   {n:'jacket',res:.0105,k:.02,add:grow([...g.torso.slice(2),...g.upper],.024),cut:(x,y,z)=>Math.max(1.235-y+Math.abs(z)*.1,along(g,y,z)-.13,x>.02?.05+Math.max(0,1.36-y)*.45-Math.abs(z):-.1,y>1.47?(Math.hypot(x+.015,z)-.082)*-1:-.1),fold:folds(.003,[[1.27,.05]]),mat:{c:'#ffc928',r:.55,fab:1,pat:'jacket',c2:'#2a1954'}},
   {n:'belt',res:.0088,k:.01,bone:'hips',add:[E(.002,1.0,.0,.122,.1,.158)],cut:(x,y,z)=>Math.abs(y-1.0+z*.12)-.019,mat:{c:pk,r:.4}},{n:'buckle',bone:'hips',res:.007,k:.003,add:[X(.12,1.0,.0,.012,.026,.034,.003)],mat:{c:'#ffe27a',r:.2,m:.9}},
   {n:'sleeve',res:.0092,k:.02,add:grow(g.fore,.008),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.34-a,a-.57)},mat:{c:'#2a1954',r:.36,fab:1,pat:'ring',c2:'#ffd23f'}},...hands(g,{c:'#ffd23f',r:.42},.006),
   {n:'hiboot',res:.0098,k:.02,add:grow(g.shin,.016),cut:(x,y,z)=>Math.max(y-.44+x*-.35,.09-y),fold:folds(.0018,[[.2,.05]]),mat:{c:pk,r:.28,pat:'boot',c2:'#ffe27a'}},...boots(g,{top:.17,mat:{c:pk,r:.28},smat:{c:'#fff3f8',r:.5}})]}},

 bug(){const g=anatomy({mus:1.1,sh:1.02,waist:.78,arm:.95,leg:.95}),sh={c:'#3f8a24',r:.24,m:.15,irid:1},sk2={c:'#7bb93a',r:.45,fab:3};const plate=(l,L)=>({k:.008,res:.0095,add:l,mat:sh,...L});
  const hd=[E(-.02,1.755,0,.105,.09,.098),E(.045,1.69,0,.07,.062,.066)];
  return{g,l:[cloth(g,['neck','torso','upper','fore','thigh','shin'],0,{n:'skin',mat:sk2,fold:(x,y,z)=>.0022*Math.sin(y*150)}),
   {n:'face',bone:'head',res:.0066,k:.03,add:hd,fold:(x,y,z)=>.0012*noise(x*70,y*70,z*70),mat:{c:'#6aa832',r:.35,irid:.5}},
   {n:'cap',bone:'head',res:.0066,k:.01,add:[E(-.04,1.785,0,.112,.085,.106),K(-.1,1.8,0,.05,-.2,1.77,0,.012),...both([K(.02,1.84,.045,.028,-.09,1.9,.075,.006)])],cut:(x,y,z)=>x*.75+1.755-y,mat:sh},
   {n:'beye',bone:'head',res:.0056,k:0,add:both([E(.052,1.742,.056,.04,.045,.034,[0,-25,-20])]),mat:{c:'#ffb400',r:.12,glow:.9,pat:'hex'}},
   {n:'mand',bone:'head',res:.0052,k:.006,add:both([K(.075,1.665,.04,.019,.145,1.645,.052,.013),K(.145,1.645,.052,.013,.178,1.622,.016,.003),K(.075,1.65,.018,.01,.11,1.62,.012,.004)]),mat:{c:'#e8dfae',r:.3}},
   {n:'ant',bone:'head',res:.0052,k:.004,add:both([K(.04,1.82,.03,.009,.1,1.95,.06,.006),K(.1,1.95,.06,.006,.19,1.985,.085,.005),E(.195,1.988,.086,.013,.013,.013)]),mat:{c:'#1d3a12',r:.4}},
   plate([E(.03,1.36,0,.115,.12,.17),K(.03,1.24,0,.1,.03,1.1,0,.085,1.1,1.25)],{n:'chest',cut:(x,y,z)=>Math.max(.045-x,1.0-y),fold:(x,y,z)=>.005*Math.max(0,Math.sin(y*88))**3+(Math.abs(z)<.006?.004:0)}),
   plate(both([E(-.085,1.27,.07,.07,.27,.095,[0,0,-6])]),{n:'wing',cut:(x,y,z)=>x+.055,mat:{c:'#2f7a1c',r:.16,m:.25,irid:1.4,pat:'spots',c2:'#0f2408'}}),
   plate(both([E(...g.arm(0,-.0,.03),.088,.095,.075,[135,0,0]),K(...g.arm(0,.0,.09),.03,...g.arm(-.02,-.03,.16),.004)]),{n:'shoulder',cut:(x,y,z)=>along(g,y,z)-.07}),
   plate(both([g.ak(-.014,.31,.012,.05,-.01,.53,.006,.04),...[0,1,2].map(i=>g.ak(-.05,.33+i*.06,.01,.018,-.1,.3+i*.06,.02,.003))]),{n:'guard',cut:(x,y,z)=>x-.028}),
   plate(both([K(.045,.86,g.HP[2]+.02,.075,.05,.62,g.KN[2]+.01,.06),E(.055,.51,g.KN[2],.045,.065,.055),K(.06,.54,g.KN[2],.025,.12,.6,g.KN[2],.003),K(.022,.44,g.KN[2],.052,.012,.14,g.AN[2],.042)]),{n:'legp',cut:(x,y,z)=>-x+.012}),
   {n:'pelv',bone:'hips',res:.0095,k:.012,add:[E(0,.965,0,.125,.075,.165)],mat:sh},...hands(g,{c:'#8fd048',r:.35,irid:.6},.005),...boots(g,{top:.13,mat:sh,smat:{c:'#14240c',r:.6}})]}},

 spam(){const g=anatomy({mus:1.08,sh:1.1,waist:1.08,arm:1.05,leg:1}),red={c:'#b3241d',r:.42,fab:1,pat:'pin',c2:'#e4594b'},go='#ffc531';
  return{g,l:[cloth(g,['neck'],0,{n:'skin',mat:{c:'#efe3c8',r:.8}}),
   {n:'env',bone:'head',res:.0085,k:.004,add:[X(.0,1.745,0,.062,.135,.19,.014)],mat:{c:'#f7efdc',r:.75,pat:'env',c2:'#c8b48a'}},{n:'flap',bone:'head',res:.0068,k:.004,add:[X(.066,1.79,0,.0075,.088,.183,.005)],cut:(x,y,z)=>1.722+Math.abs(z)*.82-y,mat:{c:'#fff8e8',r:.7}},
   {n:'seal',bone:'head',res:.005,k:.006,add:[E(.076,1.735,0,.013,.031,.031)],fold:(x,y,z)=>-.002*Math.sin(Math.atan2(y-1.735,z)*9),mat:{c:'#d11f1a',r:.25}},
   {n:'espam',bone:'head',res:.0046,k:.003,add:both([K(.07,1.708,.05,.013,.07,1.722,.105,.013,.6,1),K(.074,1.73,.036,.0075,.074,1.753,.12,.0075)]),mat:{c:'#1c0d0a',r:.5}},{n:'pup',bone:'head',res:.0046,k:0,noao:1,add:both([E(.079,1.712,.072,.006,.008,.009)]),mat:{c:'#ffd84a',glow:2.4}},
   {n:'mouth',bone:'head',res:.0046,k:.004,add:[X(.066,1.655,0,.009,.02,.082,.007)],mat:{c:'#1c0d0a',r:.5}},{n:'teeth',bone:'head',res:.0046,k:.0015,add:[-3,-2,-1,0,1,2,3].map(i=>X(.074,1.656,i*.021,.005,.0135,.0092,.0028)),mat:{c:'#ffffff',r:.3}},
   {n:'badge',bone:'head',res:.0066,k:.004,add:[E(.02,1.89,.18,.036,.04,.04)],mat:{c:'#ff2d20',r:.2,glow:.55}},
   {n:'shirt',res:.0105,k:.028,add:grow([...g.torso,...g.neck],.009),cut:(x,y,z)=>Math.max(1.02-y,y-1.555,-x+.02),mat:{c:'#fff7e6',r:.7,fab:1}},
   cloth(g,['torso','upper','fore'],.021,{n:'jacket',res:.0115,cut:(x,y,z)=>Math.max(.86-y,along(g,y,z)-.525,x>.0?(y>1.1?.012+(y-1.1)*.27:Math.max(0,1.1-y)*.45+.004)-Math.abs(z):-.1,y>1.47?(Math.hypot(x+.02,z)-.078)*-1:-.1),fold:folds(.0045,[[1.08,.05],[1.25,.04]]),mat:red}),
   cloth(g,['torso','upper'],.031,{n:'lapel',res:.009,cut:(x,y,z)=>{const v=.012+Math.max(0,y-1.1)*.27,w=.018+.03*Math.max(0,1-Math.abs(y-1.33)/.16);return Math.max(Math.abs(Math.abs(z)-v-w*.6)-w,-x+(y>1.45?-.06:.02),1.1-y,y-1.52,along(g,y,z)-.02,y>1.47?(Math.hypot(x+.02,z)-.074)*-1:-.1)},mat:{c:go,r:.28,m:.6}}),
   {n:'tie',res:.0068,k:.005,bone:'chest',add:[X(.1,1.475,0,.014,.02,.02,.008),K(.112,1.45,0,.013,.142,1.2,0,.024,.45,1.3)],mat:{c:go,r:.3,m:.3,pat:'tie',c2:'#b3241d'}},
   {n:'btn',res:.006,k:0,add:[E(.128,1.075,.03,.009,.012,.012),E(.128,1.01,.034,.009,.012,.012)],mat:{c:go,r:.2,m:1}},
   cloth(g,['torso','thigh','shin'],.018,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.03,.1-y),fold:folds(.0055,[[.5,.08],[.16,.05]]),mat:{c:'#6e1620',r:.5,fab:1,pat:'side',c2:go}}),
   {n:'cuff',res:.008,k:.01,add:grow(g.fore,.014),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.51-a,a-.552)},mat:{c:'#fff7e6',r:.6}},...hands(g,{c:go,r:.35,m:.2},.007),...boots(g,{top:.12,mat:{c:'#1a0a0c',r:.12},smat:{c:'#3a1014',r:.5}})]}},

 phish(){const g=anatomy({mus:1.02,sh:1.08,waist:.95,arm:1}),bl={c:'#123a5c',r:.32,fab:3,pat:'scale',c2:'#2e86bd'},gold={c:'#d9a93c',r:.25,m:1};
  return{g,l:[{n:'void',bone:'head',res:.008,k:.02,add:[E(.0,1.715,0,.085,.105,.075)],mat:{c:'#02060a',r:.9}},
   {n:'peye',bone:'head',res:.0044,k:.003,noao:1,add:both([K(.077,1.722,.016,.0065,.066,1.74,.046,.0085)]),mat:{c:'#7fe4ff',glow:3.4}},
   {n:'hood',res:.0088,k:.026,add:[E(-.03,1.745,0,.135,.14,.122),K(-.06,1.82,0,.09,-.17,1.8,0,.03),E(-.03,1.56,0,.13,.085,.15),...both([K(-.02,1.55,.07,.07,-.01,1.47,.16*g.W,.055)])],sub:[Object.assign(E(.105,1.715,0,.1,.112,.082),{k:.02})],cut:(x,y,z)=>1.44-y,soft:.03,fold:folds(.0055,[[1.55,.06]]),mat:bl},
   {n:'fin',bone:'head',res:.007,k:.01,add:[K(-.02,1.87,0,.02,-.13,1.965,0,.006,1,.5),K(-.07,1.86,0,.03,-.13,1.95,0,.006,1,.4),K(-.12,1.83,0,.03,-.2,1.9,0,.005,1,.4)],mat:{c:'#3aa0dc',r:.3,fab:0}},
   cloth(g,['torso','upper','fore','neck'],.012,{n:'suit',res:.0115,cut:(x,y,z)=>Math.max(.93-y,y-1.56,along(g,y,z)-.5),mat:bl}),
   {n:'plate',res:.0095,k:.012,add:[E(.04,1.35,0,.115,.11,.165*g.W)],cut:(x,y,z)=>Math.max(.055-x,1.25-y+Math.abs(z)*.35),mat:{c:'#0b2233',r:.2,m:.7,edge:'#58c7ff'}},
   {n:'gem',bone:'chest',res:.0052,k:.003,add:[E(.158,1.365,0,.014,.03,.022)],mat:{c:'#66d8ff',glow:2.2}},
   cloth(g,['torso','thigh','shin'],.02,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.02,.2-y),fold:folds(.006,[[.5,.09],[.26,.07],[.88,.06]]),mat:{c:'#0d2233',r:.55,fab:2}}),
   {n:'coat',res:.0125,k:.03,soft:.035,add:[K(-.03,1.02,0,.13,-.09,.5,0,.2,.75,1.05)],sub:[K(.03,1.05,0,.1,.06,.45,0,.21,1,1)],cut:(x,y,z)=>Math.max(x-.03,.5-y+Math.sin(z*42)*.018,y-1.03),fold:folds(.006,[[.7,.2]]),mat:bl},
   {n:'belt',bone:'hips',res:.0088,k:.01,add:[E(0,1.01,0,.13,.1,.165)],cut:(x,y)=>Math.abs(y-1.01)-.022,mat:{c:'#1b1208',r:.5}},{n:'hook',bone:'hips',res:.0056,k:.005,add:[T(.142,.985,0,.024,.0065,1,[0,0,90]),K(.142,1.04,0,.008,.142,1.0,0,.007)],mat:gold},
   {n:'sleeve',res:.0092,k:.012,add:both([g.ak(0,.34,0,.054,0,.545,0,.043)]),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.35-a,a-.55)},fold:(x,y,z)=>-.0035*Math.max(0,Math.sin(along(g,y,z)*62))**4,mat:gold},
   ...hands(g,{c:'#0d2233',r:.4,fab:3},.006),{n:'shinp',res:.0092,k:.012,add:both([K(.018,.44,g.KN[2],.055,.0,.14,g.AN[2],.045)]),cut:(x,y,z)=>-x+.01,mat:gold},...boots(g,{top:.17,w:.003,mat:{c:'#0b1c2a',r:.3},smat:{c:'#d9a93c',r:.3,m:1}})]}},

 troja(){const g=anatomy({mus:1.2,sh:1.14,waist:1.05,arm:1.18,leg:1.1}),skin=sk('#b27a4d'),br={c:'#c98a3a',r:.27,m:1,pat:'hammer'},go={c:'#f0c25a',r:.2,m:1},le={c:'#5b2a1a',r:.6,fab:3},rd='#b01e1a';
  const fl=[];for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI*2,c=Math.cos(a),s=Math.sin(a);fl.push(K(c*.128,.985,s*.165,.026,c*.165,.745,s*.205,.028,1,1))}
  return{g,l:[cloth(g,['neck','upper','fore','thigh','shin','foot'],0,{n:'skin',mat:skin}),...head({skin,jaw:1.15,brow:'#2a160c',eye:'#26140a'}),
   {n:'helm',bone:'head',res:.0064,k:.01,add:[E(-.018,1.762,0,.118,.118,.101),K(-.05,1.73,0,.1,-.085,1.61,0,.095,1,1),...both([K(.02,1.735,.082,.024,.062,1.62,.052,.02,1.6,.5)]),K(.1,1.79,0,.012,.122,1.69,0,.0105,.8,1.1)],sub:[...both([Object.assign(X(.09,1.727,.036,.06,.02,.026,.012,[0,0,0]),{k:.006})]),Object.assign(X(.11,1.64,0,.06,.066,.021,.01),{k:.006}),Object.assign(E(-.02,1.72,0,.098,.12,.084),{k:.004})],cut:(x,y,z)=>1.575-y-Math.min(0,x)*.25,mat:br},
   {n:'trim',bone:'head',res:.0056,k:.004,add:[...both([K(.088,1.755,.012,.006,.075,1.757,.062,.006)]),K(.105,1.77,0,.008,-.0,1.882,0,.008,1,1.1),K(0,1.882,0,.008,-.11,1.85,0,.008,1,1.1)],mat:go},
   {n:'crest',bone:'head',res:.0076,k:.014,add:[...Array.from({length:13},(_,i)=>{const a=(-28+i*17)*Math.PI/180,x=-.02,y=1.765;return K(x+Math.cos(a)*-.0+Math.sin(a-.2)*-.112,y+Math.cos(a-.2)*.112,0,.017,x-Math.sin(a-.2)*.198,y+Math.cos(a-.2)*.205,0,.02,1,.9)})],fold:(x,y,z)=>.003*Math.sin(Math.atan2(y-1.765,x+.02)*70),mat:{c:'#d0211b',r:.75,hair:1}},
   cloth(g,['torso'],.02,{n:'cuir',res:.0108,cut:(x,y,z)=>Math.max(1.0-y+Math.abs(z)*-.1,y-1.5,y>1.42?(Math.hypot(x+.01,z)-.095)*-1:-.1,Math.abs(z)-.2),mat:br}),
   {n:'ctrim',res:.008,k:.006,add:[T(0,1.475,0,.108,.011,1.2,[0,0,-10]),E(.142,1.31,0,.012,.03,.03)],bone:'chest',mat:go},{n:'eye2',bone:'chest',res:.005,k:0,add:[E(.152,1.31,0,.01,.017,.017)],mat:{c:'#ff5a2a',glow:2}},
   {n:'pauld',res:.0095,k:.008,add:both([E(...g.arm(0,-.0,.028),.1,.085,.075,[135,0,0]),E(...g.arm(0,.055,.024),.092,.075,.07,[135,0,0])]),cut:(x,y,z)=>along(g,y,z)-.1,mat:br},
   {n:'flaps',res:.0105,k:.004,soft:.03,add:fl,cut:(x,y)=>Math.max(y-1.0,.74-y),mat:le},{n:'under',res:.0125,k:.03,soft:.03,add:[K(0,.99,0,.125,0,.76,0,.165,.95,1.15)],cut:(x,y)=>Math.max(y-1.0,.76-y),mat:{c:rd,r:.8,fab:1}},
   {n:'belt',bone:'hips',res:.0088,k:.01,add:[E(0,1.0,0,.142,.1,.175)],cut:(x,y)=>Math.abs(y-1.0)-.024,mat:go},
   {n:'vamb',res:.0095,k:.012,add:both([g.ak(0,.33,0,.062,0,.545,0,.046)]),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.34-a,a-.55)},mat:br},...hands(g,{...le,c:'#4a2214'},.006),
   {n:'greave',res:.0095,k:.012,add:both([K(.012,.47,g.KN[2],.068,-.004,.12,g.AN[2],.05),E(.04,.515,g.KN[2],.045,.06,.055)]),cut:(x,y,z)=>-x-.012,mat:br},...boots(g,{top:.12,mat:{...le},smat:{c:'#2a130a',r:.8}})]}},

 krypt(){const g=anatomy({mus:1.25,sh:1.26,waist:1.1,arm:1.32,leg:1.18,hip:1.08}),ar={c:'#332152',r:.3,m:.75,pat:'rune',c2:'#c77bff'},st={c:'#8b88a8',r:.28,m:1,pat:'hammer'},pu='#c77bff';
  return{g,l:[cloth(g,['neck','torso','upper','fore','thigh','shin'],.004,{n:'skin',mat:{c:'#1c1530',r:.55,fab:3}}),
   {n:'lock',bone:'head',res:.0085,k:.01,add:[X(.012,1.715,0,.085,.112,.125,.03)],mat:{c:'#6d6890',r:.26,m:1,pat:'hammer'}},{n:'lplate',bone:'head',res:.0066,k:.006,add:[X(.09,1.71,0,.014,.092,.103,.02)],mat:{c:'#2c2146',r:.25,m:.8,edge:pu}},
   {n:'shack',bone:'head',res:.0078,k:.004,add:[T(.012,1.835,0,.083,.024,1,[0,0,90]),...both([K(.012,1.8,.083,.024,.012,1.84,.083,.024)])],cut:(x,y)=>1.79-y,mat:{c:'#c3c1d8',r:.16,m:1}},
   {n:'keye',bone:'head',res:.0046,k:.003,noao:1,add:both([K(.104,1.742,.022,.0085,.104,1.766,.07,.0115,.7,1)]),mat:{c:'#e2b0ff',glow:3.2}},{n:'key',bone:'head',res:.0046,k:.003,noao:1,add:[E(.105,1.69,0,.007,.018,.018),K(.105,1.68,0,.007,.105,1.638,0,.0125,.6,1)],mat:{c:pu,glow:2.4}},
   {n:'chest',res:.0105,k:.016,add:grow([...g.torso.slice(2)],.026),cut:(x,y,z)=>Math.max(1.17-y+Math.abs(z)*.25,y>1.44?(Math.hypot(x+.01,z)-.1)*-1:-.1),mat:ar},{n:'core',bone:'chest',res:.0052,k:.004,add:[E(.168,1.35,0,.02,.034,.034)],mat:{c:pu,glow:2.2}},{n:'coret',bone:'chest',res:.006,k:0,add:[T(.162,1.35,0,.043,.0095,1,[0,0,90])],mat:st},
   {n:'abp',res:.0095,k:.005,add:[0,1,2].map(i=>E(.03,1.155-i*.055,0,.106,.034,.115-i*.002)),cut:(x)=>-x+.02,mat:st},
   {n:'pauld',res:.0098,k:.008,add:both([E(...g.arm(0,-.03,.03),.125,.105,.1,[135,0,0]),E(...g.arm(0,.045,.03),.112,.085,.088,[135,0,0]),...[-1,0,1].map(i=>K(...g.arm(i*.05,-.04,.1),.024,...g.arm(i*.085,-.09,.2),.004))]),cut:(x,y,z)=>along(g,y,z)-.105,mat:ar},
   {n:'gaunt',res:.0095,k:.01,add:both([g.ak(0,.31,0,.074,0,.55,0,.062),g.ak(0,.31,.0,.082,0,.335,0,.082)]),cut:(x,y,z)=>{const a=along(g,y,z);return Math.max(.3-a,a-.555)},mat:ar},...hands(g,st,.013),
   cloth(g,['torso','thigh'],.02,{n:'pants',res:.0125,cut:(x,y,z)=>Math.max(y-1.02,.45-y),fold:folds(.006,[[.55,.09],[.88,.06]]),mat:{c:'#1e1433',r:.75,fab:2}}),
   {n:'tass',res:.0098,k:.008,soft:.03,add:both([K(.03,.98,.135*g.H,.075,.05,.76,.16*g.H,.07,.8,.7)]),cut:(x,y,z)=>Math.max(.74-y,y-1.0,.1-Math.abs(z)+Math.max(0,-x)*.2),mat:ar},{n:'belt',bone:'hips',res:.0088,k:.01,add:[E(0,1.005,0,.145,.1,.18)],cut:(x,y)=>Math.abs(y-1.005)-.028,mat:st},
   {n:'greave',res:.0098,k:.01,add:both([K(.008,.47,g.KN[2],.08,-.004,.12,g.AN[2],.066),E(.05,.52,g.KN[2],.055,.07,.066),K(.08,.53,g.KN[2],.024,.15,.6,g.KN[2],.004)]),cut:(x,y,z)=>.11-y,mat:ar},...boots(g,{top:.16,w:.02,mat:st,smat:{c:'#1c1230',r:.4,m:.6}})]}}};

/* all layers in one mesh per group (body, fist, open): look of each layer travels with its points
   aC colour, aD second colour, aM roughness, metal, glow, crease shadow, aT surface, pattern, flags, edge */
const PAT=['','ping','side','ring','shoe','root','band','hair','pixel','jacket','boot','hex','spots','pin','env','tie','scale','hammer','rune','wood'];
const rgb=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
function pack(parts){const n=parts.reduce((a,p)=>a+p.pos.length/3,0),m=parts.reduce((a,p)=>a+p.ix.length,0),o={pos:new Float32Array(n*3),no:new Int8Array(n*4),aC:new Uint8Array(n*4),aD:new Uint8Array(n*4),aM:new Uint8Array(n*4),aT:new Uint8Array(n*4),si:new Uint8Array(n*4),sw:new Uint8Array(n*4),ix:new Uint32Array(m)};let v=0,x=0;
  for(const p of parts){const k=p.pos.length/3,q=p.mat,c=rgb(q.c),d=rgb(q.edge||q.c2||q.eye||q.c),fl=q.skin?1:q.hair?2:q.irid?3:q.eye?4:0;o.pos.set(p.pos,v*3);o.no.set(p.no,v*4);o.si.set(p.si,v*4);o.sw.set(p.sw,v*4);
    for(let i=0;i<k;i++){const j=(v+i)*4;o.aC.set(c,j);o.aD.set(d,j);o.aC[j+3]=255*Math.min(1,(q.irid||0)/1.5);o.aM[j]=255*(q.r===undefined?.5:q.r);o.aM[j+1]=255*(q.m||0);o.aM[j+2]=Math.min(255,(q.glow||0)*64);o.aM[j+3]=p.ao[i];o.aT[j]=q.fab||0;o.aT[j+1]=q.pat?PAT.indexOf(q.pat):0;o.aT[j+2]=fl;o.aT[j+3]=q.edge?1:0}
    for(let i=0;i<p.ix.length;i++)o.ix[x+i]=p.ix[i]+v;v+=k;x+=p.ix.length}return o}
/* things that swing: [bone, x,y,z, direction, pieces, length, radius start, radius end, colour, flat] */
const TAILS={root:[['head',-.14,1.75,.008,5,.26,.022,.013,'#2f8a3e',.35],['head',-.14,1.75,-.012,5,.2,.02,.012,'#2f8a3e',.35]],
 nova:[['head',-.155,1.86,0,8,.5,.034,.008,'#1d1210',1],['head',-.145,1.78,.014,6,.36,.018,.013,'#ff6a1c',.3],['head',-.145,1.78,-.014,6,.3,.017,.012,'#ff6a1c',.3]],
 troja:[['chest',-.135,1.46,0,10,1.02,.17,.27,'#a51a17',.1,2]],
 krypt:[['hips',-.12,1.0,.1,7,.5,.022,.022,'#8b88a8',1,1],['hips',-.12,1.0,-.12,7,.42,.022,.022,'#8b88a8',1,1]],ping:[],pixel:[['hips',-.12,1.0,.05,5,.3,.02,.014,'#ff4f9e',.3]],bug:[],spam:[],phish:[]};
/* the wooden horse in the arena of the Trojan */
function horse(){const w={c:'#8a5a30',r:.72,pat:'wood',c2:'#4c2d15'},L=[],leg=(x,z,s)=>[K(x,.9,z,.15,x+s*.06,.5,z,.085),K(x+s*.06,.5,z,.085,x-s*.02,.1,z,.07),E(x,.05,z,.1,.07,.09)];
  L.push({n:'h',res:.026,k:.09,bone:'hips',add:[E(0,1.12,0,.62,.33,.3),E(-.42,1.14,0,.3,.33,.29),E(.42,1.12,0,.27,.33,.27),K(.5,1.25,0,.23,.82,1.85,0,.13,1,.75),K(.8,1.9,0,.14,1.13,1.68,0,.085,1,.8),E(1.13,1.66,0,.1,.09,.075),...both([K(.76,1.98,.06,.045,.76,2.12,.07,.008),...leg(.42,.17,1),...leg(-.46,.17,-1)])],mat:w});
  L.push({n:'m',res:.022,k:.01,bone:'hips',add:Array.from({length:9},(_,i)=>{const t=i/8;return X(.68-t*.42,2.02-t*.7,0,.12,.055,.035,.01,[0,0,60-t*12])}),mat:{c:'#c39a4e',r:.6}},{n:'t',res:.024,k:.04,bone:'hips',add:[K(-.7,1.25,0,.06,-.92,1.05,0,.075),K(-.92,1.05,0,.075,-.95,.6,0,.02)],mat:{c:'#c39a4e',r:.6}},{n:'e',res:.018,k:0,bone:'hips',add:both([E(.86,1.9,.105,.032,.032,.024)]),mat:{c:'#ffb340',glow:2.2}});
  L.push({n:'b',res:.024,k:.004,bone:'hips',add:[X(0,-.02,0,.78,.05,.36,.015),...both([T(.52,-.03,.4,.13,.045,1,[90,0,0]),T(-.52,-.03,.4,.13,.045,1,[90,0,0]),E(.52,-.03,.4,.09,.09,.03),E(-.52,-.03,.4,.09,.09,.03)]),X(-.05,1.42,0,.22,.06,.2,.02)],mat:{c:'#6a4322',r:.75,pat:'wood',c2:'#3a2210'}});return L}
function sculpt(id,q=1){if(id==='horse'){const l=horse();for(const L of l)bounds(L);const g=anatomy({});return{id,g:{body:pack(l.map(L=>mesh(L,l,g.sk,q)))}}}
  const{g,l}=WHO[id]();for(const L of l)bounds(L);const by={body:[],fist:[],open:[]};for(const L of l)by[L.tag==='fist'||L.tag==='open'?L.tag:'body'].push(mesh(L,L.tag==='open'?l.filter(o=>o.tag!=='fist'):l.filter(o=>o.tag!=='open'),g.sk,q));
  return{id,J:g.J,tails:TAILS[id]||[],g:{body:pack(by.body),fist:pack(by.fist),open:pack(by.open)}}}
G.FBODY={sculpt,WHO,BONES};
if(typeof WorkerGlobalScope!=='undefined'&&G instanceof WorkerGlobalScope)G.onmessage=e=>{try{const r=sculpt(e.data.id,e.data.q);G.postMessage(r,Object.values(r.g).flatMap(p=>Object.values(p).map(a=>a.buffer)))}catch(x){G.postMessage({id:e.data.id,err:String(x&&x.stack||x)})}};
})(typeof self!=='undefined'?self:globalThis);
