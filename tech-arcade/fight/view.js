/* Tech Term Fighter: 3D picture. Reads the fight (s) from g-fight.js and never changes it.
   Fighter = skeleton + one sculpted mesh; FX = sparks, dust, trails, shots, beam; camera; light; glow.
   Loaded only when the game is opened. Arenas are in stage.js, poses in anim.js, bodies in body.js. */
window.FVIEW=(function(){
'use strict';
const T=THREE,{IX,target,LIMB,V:POSES}=FANIM,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),PX=1/105,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,R=Math.random;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lin=c=>new T.Color(c);

/* ---------- surface of the fighters ---------- */
const U={rimA:{value:lin('#5fe3f3')},rimB:{value:lin('#ff9d4d')},time:{value:0}};
const VERT_HEAD=`attribute vec4 aC,aD,aM,aT;varying vec3 vB;varying vec4 vC,vM;varying vec3 vD;flat varying vec4 vT;vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}\n`;
const FRAG_HEAD=`varying vec3 vB;varying vec4 vC,vM;varying vec3 vD;flat varying vec4 vT;uniform vec3 rimA,rimB;uniform float time,uHit,uPow;uniform vec3 uAura;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return ns(p)*.6+ns(p*2.1)*.3+ns(p*4.3)*.15;}
float ln(float d,float w){float a=fwidth(d)+1e-5;return 1.-smoothstep(w-a*.5,w+a,abs(d));}
float bumpH(vec3 p,float px){int k=int(vT.x+.5);float h=0.;
 if(k==1){float s=1.-smoothstep(.15,.5,px*520.);h=(sin(p.y*1700.)*sin((p.x+p.z)*1700.))*.00035*s+fb(p*26.)*.0022;}
 else if(k==2){float s=1.-smoothstep(.15,.5,px*300.);h=(sin((p.y+p.x*.6+p.z)*1000.))*.0005*s+fb(p*30.)*.004;}
 else if(k==3){float s=1.-smoothstep(.2,.6,px*160.);h=ns(p*170.)*.0011*s+fb(p*22.)*.002;}
 else if(vT.z>.5&&vT.z<1.5){float s=1.-smoothstep(.2,.7,px*240.);h=ns(p*260.)*.0004*s+fb(p*34.)*.0009;}
 else if(vT.z>1.5&&vT.z<2.5){float s=1.-smoothstep(.2,.8,px*150.);h=ns(vec3(p.x*90.,p.y*24.,p.z*150.))*.0028*(.35+.65*s);}
 else if(vM.y>.5){h=fb(p*18.)*.0016;}
 return h;}
void pattern(int k,vec3 p,inout vec3 c,inout float gl,inout float ro,inout float me){float along=(1.445-p.y+abs(p.z)-.19)*.7071,az=abs(p.z);
 if(k==1){float pan=smoothstep(.0,.004,az-.095-(p.y-1.1)*.09);c=mix(c,c*.22,pan*step(p.y,1.45));float e=ln(az-.095-(p.y-1.1)*.09,.0035)*step(p.y,1.44)*step(0.,p.x);c=mix(c,vD,e);gl+=e*1.7;if(p.x>0.){vec2 q=vec2(p.z,p.y-1.345);float r=length(q),a=atan(q.x,q.y),w=0.;for(int i=1;i<4;i++)w=max(w,ln(r-.016*float(i)-.006,.0036)*step(abs(a),.8));w=max(w,1.-smoothstep(.007,.009,r));c=mix(c,vec3(.85,1.,1.),w);gl+=w*.9;}}
 else if(k==2){float s=ln(p.x-.006,.013)*smoothstep(.055,.075,az-.11);c=mix(c,vD,s);gl+=s*.35;}
 else if(k==3){float s=ln(along-.43,.008)+ln(along-.465,.004);c=mix(c,vD,min(s,1.));gl+=s*.8;}
 else if(k==4){float s=ln(p.x-.03-p.y*.4,.007)+ln(p.x-.062-p.y*.4,.007);s*=step(.03,p.y);c=mix(c,vD,min(s,1.));gl+=s*.4;}
 else if(k==5){if(p.x>0.){vec2 q=vec2(p.z+(p.y-1.33)*.18,p.y-1.33);float s=0.;if(abs(q.x)<.062&&abs(q.y)<.062)s=max(max(ln(q.x-.022,.0075),ln(q.x+.022,.0075)),max(ln(q.y-.022,.0075),ln(q.y+.022,.0075)));c=mix(c,vD,s*.92);}c*=.86+.22*fb(p*14.);}
 else if(k==6){float s=ln(fract((p.y+p.x*.12)*26.)-.5,.12);c=mix(c,vD,s*.55);}
 else if(k==7){c=mix(c,vD,.55*smoothstep(.55,.8,ns(vec3(atan(p.z,p.x)*9.,p.y*5.,1.)))+.25*smoothstep(1.72,1.6,p.y));}
 else if(k==8){vec3 q=floor(p*34.);float r=h31(q+3.),s=step(1.-smoothstep(1.4,.98,p.y)*.85,r);c=mix(c,mix(vD,c*1.7,step(.5,h31(q+9.))),s);gl+=s*.22;}
 else if(k==9){float s=ln(p.y-1.262-az*.1,.007);c=mix(c,vD,s);if(p.x<-.05){vec2 q=vec2(p.z,p.y-1.38);vec2 b=floor(q/.02);float o=step(abs(b.x+.5),3.)*step(abs(b.y+.5),2.)*step(.35,h31(vec3(abs(b.x+.5),b.y,2.)));c=mix(c,vD,o);}}
 else if(k==10){float s=ln(p.y-.41-p.x*.35,.008)+ln(p.y-.385-p.x*.35,.004);c=mix(c,vD,min(1.,s));}
 else if(k==11){vec2 q=vec2(atan(p.x-.03,az-.05)*.05,p.y)*95.;q.x*=1.1547;q.y+=mod(floor(q.x),2.)*.5;q=abs(mod(q,1.)-.5);float d=abs(max(q.x*1.5+q.y,q.y*2.)-1.);c=mix(c*.35,c,smoothstep(.02,.24,d));gl*=smoothstep(.02,.24,d);}
 else if(k==12){float r=1e3;for(int i=0;i<5;i++){float f=float(i);vec2 q=vec2(az-.04-.05*mod(f,2.),p.y-1.08-f*.075);r=min(r,length(q)-(.026-.002*f));}float s=1.-smoothstep(-.002,.002,r);c=mix(c,vD,s);float l=ln(p.z,.004);c=mix(c,vD,l);}
 else if(k==13){float s=ln(fract((p.z+p.x*.4)*34.)-.5,.05);c=mix(c,vD,s*.55);}
 else if(k==14){float e=max(smoothstep(.17,.176,az),max(smoothstep(1.858,1.864,p.y),smoothstep(1.632,1.626,p.y)));float d=fract((p.y+p.z)*13.);vec3 s=d<.25?vec3(.62,.03,.03):d>.5&&d<.75?vec3(.03,.1,.45):c;c=mix(c,s,e*step(.02,p.x));c*=.9+.14*fb(p*30.);}
 else if(k==15){float s=step(.55,fract((p.y+p.z*1.2)*17.));c=mix(c,vD,s);}
 else if(k==16){vec2 q=vec2(atan(p.z,p.x)*7.+p.x*0.,p.y*30.);q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-vec2(.5,1.);float d=length(f*vec2(1.,.85));float s=1.-smoothstep(.0,.55,d);c=mix(c*.55,mix(c,vD,.42),s);ro-=.1*s;}
 else if(k==17){float n=fb(p*20.),e=fb(p*70.);c*=.72+.5*n;ro+=.24*(n-.45)+.12*e;c=mix(c,c*vec3(.45,.5,.42),smoothstep(.66,.95,fb(p*11.+4.))*.3);}
 else if(k==18){vec3 q=p*17.;vec3 i=floor(q);vec3 f=abs(fract(q)-.5);float r=h31(i);float l=r<.33?max(ln(f.x*1.,.035)*step(f.y,.5),0.):r<.6?ln(f.y,.035):0.;l*=step(.35,h31(i+7.));float pulse=.55+.45*sin(time*2.2+p.y*9.);c=mix(c,vD,l*.8);gl+=l*1.5*pulse;c*=.8+.35*fb(p*16.);}
 else if(k==19){float g=fb(vec3(p.x*3.,p.y*28.,p.z*28.)),b=ln(fract(p.y*6.5)-.5,.03);c=mix(vD,c,smoothstep(.2,.8,g));c=mix(c,vD*.35,b);ro+=.1*g;}}
`;
function skin(){const m=new T.MeshStandardMaterial({color:'#fff'});m.userData.u={uHit:{value:0},uPow:{value:0},uAura:{value:lin('#fff')}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,m.userData.u);
    s.vertexShader=VERT_HEAD+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vC=vec4(toLin(aC.rgb),aC.a);vD=toLin(aD.rgb);vM=aM;vT=vec4(aT)*255.;');
    s.fragmentShader=FRAG_HEAD+s.fragmentShader
     .replace('#include <color_fragment>',`vec3 cc=vC.rgb;float gl=vM.z*4.,ro=vM.x,me=vM.y,pxs=length(fwidth(vB));pattern(int(vT.y+.5),vB,cc,gl,ro,me);
      if(vT.z>3.5){float ex=vB.x-.0675,ey=vB.y-1.7265,ez=abs(vB.z)-.0325;float r=length(vec2(ey,ez));cc=mix(vD*1.6,cc,smoothstep(.0088,.0096,r));cc=mix(vec3(.004),cc,smoothstep(.0042,.005,r));cc=mix(cc,vD*.3,smoothstep(.0014,.0004,abs(r-.0092)));float hl=1.-smoothstep(.0016,.0024,length(vec2(ey-.0035,ez-.003)));cc+=hl*1.4;}
      if(vT.z>.5&&vT.z<1.5){cc*=.93+.14*fb(vB*24.);if(vB.x>.07&&vB.y>1.6){cc=mix(cc,cc*vec3(.95,.62,.58),.5*smoothstep(.024,.012,abs(vB.z))*smoothstep(.013,.006,abs(vB.y-1.655)));cc*=1.-.8*smoothstep(.0022,.0008,abs(vB.y-1.6548-.04*vB.z*vB.z*20.))*smoothstep(.0235,.018,abs(vB.z));}}
      diffuseColor.rgb=cc;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(ro,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=me;')
     .replace('#include <normal_fragment_maps>',`{float hh=bumpH(vB,pxs);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 gr=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(det)*normal-gr);}`)
     .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=mix(cc,vD,step(.5,vT.y))*gl;`)
     .replace('#include <aomap_fragment>',`float ao=vM.w;ao=ao*ao*(1.6-.6*ao);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;reflectedLight.directDiffuse*=mix(ao,1.,.45);reflectedLight.directSpecular*=mix(ao,1.,.3);`)
     .replace('#include <opaque_fragment>',`{vec3 vd=normalize(vViewPosition);float nv=clamp(dot(normal,vd),0.,1.),f=pow(1.-nv,3.2);
      float side=normal.x,up=normal.y*.5+.5;vec3 rim=mix(rimA,rimB,smoothstep(-.35,.35,side))*f*(.35+.65*up)*mix(.5,1.,vM.w);
      if(vT.z>.5&&vT.z<1.5)outgoingLight+=cc*vec3(.5,.13,.06)*(pow(1.-nv,2.)*.35+.05)*(.4+.6*vM.w);
      if(vC.a>.01){vec3 ir=.5+.5*cos(6.283*(nv*1.1+vec3(.0,.33,.62)));outgoingLight+=ir*vC.a*.32*(.15+f)*vM.w;}
      if(vT.w>.5)outgoingLight+=vD*pow(1.-nv,2.5)*1.5;
      outgoingLight+=rim*.95;outgoingLight+=uAura*uPow*(pow(1.-nv,2.)*.9+.04);outgoingLight=mix(outgoingLight,outgoingLight*1.25+vec3(.5,.42,.34)*(.2+.8*f),uHit);}
      #include <opaque_fragment>`)};
  return m}

