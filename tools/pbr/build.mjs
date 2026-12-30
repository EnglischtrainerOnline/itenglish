/* Baut die PBR-Texturen für Gipfelsturm: je Material drei kachelbare Bilder (512 × 512, WebP) in gateway/pbr/
     <name>_a.webp  Albedo (Grundfarbe)
     <name>_n.webp  Normal Map (x = rechts, y = oben, z = zum Betrachter)
     <name>_o.webp  R = Ambient Occlusion, G = Roughness, B = Leuchtmaske (Emission)
   Aufruf: node tools/pbr/build.mjs   (braucht das Paket "sharp")
   Die Bilder werden hier berechnet (Höhenfeld -> Normalen, Occlusion). Gescannte PBR-Sets (z. B. von ambientCG oder Poly Haven, CC0)
   können sie ersetzen: Dateien mit denselben Namen in gateway/pbr/ ablegen, mehr ist nicht nötig. */
import {createRequire} from "module";import path from "path";import {fileURLToPath} from "url";
const require=createRequire(import.meta.url);let sharp;try{sharp=require("sharp");}catch(e){sharp=require("/opt/npm-tools/node_modules/sharp");}
const OUT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../../gateway/pbr"),S=512;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],fr=x=>x-Math.floor(x),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* kachelbares Wertrauschen: fx × fy Zellen auf der Kachel */
function vnoise(seed,fx,fy=fx){const r=rng(seed),g=new Float32Array(fx*fy);for(let i=0;i<g.length;i++)g[i]=r();
  return(u,v)=>{const x=fr(u)*fx,y=fr(v)*fy,x0=Math.floor(x),y0=Math.floor(y),tx=x-x0,ty=y-y0,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),x1=(x0+1)%fx,y1=(y0+1)%fy;
    return mix(mix(g[y0*fx+x0],g[y0*fx+x1],sx),mix(g[y1*fx+x0],g[y1*fx+x1],sx),sy);};}
function fbm(seed,f,oct,fy){const ns=[];let a=1,t=0;const am=[];for(let o=0;o<oct;o++){ns.push(vnoise(seed+o*31,f<<o,(fy||f)<<o));am.push(a);t+=a;a*=.5;}
  return(u,v)=>{let s=0;for(let o=0;o<oct;o++)s+=ns[o](u,v)*am[o];return s/t;};}
/* kachelbares Zellmuster: f1 = Abstand zum nächsten Punkt, e = Abstand zur Zellgrenze, id = Zufallswert der Zelle */
function voro(seed,g){const r=rng(seed),P=[];for(let i=0;i<g*g;i++)P.push([r(),r(),r()]);
  return(u,v)=>{const x=fr(u)*g,y=fr(v)*g,cx=Math.floor(x),cy=Math.floor(y);let f1=9,f2=9,id=0;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const p=P[((cy+j+g)%g)*g+(cx+i+g)%g],dx=cx+i+p[0]-x,dy=cy+j+p[1]-y,d=Math.hypot(dx,dy);if(d<f1){f2=f1;f1=d;id=p[2];}else if(d<f2)f2=d;}
    return{f1,e:f2-f1,id};};}
const hash=(a,b,s=0)=>{let h=Math.imul(a*73856093^b*19349663^s*83492791,2654435761);return((h^h>>>15)>>>0)/4294967296;};