/* ---------- one fighter ---------- */
const q0=new T.Quaternion,q1=new T.Quaternion,q2=new T.Quaternion,AX=V3(1,0,0),AY=V3(0,1,0),AZ=V3(0,0,1),mA=new T.Matrix4,mB=new T.Matrix4,ONE=V3(1,1,1);
function geo(p,lo){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.pos,3));g.setAttribute('normal',new T.BufferAttribute(p.no,4,true));for(const k of['aC','aD','aM','aT'])g.setAttribute(k,new T.BufferAttribute(p[k],4,true));g.setAttribute('skinIndex',new T.BufferAttribute(p.si,4));g.setAttribute('skinWeight',new T.BufferAttribute(p.sw,4,true));g.setIndex(new T.BufferAttribute(p.ix,1));return g}
const basis=(x,d)=>{const x2=x.clone().addScaledVector(d,-x.dot(d)).normalize();return mA.makeBasis(x2,d,x2.clone().cross(d)).clone()};
class Fighter{
  constructor(b){this.b=b;this.J=b.J;this.cur=Float64Array.from(POSES.idle);this.group=new T.Group();this.inner=new T.Group();this.group.add(this.inner);this.mat=skin();this.bones=[];const J=b.J,inv=[],mk=(n,p)=>{const o=new T.Bone();o.name=n;o.matrixAutoUpdate=false;this.inner.add(o);this.bones.push(o);this[n]=o;o.bind=V3(...p);o.p=V3(...p);o.q=new T.Quaternion;inv.push(new T.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))};
    for(const n of['hips','spine','chest','neck','head'])mk(n,J[n]);const L=p=>[p[0],p[1],-p[2]];for(const[s,f]of[['L',L],['R',p=>p]]){mk('arm'+s,f(J.arm));mk('fore'+s,f(J.fore));mk('hand'+s,f(J.hand))}for(const[s,f]of[['L',L],['R',p=>p]]){mk('thigh'+s,f(J.thigh));mk('shin'+s,f(J.shin));mk('foot'+s,f(J.foot))}
    const sk=this.sk=new T.Skeleton(this.bones,inv);this.m={};for(const k in b.g){const m=this.m[k]=new T.SkinnedMesh(b.g[k].geo||(b.g[k].geo=geo(b.g[k])),this.mat);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.layers.enable(1);this.inner.add(m);m.bind(sk,new T.Matrix4())}
    const dir=(a,c)=>V3(...c).sub(V3(...a)).normalize();this.B0={};for(const[s,f]of[['L',L],['R',p=>p]]){this.B0['arm'+s]=this.B0['fore'+s]=basis(AX,dir(f(J.arm),f(J.fore))).transpose();this.B0['thigh'+s]=basis(AX,dir(f(J.thigh),f(J.shin))).transpose();this.B0['shin'+s]=basis(AX,dir(f(J.shin),f(J.foot))).transpose()}
    const D=(a,c)=>V3(...a).distanceTo(V3(...c));this.lens=[D(J.arm,J.fore),D(J.fore,J.hand),D(J.thigh,J.shin),D(J.shin,J.foot)];this.tails=b.tails.map(t=>new Tail(this,t));this.dir=1;this.scale=1;this.first=true;const h=b.J.arm[2]<.175?1.07:1.1;this.hs=V3(h,h,h)}
  set(n,p,q){const b=this[n];b.p.copy(p);b.q.copy(q);b.matrix.compose(p,q,ONE);b.matrixWorldNeedsUpdate=true}
  /* two-bone reach: a = root joint, c = goal, pole = where elbow or knee points */
  reach(up,lo,a,c,pole,l1,l2,sg){const d=c.clone().sub(a);let L=d.length();const mx=(l1+l2)*.997;if(L>mx){d.multiplyScalar(mx/L);L=mx}if(L<.12){d.setLength(.12);L=.12}const n=d.clone().normalize(),e=pole.clone().addScaledVector(n,-pole.dot(n)).normalize(),x=(l1*l1-l2*l2+L*L)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-x*x)),k=a.clone().addScaledVector(n,x).addScaledVector(e,h),end=a.clone().add(d),u=k.clone().sub(a).normalize(),v=end.clone().sub(k).normalize(),r=e.multiplyScalar(sg);
    this.set(up,a,q1.setFromRotationMatrix(basis(r,u).multiply(this.B0[up])));this.set(lo,k,q1.setFromRotationMatrix(basis(r,v).multiply(this.B0[lo])));return end}
  pose(o){const J=this.J,c=i=>o[IX[i]],eul=(l,r,y)=>new T.Quaternion().setFromAxisAngle(AZ,-l).multiply(q1.setFromAxisAngle(AX,r)).multiply(q2.setFromAxisAngle(AY,-y)),off=(a,b)=>V3(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    const leg=this.leg||(this.leg=(J.thigh[1]-.93)),p=V3(c('hx'),c('hy')+.02,c('hz')),qh=eul(c('pl'),c('pr'),c('py')),qc=eul(c('cl'),c('cr'),c('cy')),qs=qh.clone().slerp(qc,.5);
    const ps=p.clone().add(off(J.spine,J.hips).applyQuaternion(qh)),pc=ps.clone().add(off(J.chest,J.spine).applyQuaternion(qs)),nb=pc.clone().add(off(J.neck,J.chest).applyQuaternion(qc));
    const qd=new T.Quaternion().setFromAxisAngle(AY,-c('ny')).multiply(q1.setFromAxisAngle(AZ,-c('np'))),qn=qc.clone().slerp(qd,.5),ph=nb.clone().add(off(J.head,J.neck).applyQuaternion(qn));
    this.set('hips',p,qh);this.set('spine',ps,qs);this.set('chest',pc,qc);this.set('neck',nb,qn);this.set('head',ph,qd);this.head.matrix.compose(ph,qd,this.hs);
    for(const[s,z,a,b,w]of[['L',-1,'l',c('le'),c('aw')],['R',1,'r',c('re'),c('bw')]]){
      const goal=nb.clone().add(V3(c(a+'x'),c(a+'y'),c(a+'z'))),so=off(J.arm,J.chest);so.z*=z;const sh=pc.clone().add(so.applyQuaternion(qc));const up=clamp((goal.y-sh.y)*.16,-.02,.075),fw=clamp((goal.x-sh.x)*.09,-.02,.05);sh.y+=up;sh.x+=fw;
      const out=V3(0,0,z).applyQuaternion(qc),pole=V3(-.45,-1,0).addScaledVector(out,.45+b*1.6);if(goal.y>nb.y+.25)pole.set(.5,-.2,z*.7);const end=this.reach('arm'+s,'fore'+s,sh,goal,pole,this.lens[0],this.lens[1],-1);
      q0.copy(this['fore'+s].q);const op=c('op');if(op>.4){const f=V3(0,-Math.SQRT1_2,z*Math.SQRT1_2).applyQuaternion(q0);if(f.x>.75)q0.premultiply(q1.setFromAxisAngle(AZ,1.05*op))}this.set('hand'+s,end,q0);
      const g=s==='L'?'a':'b',ho=off(J.thigh,J.hips);ho.z*=z;const hp=p.clone().add(ho.applyQuaternion(qh)),fg=V3(c(g+'x'),c(g+'y')+J.foot[1],c(g+'z')),kn=V3(Math.cos(w*.8),.12,Math.sin(w*.8));if(fg.y>hp.y-.1)kn.set(.3,.9,.35);
      const fe=this.reach('thigh'+s,'shin'+s,hp,fg,kn,this.lens[2],this.lens[3],1);q0.setFromAxisAngle(AY,-w).multiply(q1.setFromAxisAngle(AZ,-c(g+'p')));
      if(fg.y>.75)q0.copy(this['shin'+s].q).multiply(q1.setFromAxisAngle(AZ,.35));this.set('foot'+s,fe,q0)}
    const r=c('rot');this.inner.rotation.z=r;this.inner.position.set(p.x-Math.cos(r)*p.x+Math.sin(r)*p.y,p.y-Math.sin(r)*p.x-Math.cos(r)*p.y,0);
    const op=c('op')>.5;if(this.m.open){this.m.open.visible=op;this.m.fist.visible=!op}}
  /* world place of a joint */
  at(n,ox=0,oy=0,oz=0){const b=this[n],v=V3(ox,oy,oz).applyQuaternion(b.q).add(b.p);return this.inner.localToWorld(v)}
  place(x,y,dir,big){this.scale=big*1.03;this.group.position.set(x,y,0);this.group.scale.set(this.scale*dir,this.scale,this.scale);if(dir!==this.dir){this.dir=dir;for(const t of this.tails)t.fresh=true}this.group.updateMatrixWorld(true)}
  add(sc){sc.add(this.group);for(const t of this.tails)sc.add(t.mesh)}
  remove(){this.group.removeFromParent();for(const t of this.tails)t.mesh.removeFromParent()}
}
/* hair, ribbons, cape, chains: a row of points that follow the anchor */
class Tail{constructor(f,[bone,x,y,z,n,len,r0,r1,col,flat,kind]){Object.assign(this,{f,bone,n,len,r0,r1,flat,kind,cape:kind===2});const b=f[bone].bind;this.o=V3(x-b.x,y-b.y,z-b.z);this.seg=len/n;this.pt=Array.from({length:n+1},()=>({p:V3(),q:V3()}));this.fresh=true;this.K=this.cape?15:8;
    const N=(n+1)*this.K,g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));for(let i=0;i<n;i++)for(let k=0;k<(this.cape?this.K-1:this.K);k++){const a=i*this.K+k,b=i*this.K+(k+1)%this.K,c=a+this.K,d=b+this.K;ix.push(a,b,c,b,d,c)}g.setIndex(ix);g.setAttribute('normal',new T.BufferAttribute(new Float32Array(N*3),3));
    this.mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:kind===1?.25:.62,metalness:kind===1?1:0,side:T.DoubleSide}));this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;this.mesh.layers.enable(1)}
  step(dt,t){const a=this.f.at(this.bone,this.o.x,this.o.y,this.o.z),d=this.f.dir,sc=this.f.scale,seg=this.seg*sc;if(this.fresh||a.distanceTo(this.pt[0].p)>1.2){this.pt.forEach((p,i)=>{p.p.set(a.x-d*i*seg*.35,a.y-i*seg*.93,a.z);p.q.copy(p.p)});this.fresh=false}
    dt=Math.min(dt,.033);const g=this.cape?-7:-6.5,dr=Math.pow(.05,dt);this.pt[0].p.copy(a);const ch=this.f.at('chest',0,0,0),hi=this.f.at('hips',0,0,0);
    for(let i=1;i<=this.n;i++){const p=this.pt[i],vx=(p.p.x-p.q.x)*dr,vy=(p.p.y-p.q.y)*dr,vz=(p.p.z-p.q.z)*dr;p.q.copy(p.p);p.p.x+=vx-d*(1.5+Math.sin(t*2.1+i*.6)*1.3)*dt*dt*1.4;p.p.y+=vy+g*dt*dt;p.p.z+=vz+Math.sin(t*1.7+i*.8+this.o.z*30)*.5*dt*dt}
    for(let r=0;r<5;r++)for(let i=1;i<=this.n;i++){const A=this.pt[i-1].p,B=this.pt[i].p,v=B.clone().sub(A),l=v.length()||1e-4;if(i===1)B.addScaledVector(v,(seg-l)/l);else{v.multiplyScalar((seg-l)/l*.5);B.add(v);if(i>1)A.sub(v)}if(i===1)this.pt[0].p.copy(a);
      if(r>2){for(const c of[ch,hi]){const dy=B.y-c.y;if(Math.abs(dy)<.34*sc){const m=(this.cape?.2:.17)*sc,ax=(B.x-c.x)*-d;if(ax<m&&Math.abs(B.z-c.z)<.25*sc)B.x=c.x-d*m}}if(B.y<.03)B.y=.03}}
    const P=this.mesh.geometry.attributes.position,K=this.K,ax=this.cape||this.kind!==1?V3(0,0,1).applyQuaternion(this.f[this.bone].q):V3(0,0,1);ax.x*=d;ax.normalize();const w=V3(),n=V3();
    for(let i=0;i<=this.n;i++){const p=this.pt[i].p,u=i/this.n,r=mix(this.r0,this.r1,u)*sc*(this.kind===1?(.75+.35*Math.abs(Math.cos(i*Math.PI/1.02))):1);w.copy(this.pt[Math.min(this.n,i+1)].p).sub(this.pt[Math.max(0,i-1)].p).normalize();const s=ax.clone().addScaledVector(w,-ax.dot(w)).normalize();n.crossVectors(w,s);
      for(let k=0;k<K;k++){let a,b;if(this.cape){a=(k/(K-1)*2-1)*r;b=Math.sin(k*1.8+t*1.5)*.022*u*sc+Math.sin(k*.9+i*.5+t*2.4)*.02*u*sc-.06*(1-u*.6)*(k/(K-1)*2-1)**2}else{const q=k/K*Math.PI*2;a=Math.cos(q)*r;b=Math.sin(q)*r*this.flat}P.setXYZ(i*K+k,p.x+s.x*a+n.x*b,p.y+s.y*a+n.y*b,p.z+s.z*a+n.z*b)}}
    P.needsUpdate=true;this.mesh.geometry.computeVertexNormals()}}