/* jedes Material: (u, v) -> {h: Höhe 0..1, c: [r,g,b] 0..1, r: Roughness, e: Leuchtmaske}; k = Stärke der Normal Map */
const M={};
{const a=fbm(1,5,6),b=fbm(2,3,4),c=fbm(3,32,2),d=fbm(4,8,4),V=voro(5,7);
 M.granite={k:7,f(u,v){const w=V(u+.03*b(u,v),v+.03*a(u,v)),cr=sm(0,.07,w.e),rg=1-Math.abs(b(u,v)*2-1);let h=(.5*a(u,v)+.35*rg+.15*c(u,v))*mix(.55,1,cr);
   const col=mix3([.30,.33,.39],[.60,.63,.69],d(u,v)*.7+w.id*.3).map(x=>x*mix(.6,1,cr)*(.9+.2*c(u,v)));return{h,c:col,r:.72+.2*c(u,v)};}};}
{const a=fbm(11,3,4),b=fbm(12,40,2),c=fbm(13,90,1);
 M.snow={k:8,f(u,v){const h=a(u,v)*.85+b(u,v)*.1,s=c(u,v)>.86?.06:0;return{h,c:[.90+.07*a(u,v)+s,.94+.05*a(u,v)+s,1],r:.78-s*4};}};}
{const a=fbm(21,4,3),b=fbm(22,10,3),V=voro(23,5);
 M.ice={k:6,f(u,v){const w=V(u+.02*a(u,v),v),cr=1-sm(0,.018,w.e),h=.55*(1-cl(w.f1*1.1))+.35*a(u,v)-cr*.25+w.id*.1;
   return{h,c:mix3([.50,.78,.93],[.88,.97,1],cl(a(u,v)*.7+w.id*.4)).map(x=>cl(x+cr*.25)),r:cl(.1+.22*b(u,v)+cr*.5)};}};}
{const br=vnoise(31,3,160),a=fbm(32,24,2);
 M.metal={k:5,f(u,v){const pu=fr(u*4),pv=fr(v*4),iu=Math.floor(fr(u)*4),iv=Math.floor(fr(v)*4),seam=sm(0,.035,Math.min(pu,1-pu,pv,1-pv)),bs=br(u,v);let riv=0;
   for(const[x,y]of[[.12,.12],[.88,.12],[.12,.88],[.88,.88]])riv=Math.max(riv,1-sm(.02,.05,Math.hypot(pu-x,pv-y)));
   const led=hash(iu,iv,3)<.4&&Math.abs(pv-.5)<.035&&pu>.22&&pu<.78?1:0,h=.55*seam+.3*riv+.04*bs-led*.2+.03*a(u,v),t=hash(iu,iv,1)*.08;
   return{h,c:[.30+t,.34+t,.38+t].map(x=>x*(.8+.35*bs)*mix(.45,1,seam)+riv*.12).map(x=>led?.05:x),r:cl(.28+.25*bs+(1-seam)*.35-riv*.1),e:led};}};}
{const a=fbm(41,6,5),b=fbm(42,60,2),V=voro(43,36);
 M.concrete={k:4,f(u,v){const w=V(u,v),pit=w.id>.78?1-sm(.05,.22,w.f1):0,ln=sm(0,.012,Math.abs(fr(v*4)-.5)*1)*1,g=Math.abs(fr(v*4+.5)-.5)<.008?1:0,h=.5*a(u,v)+.1*b(u,v)-pit*.35-g*.3;
   const t=.42+.16*a(u,v)+.05*b(u,v)-pit*.12-g*.1;return{h,c:[t,t*.99,t*1.06],r:.86-.1*b(u,v)};}};}
{const a=fbm(51,5,4),b=fbm(52,20,3),c=fbm(53,48,2);
 M.mossbrick={k:8,f(u,v){const row=Math.floor(fr(v)*8),uu=fr(u*4+(row%2)*.5),vv=fr(v*8),col=Math.floor(fr(u+(row%2)*.125)*4),rd=hash(col,row,7),m=sm(0,.05,Math.min(uu,1-uu)*2)*sm(0,.1,Math.min(vv,1-vv)*2),
   moss=sm(.46,.62,a(u,v)*.75+(1-m)*.22+b(u,v)*.12),h=m*(.62+.22*rd+.14*b(u,v))+(1-m)*.12*c(u,v)+moss*.1*c(u,v);
   let s=mix3([.44,.43,.39],[.66,.63,.55],rd).map(x=>x*mix(.45,1,m)*(.85+.3*c(u,v)));s=mix3(s,[.16+.1*c(u,v),.36+.14*b(u,v),.12],moss);return{h,c:s,r:.84+.1*c(u,v)};}};}
{const a=fbm(61,3,4),b=fbm(62,12,4),c=fbm(63,50,2),band=vnoise(64,1,18);
 M.sandstone={k:6,f(u,v){const vw=v+.035*a(u,v),s=band(0,vw),ln=.5+.5*Math.sin(vw*Math.PI*2*11),h=.3*s+.3*ln+.25*b(u,v)+.15*c(u,v);
   let col=s<.5?mix3([.60,.26,.17],[.82,.46,.26],s*2):mix3([.82,.46,.26],[.94,.72,.46],(s-.5)*2);col=col.map(x=>x*(.8+.3*b(u,v))*(.9+.15*ln));return{h,c:col,r:.9};}};}
{const a=fbm(71,10,4),b=fbm(72,4,2),c=fbm(73,3,3),V=voro(74,6);
 M.basalt={k:9,f(u,v){const w=V(u+.04*c(u,v),v+.04*b(u,v)),cr=1-sm(0,.07,w.e),h=(1-cr)*(.55+.3*a(u,v)+.15*w.id),t=.07+.07*a(u,v)+w.id*.04;
   return{h,c:[t*1.05+cr*.25,t+cr*.06,t+cr*.02],r:cl(.5+.35*a(u,v)),e:Math.pow(cr,1.4)*(.35+.65*b(u,v))};}};}
{const a=fbm(81,3,3),b=fbm(82,30,2),V=voro(83,11),V2=voro(84,40);
 M.coral={k:8,f(u,v){const w=V(u,v),p=V2(u,v),h=cl(1-w.f1*1.5)*.75+.15*b(u,v)-(1-sm(.05,.2,p.f1))*.2,t=cl(a(u,v)*1.3-.15+w.id*.3);
   return{h,c:mix3([.10,.46,.52],[.95,.50,.60],t).map(x=>x*(.6+.5*cl(1-w.f1*1.3))),r:.45+.2*b(u,v)};}};}
{const a=fbm(91,50,2);
 M.solar={k:3,f(u,v){const pu=fr(u*4),pv=fr(v*8),gap=sm(0,.03,Math.min(pu,1-pu))*sm(0,.06,Math.min(pv,1-pv)),bus=Math.min(Math.abs(pu-.25),Math.abs(pu-.5),Math.abs(pu-.75))<.012?1:0,fin=Math.abs(fr(pv*14)-.5)<.06?1:0,
   h=gap*(.6+bus*.15+fin*.04)+.02*a(u,v);let col=[.02+.03*pv,.05+.05*pv,.20+.12*pv];if(fin)col=col.map(x=>x+.05);if(bus)col=[.72,.75,.80];col=mix3([.55,.57,.62],col,gap);
   return{h,c:col,r:bus?.3:mix(.4,.1,gap)};}};}
{const g=vnoise(101,2,60),a=fbm(102,6,3),b=fbm(103,40,2);
 M.wood={k:5,f(u,v){const pl=Math.floor(fr(v)*4),pv=fr(v*4),uo=u+hash(pl,0,5),gr=g(uo+.05*a(u,v),v+.02*a(uo,v)),gap=sm(0,.05,Math.min(pv,1-pv)*2),j=sm(0,.01,Math.abs(fr(uo*1.0)-.5)),
   kn=1-sm(.0,.12,Math.hypot(fr(uo*2)-.5,(pv-.5)*.5)*(hash(pl,Math.floor(uo*2),9)<.35?1:9)),h=gap*j*(.6+.22*gr+.06*b(u,v)-kn*.15),t=hash(pl,1,2)*.12;
   return{h,c:mix3([.30+t,.16+t*.6,.07],[.62+t,.40+t*.6,.20],cl(gr*1.1-kn*.5)).map(x=>x*mix(.35,1,gap*j)),r:.55+.2*gr};}};}
{const r=rng(111),T=new Float32Array(S*S),P=new Float32Array(S*S),a=fbm(112,60,2),set=(A,x,y,rad,val)=>{for(let j=-rad;j<=rad;j++)for(let i=-rad;i<=rad;i++)if(i*i+j*j<=rad*rad)A[((y+j+S)%S)*S+(x+i+S)%S]=val;};
 for(let n=0;n<90;n++){let x=Math.floor(r()*32)*16,y=Math.floor(r()*32)*16,dir=Math.floor(r()*4);set(P,x,y,5,1);for(let s=0;s<3+r()*4;s++){const len=(1+Math.floor(r()*5))*16,dx=[1,0,-1,0][dir],dy=[0,1,0,-1][dir];for(let k=0;k<len;k++){x=(x+dx+S)%S;y=(y+dy+S)%S;set(T,x,y,2,1);}dir=(dir+(r()<.5?1:3))%4;}set(P,x,y,5,1);}
 M.pcb={k:5,f(u,v){const x=Math.floor(fr(u)*S),y=Math.floor(fr(v)*S),t=T[y*S+x],p=P[y*S+x],hole=p&&Math.hypot((x%16)-0,(y%16)-0)<0?1:0,h=.35+t*.25+p*.4+.03*a(u,v);
   return{h,c:p?[.92,.72,.30]:t?[.10,.50,.30]:[.03+.02*a(u,v),.27+.05*a(u,v),.16],r:p?.22:.34+.1*a(u,v),e:0};}};}
{const a=fbm(121,6,5),b=fbm(122,50,2),V=voro(123,18);
 M.soil={k:6,f(u,v){const w=V(u,v),peb=w.id>.6?cl(1-w.f1*2.2):0,h=.5*a(u,v)+.15*b(u,v)+peb*.4,t=.62+.25*a(u,v)+.1*b(u,v)-peb*.1;return{h,c:[t,t,t],r:.95-peb*.3};}};}
{const a=fbm(131,3,3),b=fbm(132,70,2);
 M.sand={k:4,f(u,v){const rp=.5+.5*Math.sin((v*18+a(u,v)*5+Math.sin(u*Math.PI*2)*.6)*Math.PI*2),h=.6*rp+.25*a(u,v)+.1*b(u,v),t=.72+.2*rp+.06*b(u,v);return{h,c:[t,t,t],r:.9};}};}
{const a=fbm(141,70,2),b=fbm(142,5,3),sc=vnoise(143,6,90);
 M.paint={k:2,f(u,v){const s=sc(u+v*.3,v)>.93?1:0,h=.5+.12*a(u,v)-s*.3,t=.93-.06*b(u,v)-s*.25;return{h,c:[t,t,t],r:cl(.26+.1*b(u,v)+s*.4)};}};}