/* ---------- glowing sprites: sparks, rings, smoke ---------- */
const MAXQ=520;
class Quads{constructor(){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.A=new T.InstancedBufferAttribute(new Float32Array(MAXQ*4),4);this.B=new T.InstancedBufferAttribute(new Float32Array(MAXQ*4),4);this.Cc=new T.InstancedBufferAttribute(new Float32Array(MAXQ*4),4);this.D=new T.InstancedBufferAttribute(new Float32Array(MAXQ*2),2);g.setAttribute('iA',this.A);g.setAttribute('iB',this.B);g.setAttribute('iC',this.Cc);g.setAttribute('iD',this.D);
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
      vertexShader:`attribute vec4 iA,iB,iC;attribute vec2 iD;varying vec2 u;varying vec4 c;flat varying vec2 d;void main(){u=position.xy;c=iC;d=iD;vec4 p=viewMatrix*vec4(iA.xyz,1.);float a=iB.z;vec2 q=position.xy*iB.xy;q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));if(iB.w>.5){p=viewMatrix*vec4(iA.xyz+vec3(q.x,0.,q.y),1.);}else p.xy+=q;gl_Position=projectionMatrix*p;}`,
      fragmentShader:`varying vec2 u;varying vec4 c;flat varying vec2 d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=length(u),a=0.;int k=int(d.x+.5);vec3 col=c.rgb;
       if(k==0){a=pow(max(0.,1.-r),2.2);}
       else if(k==1){float t=atan(u.y,u.x),s=pow(abs(cos(t*3.+d.y)),26.)*.75+pow(abs(cos(t*5.+d.y*2.)),50.)*.5;a=max(0.,1.-r)*s*1.7+pow(max(0.,1.-r*2.6),1.4)*1.6;}
       else if(k==2){a=smoothstep(.16,0.,abs(r-.8))*(.55+.45*n(vec2(atan(u.y,u.x)*4.,d.y*9.)));}
       else if(k==3){a=pow(max(0.,1.-abs(u.x)),1.2)*pow(max(0.,1.-abs(u.y)),2.);}
       else if(k==4){float f=n(u*2.2+d.y*7.)*.6+n(u*5.+d.y*3.)*.4;a=smoothstep(1.,.1,r+f*.55)*.9;}
       else if(k==5){float t=atan(u.y,u.x)+r*2.6+d.y*6.;a=smoothstep(1.,.3,r)*smoothstep(.12,.5,r)*(pow(abs(sin(t*1.5)),6.));}
       else if(k==6){a=smoothstep(1.,.0,r)*smoothstep(1.,.0,abs(u.y))*.9;}
       a*=c.a;float ad=k==4?0.:1.;gl_FragColor=vec4(col*a,a*(1.-ad));}`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=10;this.n=0;this.list=[]}
  put(x,y,z,w,h,rot,col,al,kind,seed=0,flat=0){const i=this.n;if(i>=MAXQ)return;this.n++;this.A.setXYZW(i,x,y,z,0);this.B.setXYZW(i,w,h,rot,flat);this.Cc.setXYZW(i,col.r,col.g,col.b,al);this.D.setXY(i,kind,seed)}
  spawn(o){if(this.list.length<380)this.list.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,dr:1,t:0,l:.4,a:1,s0:.1,s1:.1,k:0,r:0,vr:0,seed:R(),stretch:0},o))}
  step(dt){this.n=0;this.list=this.list.filter(p=>{p.t+=dt;if(p.t>=p.l)return false;const d=Math.pow(p.dr,dt*60);p.vx*=d;p.vy*=d;p.vz*=d;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.bounce&&p.y<.02){p.y=.02;p.vy*=-.35;p.vx*=.6}p.r+=p.vr*dt;return true})}
  flush(){for(const p of this.list){const u=p.t/p.l,s=mix(p.s0,p.s1,1-(1-u)*(1-u)),al=p.a*(p.fadeIn?Math.min(1,u*6):1)*(1-u*u);if(p.stretch){const sp=Math.hypot(p.vx,p.vy);this.put(p.x,p.y,p.z,s*.5+sp*p.stretch,s*.5,Math.atan2(p.vy,p.vx),p.c,al,3)}else this.put(p.x,p.y,p.z,s,s*(p.asp||1),p.r,p.c,al,p.k,p.seed,p.flat||0)}
    this.mesh.geometry.instanceCount=this.n;for(const a of[this.A,this.B,this.Cc,this.D])a.needsUpdate=true}}