for(const[name,m]of Object.entries(M)){
  const H=new Float32Array(S*S),A=Buffer.alloc(S*S*3),N=Buffer.alloc(S*S*3),O=Buffer.alloc(S*S*3),R=new Float32Array(S*S),E=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const p=m.f(x/S,y/S),i=y*S+x;H[i]=p.h;R[i]=p.r;E[i]=p.e||0;for(let k=0;k<3;k++)A[i*3+k]=Math.round(cl(p.c[k])*255);}
  /* Occlusion: wie viel tiefer liegt ein Punkt als seine Umgebung (zwei Weichzeichner-Durchgänge mit Umlauf) */
  const B=new Float32Array(S*S),T=new Float32Array(S*S),rad=7;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let s=0;for(let k=-rad;k<=rad;k++)s+=H[y*S+(x+k+S)%S];T[y*S+x]=s/(2*rad+1);}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let s=0;for(let k=-rad;k<=rad;k++)s+=T[((y+k+S)%S)*S+x];B[y*S+x]=s/(2*rad+1);}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,hx=(H[y*S+(x+1)%S]-H[y*S+(x-1+S)%S])*m.k,hy=(H[((y+1)%S)*S+x]-H[((y-1+S)%S)*S+x])*m.k,l=Math.hypot(hx,hy,1);
    N[i*3]=Math.round((-hx/l*.5+.5)*255);N[i*3+1]=Math.round((hy/l*.5+.5)*255);N[i*3+2]=Math.round((1/l*.5+.5)*255);
    O[i*3]=Math.round(cl(1-(B[i]-H[i])*3.2,.35,1)*255);O[i*3+1]=Math.round(cl(R[i],.04,1)*255);O[i*3+2]=Math.round(cl(E[i])*255);}
  const w=(buf,suf,q)=>sharp(buf,{raw:{width:S,height:S,channels:3}}).webp({quality:q,effort:5}).toFile(path.join(OUT,name+"_"+suf+".webp"));
  await w(A,"a",84);await w(N,"n",90);await w(O,"o",84);
}
console.log(Object.keys(M).length+" materials written to "+OUT);