/* light trail behind a striking hand or foot */
class Trail{constructor(){this.N=16;this.h=[];const g=this.g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.N*6),3));g.setAttribute('al',new T.BufferAttribute(new Float32Array(this.N*2),1));for(let i=0;i<this.N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);this.mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin('#fff')}},vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float a;void main(){gl_FragColor=vec4(mix(c,vec3(1.),a*a*.5)*a*a*1.1,1.);}'}));this.mesh.frustumCulled=false;this.mesh.renderOrder=8}
  push(a,b,c){this.h.unshift([a,b]);if(this.h.length>this.N)this.h.pop();this.mesh.material.uniforms.c.value.copy(c)}
  step(on){if(!on&&this.h.length)this.h.pop();const P=this.g.attributes.position,A=this.g.attributes.al,n=this.h.length;this.mesh.visible=n>1;if(n<2)return;for(let i=0;i<this.N;i++){const[a,b]=this.h[Math.min(i,n-1)],u=1-i/(n-1||1);P.setXYZ(i*2,a.x,a.y,a.z);P.setXYZ(i*2+1,b.x,b.y,b.z);A.setX(i*2,i<n?u*.15:0);A.setX(i*2+1,i<n?u*.9:0)}P.needsUpdate=A.needsUpdate=true}}

/* ---------- renderer, glow, final grading ---------- */
const QUAD=new T.PlaneGeometry(2,2),QC=new T.OrthographicCamera(-1,1,1,-1,0,1),VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(f,un)=>{const m=new T.Mesh(QUAD,new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false}));m.frustumCulled=false;const s=new T.Scene();s.add(m);s.u=un;return s};
class View{
  constructor(){const cv=this.cv=document.createElement('canvas');cv.id='f3';cv.setAttribute('aria-hidden','true');const r=this.r=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',alpha:false});if(!r.capabilities.isWebGL2)throw Error('WebGL2');r.autoClear=true;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.info.autoReset=true;this.lost=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});
    this.sc=new T.Scene();this.root=new T.Group();this.sc.add(this.root);this.cam=new T.PerspectiveCamera(30,16/9,.1,220);this.look=V3(0,1.75,0);this.q=2;this.time=0;this.ft=[];
    this.key=new T.DirectionalLight('#fff',3);this.key.castShadow=true;Object.assign(this.key.shadow.camera,{left:-5,right:5,top:4,bottom:-3,near:1,far:24});this.key.shadow.mapSize.set(2048,2048);this.key.shadow.bias=-.0006;this.key.shadow.normalBias=.018;this.key.shadow.radius=3;
    this.fill=new T.HemisphereLight('#9fc8ff','#20303a',1);this.back1=new T.DirectionalLight('#5fe3f3',2);this.back2=new T.DirectionalLight('#ff9d4d',2);this.pt=new T.PointLight('#fff',0,7,1.6);for(const l of[this.key,this.fill,this.back1,this.back2,this.pt]){l.layers.enable(1);this.root.add(l);if(l.target)this.root.add(l.target)}
    this.fx=new Quads();this.root.add(this.fx.mesh);this.tr=[new Trail,new Trail];for(const t of this.tr)this.root.add(t.mesh);this.beam=this.mkBeam();this.root.add(this.beam);
    const ht={type:T.HalfFloatType,depthBuffer:false};this.ht=ht;this.main=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:4});this.refl=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.bl=[0,1,2].map(()=>[new T.WebGLRenderTarget(8,8,ht),new T.WebGLRenderTarget(8,8,ht)]);
    const t=()=>({value:null});this.pB=pass('uniform sampler2D t;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i+=2)for(int j=-1;j<2;j+=2)c+=min(texture2D(t,u+px*vec2(i,j)).rgb,vec3(9.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.);}',{t:t(),px:{value:new T.Vector2}});
    this.pG=pass('uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:t(),d:{value:new T.Vector2}});
    this.pC=pass(`uniform sampler2D t,b0,b1,b2;uniform float ex,bl,zoom,dark,sat,time;uniform vec2 ctr;uniform vec3 lift,gain;varying vec2 u;
      vec3 aces(vec3 x){x*=.72;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec2 d=u-ctr;vec3 c;if(zoom>.002){c=vec3(0.);for(int i=0;i<8;i++){float k=1.-zoom*(float(i)+h(u+time)*.9)/8.;c+=texture2D(t,ctr+d*k).rgb;}c/=8.;}else c=texture2D(t,u).rgb;
       vec3 g=texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.4+texture2D(b2,u).rgb*.42;c+=g*bl;c*=ex*(1.-dark*smoothstep(.12,.75,length(d*vec2(1.5,1.))));c=aces(c);
       float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=c*gain+lift*(1.-c);c=mix(c,c*c*(3.-2.*c),.28);float v=length((u-.5)*vec2(1.05,1.15));c*=1.-.42*smoothstep(.42,.95,v);
       c=pow(max(c,0.),vec3(1./2.2));c+=(h(u*1.7+fract(time))-.5)*.014;gl_FragColor=vec4(c,1.);}`,{t:t(),b0:t(),b1:t(),b2:t(),ex:{value:1},bl:{value:.8},zoom:{value:0},dark:{value:0},sat:{value:1.06},time:U.time,ctr:{value:new T.Vector2(.5,.5)},lift:{value:V3()},gain:{value:V3(1,1,1)}});
    this.bodies={};this.jobs={};this.f=[null,null];this.cs={x:0,y:1.72,h:5.0,lx:0,ly:1.72,yaw:0,shake:0};this.pool=[]}
  /* bodies are sculpted in up to two workers */
  body(id,q=this.bq||1.2){if(this.jobs[id])return this.jobs[id];return this.jobs[id]=new Promise((ok,no)=>{let w=null;const fin=d=>{if(w)w.terminate();if(d.err)return no(Error(d.err));this.bodies[id]=d;ok(d)};try{w=new Worker(this.base+'body.js');w.onmessage=e=>fin(e.data);w.onerror=()=>{w.terminate();w=null;this.slow(id,q).then(fin,no)};w.postMessage({id,q})}catch(e){this.slow(id,q).then(fin,no)}})}
  slow(id,q){return new Promise((ok,no)=>{const go=()=>setTimeout(()=>{try{ok(FBODY.sculpt(id,q))}catch(e){no(e)}},30);if(window.FBODY)return go();const s=document.createElement('script');s.src=this.base+'body.js';s.onload=go;s.onerror=no;document.head.appendChild(s)})}
  size(w,h){const dpr=Math.min(devicePixelRatio||1,[.8,1,1.5][this.q]),W=Math.max(2,Math.round(w*dpr)),H=Math.max(2,Math.round(h*dpr)),k=W+'x'+H+'q'+this.q;if(k===this.sz)return;this.sz=k;this.r.setPixelRatio(1);this.r.setSize(W,H,false);this.main.samples=[0,2,4][this.q];this.main.dispose();this.main.setSize(W,H);this.refl.setSize(W>>1,H>>1);this.bl.forEach((p,i)=>p.forEach(t=>t.setSize(Math.max(2,W>>(i+2)),Math.max(2,H>>(i+2)))));this.W=W;this.H=H;this.cam.aspect=W/H;const sm=this.q?2048:1024;if(this.key.shadow.mapSize.x!==sm){this.key.shadow.mapSize.set(sm,sm);if(this.key.shadow.map){this.key.shadow.map.dispose();this.key.shadow.map=null}}}
  blit(p,to){this.r.setRenderTarget(to);this.r.render(p,QC)}
  render(){const r=this.r,c=this.cam,A=this.arena;r.info.reset&&r.info.reset();
    if(this.q&&A&&A.floor){this.root.scale.y=-1;this.fx.mesh.layers.enable(1);A.floor.visible=false;c.layers.set(1);const bg=this.sc.background;this.sc.background=null;r.setClearColor(A.fogC,1);r.shadowMap.autoUpdate=false;this.root.updateMatrixWorld(true);r.setRenderTarget(this.refl);r.clear();r.render(this.sc,c);r.shadowMap.autoUpdate=true;this.root.scale.y=1;A.floor.visible=true;c.layers.set(0);this.sc.background=bg;this.root.updateMatrixWorld(true);A.refl.value=this.refl.texture;A.reflOn.value=1}else if(A&&A.reflOn)A.reflOn.value=0;
    if(A&&A.res)A.res.value.set(this.W,this.H);r.setRenderTarget(this.main);r.render(this.sc,c);
    let src=this.main.texture;this.pB.u.t.value=src;this.pB.u.px.value.set(1.5/this.W,1.5/this.H);this.blit(this.pB,this.bl[0][0]);for(let i=0;i<3;i++){const[a,b]=this.bl[i];if(i){this.pG.u.t.value=this.bl[i-1][0].texture;this.pG.u.d.value.set(1/a.width,0);this.blit(this.pG,a)}for(let k=0;k<(i?2:1);k++){this.pG.u.t.value=a.texture;this.pG.u.d.value.set(1.2/a.width,0);this.blit(this.pG,b);this.pG.u.t.value=b.texture;this.pG.u.d.value.set(0,1.2/a.height);this.blit(this.pG,a)}this.pC.u['b'+i].value=a.texture}
    this.pC.u.t.value=src;this.blit(this.pC,null)}
  mkBeam(){const m=new T.Mesh(new T.CylinderGeometry(1,1,1,32,1,true).rotateZ(Math.PI/2).translate(.5,0,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:lin('#fff')},time:U.time,a:{value:1}},vertexShader:'varying vec3 p;varying vec3 n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader:`uniform vec3 c;uniform float time,a;varying vec3 p,n,v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
     void main(){float f=abs(dot(normalize(n),normalize(v)));float t=atan(p.z,p.y);float s=ns(vec2(p.x*9.-time*26.,t*2.5))*.6+ns(vec2(p.x*22.-time*44.,t*5.))*.4;float k=pow(f,1.6)*(.45+s*.9);vec3 o=mix(c*1.7,vec3(1.9),pow(f,7.))*k;gl_FragColor=vec4(o*a,1.);}`}));m.visible=false;m.renderOrder=6;m.frustumCulled=false;return m}

  /* ---------- a new fight ---------- */
  setArena(k){if(this.ak===k)return;if(this.arena){this.arena.group.removeFromParent();this.arena.dispose()}this.ak=k;const A=this.arena=FSTAGE.build(k,this);this.root.add(A.group);this.sc.fog=A.fog;this.sc.background=A.bg||A.fogC;this.sc.environment=A.env;const L=A.light;this.key.color.set(L.key[0]);this.key.intensity=L.key[1];this.kd=V3(...L.key[2]);this.fill.color.set(L.sky);this.fill.groundColor.set(L.ground);this.fill.intensity=L.hemi;this.back1.color.set(L.b1[0]);this.back1.intensity=L.b1[1];this.back2.color.set(L.b2[0]);this.back2.intensity=L.b2[1];U.rimA.value.set(L.b1[0]).multiplyScalar(L.rim||1);U.rimB.value.set(L.b2[0]).multiplyScalar(L.rim||1);const C=this.pC.u;C.ex.value=A.ex||1;C.bl.value=A.bloom===undefined?.8:A.bloom;C.lift.value.set(...(A.lift||[0,0,0]));C.gain.value.set(...(A.gain||[1,1,1]));C.sat.value=A.sat||1.06}
  setFighter(i,id){const o=this.f[i];if(o&&o.b.id===id&&o===this.f[i]){return o}if(o)o.remove();const b=this.bodies[id];if(!b)return null;const f=this.f[i]=new Fighter(b);f.add(this.root);return f}
  ready(s){return!!(this.bodies[s.f[0].d.id]&&this.bodies[s.f[1].d.id]&&(s.k!==3||this.bodies.horse))}
  prepare(s){const k=s.k,a=this.body(s.f[0].d.id),b=this.body(s.f[1].d.id);return Promise.all([a,b,s.k===3?this.body('horse',1):0]).then(()=>{if(s.k===k)this.setArena(k)})}

  /* ---------- effects from events of the fight ---------- */
  hit(e,s){const fx=this.fx,x=(e.x-700)*PX,y=Math.max(.1,(455-e.y)*PX),z=.32,big=e.r>40,c=lin(e.c==='#fff'?'#ffb45a':'#ff8a2e'),w=lin('#fff2d0');const q=big?1.1:.75,B=(this.arena.fx||.62)*.72;w.multiplyScalar(B);c.multiplyScalar(B);
    fx.spawn({x,y,z,k:1,c:w.clone().multiplyScalar(1.7),s0:.35*q,s1:.95*q,l:.2,r:R()*6});fx.spawn({x,y,z,k:1,c:c.clone().multiplyScalar(2),s0:.5*q,s1:1.3*q,l:.26,r:R()*6});fx.spawn({x,y,z,k:0,c:c.clone().multiplyScalar(1.2),s0:.9*q,s1:.5*q,l:.3});fx.spawn({x,y,z,k:2,c:c.clone().multiplyScalar(1.1),s0:.12,s1:1.05*q,l:.3,a:.8});
    for(let i=0;i<(calm?6:big?30:16);i++){const a=R()*6.28,v=(2+R()*6)*q;fx.spawn({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v+1.2,vz:(R()-.3)*2,g:9,dr:.95,c:(i%3?c:w).clone().multiplyScalar(2.2),s0:.035,s1:.008,l:.25+R()*.4,stretch:.02,bounce:1})}
    this.pt.position.set(x,y,.9);this.pt.color.copy(c);this.pl=(big?11:6)*B*1.5;this.cs.shake=Math.max(this.cs.shake,big?.09:.035)}
  guard(e){const fx=this.fx,x=(e.x-700)*PX,y=Math.max(.1,(455-e.y)*PX),z=.35,p=e.perfect,c=lin(p?'#ffe27a':'#6fd8ff');fx.spawn({x,y,z,k:2,c:c.clone().multiplyScalar(1.6),s0:.1,s1:p?1.3:.7,l:p?.4:.24});fx.spawn({x,y,z,k:p?1:0,c:c.clone().multiplyScalar(1.6),s0:.55,s1:p?1:.25,l:.24});for(let i=0;i<(p?22:8);i++){const a=R()*6.28,v=1.5+R()*4;fx.spawn({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:4,dr:.93,c:c.clone().multiplyScalar(1.8),s0:.03,s1:.008,l:.2+R()*.25,stretch:.018})}this.pt.position.set(x,y,.9);this.pt.color.copy(c);this.pl=p?18:8}
  dust(x,n=7,v=1){const c=this.arena.dust||lin('#7f8f98');for(let i=0;i<n;i++){const d=(i/(n-1)-.5)*2;this.fx.spawn({x:x+d*.12,y:.06,z:.15+R()*.25,vx:d*1.7*v,vy:.25+R()*.4,dr:.92,k:4,c,a:.34,s0:.08,s1:.34+R()*.16,l:.5+R()*.3,r:R()*6,vr:(R()-.5)*2,asp:.7})}if(v>1.2){this.fx.spawn({x,y:.03,z:0,k:2,flat:1,c:c.clone().multiplyScalar(1.6),a:.5,s0:.2,s1:1.7,l:.4})}}

  /* ---------- one picture ---------- */
  frame(s,g,dt,w,h){if(this.lost)return false;const t0=performance.now();this.size(w,h);dt=clamp(dt,0,.05);const frozen=s.stop>0&&!s.flash,sd=dt*(s.slow>0?.4:1)*(frozen?.12:1);this.time+=dt;U.time.value=this.time;if(this.ak!==s.k)this.setArena(s.k);
    const fx=this.fx;fx.step(sd);for(const e of s.fx)if(!e.v3){e.v3=1;if(e.k==='hit')this.hit(e,s);else if(e.k==='guard')this.guard(e);else if(e.k==='dust')this.dust((e.x-700)*PX,7,e.big?1.6:1)}
    const F=[0,1].map(i=>{const f=s.f[i],d=f.d,o=this.setFighter(i,d.id);if(!o)return null;const t=target(f,s.MV,this.time+(i?.9:0),d.id),fast=f.st==='atk'?48:f.st==='hit'||f.st==='blk'||f.st==='guard'?42:f.st==='fall'?16:f.st==='down'?18:f.st==='walk'?20:f.st==='win'||f.st==='pose'||f.st==='lose'?6:15,k=o.first?1:1-Math.exp(-sd*fast);for(let j=0;j<t.length;j++)o.cur[j]+=(t[j]-o.cur[j])*k;o.first=false;
      const jit=frozen&&f.st==='hit'&&!calm?(s.stop%2?.022:-.022):0;let y=f.y*PX;if(f.st==='air'||f.st==='atk'&&f.y>0)y-=.1;if(f.st==='fall')y=Math.max(0,y-.15);o.lx=o.lx===undefined||Math.abs(o.lx-f.x)>200?f.x:o.lx+(f.x-o.lx)*(1-Math.exp(-dt*80));o.pose(o.cur);o.place((o.lx-700)*PX+jit,Math.max(0,y),f.dir,d.big||1);for(const T of o.tails)T.step(sd,this.time);
      const u=o.mat.userData.u;u.uHit.value+=((f.st==='hit'&&f.n<4?.75:0)-u.uHit.value)*Math.min(1,dt*22);const full=f.en>=100&&s.ph==='fight',sup=f.st==='atk'&&f.mv==='super',spc=f.st==='atk'&&s.MV[f.mv].special;const tur=f.tb||f.st==='atk'&&s.MV[f.mv].ex;u.uAura.value.set(tur?'#ffc93d':d.c);u.uPow.value+=((sup?1.5:spc?(tur?1.5:.8):f.tb?.55:full?.42+Math.sin(this.time*5)*.12:0)-u.uPow.value)*Math.min(1,dt*9);
      /* trail and energy */
      const L=f.st==='atk'&&LIMB[f.mv],m=L&&s.MV[f.mv],on=L&&f.n>=m.s-2&&f.n<=m.s+m.a+3;if(on&&sd>0){const foot=L[0]==='f',b=foot?o.at(L,.13,0,0):o.at(L,0,-.07,L==='handR'?.07:-.07),a=foot?o.at('shin'+L.slice(-1),0,-.2,0):o.at('fore'+L.slice(-1),0,-.08,0);this.tr[i].push(a,b,lin(d.c))}this.tr[i].step(on);
      if((full||sup||spc)&&sd>0&&R()<dt*(sup?160:full?22:60)){const b=o.at(['hips','chest','handL','handR','footL','footR'][R()*6|0]);fx.spawn({x:b.x+(R()-.5)*.4,y:b.y+(R()-.5)*.3,z:b.z+(R()-.5)*.3,vy:1+R()*1.6,c:lin(d.c).multiplyScalar(1.8),s0:.03,s1:.004,l:.5+R()*.3,stretch:.03})}
      return o});
    /* charging, beam, shots */
    this.beam.visible=false;for(const i of[0,1]){const f=s.f[i],o=F[i];if(!o)continue;const c=lin(f.d.c);if(f.st==='atk'&&(f.mv==='super'||f.mv==='shot'||f.mv==='shotX')){const m=s.MV[f.mv],n=f.n,p=o.at('handL').lerp(o.at('handR'),.5);if(n<m.s){const k=n/m.s,z=f.mv==='super'?1:.45;fx.put(p.x,p.y,p.z+.1,.75*k*z,.75*k*z,0,c,1,0);fx.put(p.x,p.y,p.z+.12,.3*k*z,.3*k*z,0,lin('#fff').multiplyScalar(2),1,0);fx.put(p.x,p.y,p.z+.1,1.1*k*z,1.1*k*z,this.time*7,c,.8,5,.3);if(s.flash||f.mv==='super')for(let j=0;j<2;j++){const a=R()*6.28,r=1+R()*.8;fx.spawn({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,z:p.z,vx:-Math.cos(a)*r*3.2,vy:-Math.sin(a)*r*3.2,c:c.clone().multiplyScalar(2),s0:.03,s1:.02,l:.28,stretch:.03,fadeIn:1})}this.pt.position.set(p.x,p.y,.9);this.pt.color.copy(c);this.pl=Math.max(this.pl||0,10*k*z)}
        else if(f.mv==='super'&&n<=m.s+m.a){const q=n-m.s,h=(q<5?q/5:q>m.a-8?(m.a-q)/8:1)*(1+Math.sin(this.time*50)*.05)*.23*(f.d.big||1),x=p.x+f.dir*.12;this.beam.visible=true;this.beam.position.set(x,p.y+.04,p.z);this.beam.scale.set(f.dir*16,h,h);this.beam.material.uniforms.c.value.copy(c);fx.put(x,p.y+.04,p.z+.15,h*3.4,h*3.4,this.time*9,c,1,5,.2);fx.put(x,p.y+.04,p.z+.16,h*2.2,h*2.2,this.time*3,lin('#fff'),.6,0);const e=s.f[1-i],ex=(e.x-700)*PX-f.dir*.2;if(e.st==='hit'||e.st==='blk'||e.st==='fall'){fx.put(ex,p.y,.4,h*4.4,h*4.4,this.time*11,lin('#fff'),.4,1,this.time*3);fx.put(ex,p.y,.38,h*3.6,h*3.6,0,c,.5,0)}for(let j=0;j<3;j++)fx.spawn({x:x+f.dir*R()*5,y:p.y+(R()-.5)*h*2,z:p.z+(R()-.3)*.5,vx:f.dir*(9+R()*6),vy:(R()-.5)*2,c:c.clone().multiplyScalar(2),s0:.04,s1:.01,l:.3,stretch:.03});this.pt.position.set(x+f.dir*1.4,p.y,1);this.pt.color.copy(c);this.pl=9;if(!calm)this.cs.shake=Math.max(this.cs.shake,.035)}}}
    for(const p of s.shots){const x=(p.x-700)*PX,y=p.y*PX,c=lin(p.o.d.c),d=Math.sign(p.v),W=lin('#fff').multiplyScalar(2.2),e=p.ex?1.45:1;if(p.ex)fx.put(x,y,.14,.95,.95,-this.time*9*d,lin('#ffc93d').multiplyScalar(1.4),.9,5,.2);fx.put(x,y,.15,.62*e,.62*e,0,c,1,0);fx.put(x,y,.16,.52*e,.52*e,this.time*12*d,c.clone().multiplyScalar(1.6),1,5,.4);fx.put(x,y,.17,.24,.24,0,W,1,0);fx.put(x-d*.42,y,.14,.6,.2,0,c,.9,3);fx.put(x,.03,0,.9,.4,0,c,.45,0,0,1);if(sd>0)for(let j=0;j<2;j++)fx.spawn({x:x-d*.1,y:y+(R()-.5)*.24,z:.15,vx:-d*(1+R()*2)+p.v*.2,vy:(R()-.5)*1.2,c:c.clone().multiplyScalar(1.8),s0:.05,s1:.008,l:.35,k:0});this.pt.position.set(x,y,.9);this.pt.color.copy(c);this.pl=Math.max(this.pl||0,11)}
    this.pt.intensity=this.pl||0;this.pl=(this.pl||0)*Math.exp(-dt*11);
    if(this.arena.step)this.arena.step(this.time,sd,this,s);fx.flush();this.camera(s,dt,F);
    const mx=this.look.x;this.key.position.set(mx+this.kd.x*9,this.kd.y*9,this.kd.z*9);this.key.target.position.set(mx,.9,0);this.back1.position.set(mx-6,4.2,-5.5);this.back1.target.position.set(mx,1.1,0);this.back2.position.set(mx+6,4.2,-5.5);this.back2.target.position.set(mx,1.1,0);
    this.render();this.pace(dt,performance.now()-t0);return true}
  pace(dt){if(this.fixed||document.hidden||dt<=0)return;this.ft.push(dt);if(this.ft.length<100)return;const a=[...this.ft].sort((x,y)=>x-y)[60];this.ft=[];if(a>.027&&this.q>0){this.q--;this.sz='';this.onq&&this.onq(this.q)}}
  camera(s,dt,F){const c=this.cs,cam=this.cam,[a,b]=s.f,A=(a.x-700)*PX,B=(b.x-700)*PX,dist=Math.abs(A-B),as=this.W/this.H;let H=clamp((dist+2.2)/as,3.05,4.9),x=(A+B)/2,y=0,yaw=0,rise=0,sp=6;
    {const top=Math.max(a.y*(a.st==='down'?0:1),b.y)*PX+1.98*Math.max(a.d.big||1,b.d.big||1);const k=s.deck||0;H=k?Math.max(H,Math.min(6.4,top/(.85-k)),s.tr?5:0):Math.max(H,Math.min(6.2,(top+.42)/.86));y=H/2-(k?H*k:.42)}if(a.y>40||b.y>40)sp=9;
    const V2=this.pC.u;let zoom=0,dark=0;
    if(s.ph==='pick'){H=4.2;yaw=Math.sin(this.time*.12)*.16;y=1.7;sp=2}
    if(s.ph==='intro'&&!calm){const u=clamp(s.pt/95,0,1),e=1-Math.pow(1-u,3);yaw=(1-e)*-.62;H=mix(3.3,H,e);rise=(1-e)*-.7;sp=30}
    if(s.flash&&s.by){const f=s.by,u=1;x=(f.x-700)*PX+f.dir*.25;y=1.42*(f.d.big||1);H=calm?3.4:2.15;yaw=calm?0:f.dir*.5;rise=-.25;sp=14;zoom=calm?0:.035;dark=.72}
    else if(a.st==='atk'&&a.mv==='super'||b.st==='atk'&&b.mv==='super'){sp=9;dark=.42;H=Math.max(H,4.1);yaw=calm?0:((a.mv==='super'&&a.st==='atk')?.16:-.16)}
    if(s.ph==='ko'&&!s.to&&!calm){const w=s.w>=0?s.f[s.w]:a;if(s.slow>0){H=Math.min(H,3.3);yaw=w.dir*.3;rise=-.55;sp=5;zoom=.03*(s.slow/70)}else if(s.pt>100){x=(w.x-700)*PX;H=2.9;y=1.35*(w.d.big||1);yaw=w.dir*-.34;rise=-.2;sp=2.6}}
    if(s.ph==='vs'){H=4.4;y=1.7}
    const k=this.cut||s.ph==='intro'&&s.pt<3?1:1-Math.exp(-dt*sp);this.cut=false;c.x+=(x-c.x)*k;c.y+=(y-c.y)*k;c.h+=(H-c.h)*k;c.yaw+=(yaw-c.yaw)*k;c.rise=(c.rise||0)+(rise-(c.rise||0))*k;c.zoom=(c.zoom||0)+(zoom-(c.zoom||0))*Math.min(1,dt*10);c.dark=(c.dark||0)+(dark-(c.dark||0))*Math.min(1,dt*7);
    const D=c.h/2/Math.tan(15*Math.PI/180),sh=calm?0:c.shake;c.shake*=Math.exp(-dt*12);const ox=(R()-.5)*sh,oy=(R()-.5)*sh;this.look.set(c.x+ox,c.y+oy,0);cam.position.set(c.x+ox+Math.sin(c.yaw)*D,Math.max(.35,c.y+.12+c.rise+oy),Math.cos(c.yaw)*D);cam.lookAt(this.look);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    V2.zoom.value=c.zoom;V2.dark.value=c.dark;const v=V3(x,y,0).project(cam);V2.ctr.value.set(clamp(v.x*.5+.5,.2,.8),clamp(v.y*.5+.5,.25,.75))}
  /* still picture of one fighter, for portraits (used by tools, not by the game) */
  portrait(id,pose,w,h,cam,col){return this.body(id).then(()=>{const o=new Fighter(this.bodies[id]);o.add(this.root);const vis=this.f.map(f=>f&&f.group.visible);for(const f of this.f)if(f){f.group.visible=false;for(const t of f.tails)t.mesh.visible=false}o.cur.set(POSES[pose]);o.pose(o.cur);o.place(0,0,1,1);for(let i=0;i<120;i++)for(const T of o.tails)T.step(1/60,1+i/60);this._shot={o,vis};return o})}
}
return{View,Fighter,U};
})();
