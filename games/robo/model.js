// ロボの 形と うごき（すべて オリジナル）
import * as T from '../../shared/vendor/three.module.min.js';
import {Builder,sph,cyl,cone,tor,rbox,box,paintMat} from '../kart/geo.js';
const PI=Math.PI,K='#1a2140',W='#f4f7ff',GR='#8b97b8';
const shape={volt:{w:.74,h:.62,arm:.135,leg:.15,fist:.2,head:.3},jet:{w:.62,h:.6,arm:.11,leg:.125,fist:.175,head:.27},tank:{w:.98,h:.68,arm:.18,leg:.2,fist:.26,head:.29},drill:{w:.78,h:.62,arm:.14,leg:.155,fist:.2,head:.3},koma:{w:.7,h:.6,arm:.115,leg:.13,fist:.18,head:.3},king:{w:.94,h:.7,arm:.17,leg:.185,fist:.25,head:.31}};
export function makeRobo(r){
  const q=shape[r.id],mat=paintMat.clone(),root=new T.Group(),spin=new T.Group(),hip=new T.Group();root.add(spin);spin.add(hip);const A=r.col,D=r.dark,Y=r.acc;mat.emissive=new T.Color('#ffffff');mat.emissiveIntensity=0;
  const J={spin,hip},part=(par,x,y,z,f)=>{const g=new T.Group();g.position.set(x,y,z);const b=new Builder();f(b);g.add(b.mesh(mat));par.add(g);return g;};
  // からだ
  J.tor=part(hip,0,.06,0,b=>{const h=q.h,w=q.w;b.add(rbox(w*.62,.2,.4,.08),D,[0,0,0]);
    if(r.id==='koma'){b.add(sph(20),A,[0,.36,0],[.42,.36,.36]);b.add(tor(1,.12,8,28),Y,[0,.2,0],[.46,.46,.6],[PI/2,0,0]);b.add(tor(1,.1,8,28),D,[0,.42,0],[.42,.4,.5],[PI/2,0,0]);}
    else b.add(rbox(w,h,.54,.15),A,[0,.14+h/2,0]);
    b.add(rbox(w*.52,h*.5,.1,.05),W,[0,.18+h*.52,.255]);b.add(sph(16),K,[0,.18+h*.52,.3],[.125,.125,.04]);b.add(sph(16),r.id==='koma'?'#ffe14d':'#7df3ff',[0,.18+h*.52,.325],[.085,.085,.03],[0,0,0],true);
    for(const k of [-1,1]){b.add(cyl(1,1,1,12),GR,[k*w*.44,.2+h*.68,0],[.09,.22,.09],[0,0,PI/2]);b.add(box(),D,[k*w*.36,.2+h*.16,.262],[.1,.04,.02]);}
    b.add(rbox(w*.6,h*.6,.2,.07),D,[0,.18+h*.5,-.32]);
    if(r.id==='volt'){b.add(box(),Y,[.05,.74,.31],[.06,.02,.02]);for(const k of [-1,1])b.add(cone(4),Y,[k*.24,.9,-.32],[.07,.34,.07],[-.3,0,k*-.25]);}
    if(r.id==='jet')for(const k of [-1,1]){b.add(rbox(.66,.2,.05,.02),A,[k*.5,.66,-.4],1,[0,k*.35,k*.5]);b.add(rbox(.2,.21,.06,.02),Y,[k*.76,.8,-.48],1,[0,k*.35,k*.5]);b.add(cyl(.8,1,1,14),GR,[k*.17,.3,-.46],[.11,.3,.11]);b.add(cone(12),'#ff9a2e',[k*.17,.08,-.46],[.085,.2,.085],[PI,0,0],true);}
    if(r.id==='tank'){for(const k of [-1,1])b.add(cyl(1,1,1,12),K,[k*.24,.94,-.34],[.06,.34,.06]);b.add(box(),K,[0,.24,.275],[.8,.07,.02]);for(let i=0;i<5;i++)b.add(box(),A,[-.32+i*.16,.24,.29],[.05,.08,.012],[0,0,-.5]);}
    if(r.id==='drill')b.add(cone(16),Y,[0,.45,-.52],[.17,.32,.17],[-PI/2,0,0]);
    if(r.id==='king'){for(const k of [-1,1])b.add(rbox(.34,.95,.05,.02),'#b8202f',[k*.2,.2,-.47],1,[.16,0,k*.1]);b.add(tor(1,.1,8,24),Y,[0,.18+h*.52,.3],[.17,.17,.2]);b.add(rbox(w+.02,.09,.56,.03),Y,[0,.2,0]);}});
  // あたま：黒い画面に 光る目
  const hy=.14+q.h+(r.id==='koma'?.0:.06);J.head=part(J.tor,0,hy,0,b=>{const s=q.head;b.add(cyl(1,1,1,12),GR,[0,.02,0],[.1,.12,.1]);
    if(r.id==='koma'){b.add(sph(20),A,[0,.3,0],[.34,.28,.32]);b.add(cone(18),Y,[0,.66,0],[.1,.22,.1]);b.add(cyl(1,1,1,20),Y,[0,.52,0],[.2,.06,.2]);}
    else if(r.id==='tank')b.add(rbox(s*2.3,s*1.45,.56,.12),A,[0,.28,0]);else b.add(rbox(s*2.1,s*1.75,.54,r.id==='jet'?.1:.17),A,[0,.31,0]);
    b.add(rbox(s*1.72,s*1,.12,.055),K,[0,.31,.25]);
    for(const k of [-1,1])b.add(cyl(1,1,1,14),D,[k*s*1.08,.31,0],[.11,.09,.11],[0,0,PI/2]);
    if(r.id==='volt'){b.add(cyl(1,1,1,8),GR,[0,.64,0],[.025,.16,.025]);b.add(sph(12),Y,[0,.74,0],.075,[0,0,0],true);b.add(rbox(.12,.07,.5,.02),Y,[0,.59,0]);}
    if(r.id==='jet'){b.add(rbox(.07,.26,.44,.03),Y,[0,.62,-.08],1,[-.25,0,0]);for(const k of [-1,1])b.add(rbox(.05,.2,.24,.02),D,[k*.33,.44,-.1],1,[-.4,0,k*-.3]);}
    if(r.id==='tank'){b.add(cyl(1,1,1,18),D,[0,.53,0],[.2,.1,.2]);for(const k of [-1,1])b.add(sph(12),'#ff7a3d',[k*.24,.55,.05],.065,[0,0,0],true);}
    if(r.id==='drill'){b.add(sph(18),Y,[0,.5,0],[.36,.18,.34]);b.add(cone(16),GR,[0,.78,0],[.12,.3,.12]);b.add(rbox(.76,.05,.62,.02),Y,[0,.5,.04]);}
    if(r.id==='king'){b.add(cyl(1,.9,1,20),Y,[0,.63,0],[.27,.12,.27]);for(let i=0;i<7;i++){const a=i/7*PI*2;b.add(cone(4),Y,[Math.sin(a)*.23,.77,Math.cos(a)*.23],[.07,.2,.07]);b.add(sph(8),i%2?'#ff5a7a':'#7df3ff',[Math.sin(a)*.24,.63,Math.cos(a)*.24],.04,[0,0,0],true);}}});
  const eyeM=new T.MeshBasicMaterial({color:r.boss?'#ff6a5e':'#8ff6ff',toneMapped:false}),eg=new T.SphereGeometry(1,14,10);J.eyes=[-1,1].map(k=>{const m=new T.Mesh(eg,eyeM);m.position.set(k*q.head*.42,.31,.315);m.scale.set(.05,.085,.02);J.head.add(m);return m;});
  if(r.boss)J.eyes.forEach((e,i)=>e.rotation.z=(i?1:-1)*-.5);
  // うで（右手＝-x）
  const sy=.1+q.h*.86,sx=q.w/2+q.arm+.03;
  const arm=k=>{const u=part(J.tor,k*sx,sy,0,b=>{b.add(sph(16),r.id==='tank'||r.id==='king'?D:A,[0,.02,0],[q.arm*1.65,q.arm*1.6,q.arm*1.75]);if(r.id==='tank'||r.id==='king')b.add(rbox(q.arm*3.1,.12,.46,.05),r.boss?Y:A,[k*.03,.16,0]);if(r.id==='volt')b.add(cone(4),Y,[k*.14,.18,0],[.07,.2,.07],[0,0,k*-.7]);b.add(cyl(1,1,1,12),GR,[0,-.17,0],[q.arm*.68,.28,q.arm*.68]);});
    const f=part(u,0,-.32,0,b=>{b.add(sph(12),D,[0,0,0],q.arm*.85);b.add(rbox(q.arm*2,.3,q.arm*2,.05),A,[0,-.17,0]);b.add(rbox(q.arm*2.12,.06,q.arm*2.12,.02),Y,[0,-.27,0]);
      if(r.id==='drill'&&k<0)return;b.add(rbox(q.fist*1.7,q.fist*1.6,q.fist*1.75,.07),D,[0,-.32-q.fist*.55,0]);for(let i=0;i<3;i++)b.add(rbox(q.fist*.5,q.fist*.5,q.fist*.4,.03),W,[(i-1)*q.fist*.52,-.32-q.fist*1.2,q.fist*.35]);});
    if(r.id==='drill'&&k<0){J.drill=part(f,0,-.34,0,b=>{b.add(cyl(1,1,1,16),D,[0,0,0],[.2,.1,.2]);b.add(cone(16),Y,[0,-.3,0],[.19,.52,.19],[PI,0,0]);for(let i=0;i<4;i++)b.add(tor(1,.16,6,18,PI*1.6),i%2?GR:'#ffffff',[0,-.1-i*.11,0],[.175-i*.042,.175-i*.042,.12],[PI/2+.18,0,i*1.4]);});}
    return[u,f];};
  [J.aL,J.eL]=arm(1);[J.aR,J.eR]=arm(-1);
  const leg=k=>{const u=part(hip,k*Math.max(.17,q.w*.25),-.02,0,b=>{b.add(sph(12),D,[0,0,0],q.leg*1.05);b.add(cyl(1,1,1,12),GR,[0,-.17,0],[q.leg*.66,.3,q.leg*.66]);});
    const f=part(u,0,-.32,0,b=>{b.add(sph(12),Y,[0,0,.03],q.leg*.85);b.add(rbox(q.leg*2,.3,q.leg*2.05,.05),A,[0,-.17,0]);b.add(rbox(q.leg*2.35,.15,.42,.05),D,[0,-.34,.07]);b.add(rbox(q.leg*2.35,.08,.14,.03),W,[0,-.32,.25]);});return[u,f];};
  [J.lL,J.kL]=leg(1);[J.lR,J.kR]=leg(-1);
  root.scale.setScalar(r.boss?1.28:1);return{r,root,J,mat,eyeM,c:{},ph:0,bl:2,lean:0};}
// ---- ポーズ ----
const BASE={y:0,tx:.08,ty:0,tz:0,hx:0,hy:0,aLx:-.75,aLz:.12,eL:-1.35,aRx:-.5,aRz:-.12,eR:-1.55,lLx:-.3,kL:.35,lRx:.25,kR:.35,lz:.08,rx:0,ry:0,rz:0,oy:0};
const wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a;},ez=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function pose(v,f,dt,tm,mood){
  const p={...BASE},sp=Math.hypot(f.vx,f.vz),b=Math.sin(tm*5+(f.x0||0));let sharp=20;p.y=b*.018;p.aLx+=b*.05;p.aRx-=b*.05;
  const mvz=sp>.01?Math.cos(Math.atan2(f.vx,f.vz)-f.dir):0,mvx=sp>.01?Math.sin(Math.atan2(f.vx,f.vz)-f.dir):0;
  if(mood==='show'){Object.assign(p,{tx:0,aLx:-.15,aLz:.22+b*.04,eL:-.35,aRx:-.15,aRz:-.22-b*.04,eR:-.35,lLx:-.04,kL:.06,lRx:.04,kR:.06});}
  else if(mood==='win'){const j=Math.abs(Math.sin(tm*6));Object.assign(p,{y:j*.3,tx:-.1,aLx:-2.9,aLz:.4,eL:-.2,aRx:-2.9,aRz:-.4,eR:-.2,lLx:-.5*j,kL:.9*j,lRx:-.3*j,kR:.6*j,hx:-.15});}
  else if(f.st==='free'){
    if(f.y>.02){Object.assign(p,{lLx:-1,kL:1.5,lRx:-.4,kR:1.2,aLx:-1.6,aLz:.6,aRx:-1.2,aRz:-.6,tx:.2});}
    else if(f.guard){Object.assign(p,{y:-.08,tx:.18,aLx:-1.35,aLz:-.38,eL:-1.45,aRx:-1.35,aRz:.38,eR:-1.45,lLx:-.45,kL:.6,lRx:.35,kR:.5,hx:.15});}
    else if(sp>.5){const w=f.walk*4.3,a=Math.min(1,sp/3.5);v.ph=w;p.lLx=Math.sin(w)*.75*a*(Math.abs(mvz)>.3?Math.sign(mvz):.7);p.lRx=-p.lLx;p.kL=Math.max(0,Math.cos(w))*1.1*a+.15;p.kR=Math.max(0,-Math.cos(w))*1.1*a+.15;p.y=Math.abs(Math.cos(w))*.05;p.tx=.08+mvz*.2*a;p.tz=-mvx*.16*a;p.aLx=-.75-Math.sin(w)*.35*a;p.aRx=-.5+Math.sin(w)*.35*a;}
  }else if(f.st==='atk'){const m=f.mv,t=f.t,a=m.a,wind=t<a?ez(t/a):1,ex=t<a?-.5*wind+(t>a-4?(t-a+4)/4*1.5:0):t<=m.b+2?1:1-ez((t-m.b-2)/(m.dur-m.b-2));sharp=38;
    if(f.k==='p1'){p.ty=.35-ex*.75;p.aLx=-1.55*Math.max(ex,0)-.5;p.eL=-1.6+1.6*Math.max(ex,0);p.aLz=0;p.tx=.12+ex*.18;p.lLx=-.6;p.kL=.6;p.lRx=.5;}
    if(f.k==='p2'){p.ty=-.35+ex*.95;p.aRx=-1.55*Math.max(ex,0)-.5;p.eR=-1.6+1.6*Math.max(ex,0);p.aRz=0;p.tx=.12+ex*.2;p.lLx=-.6;p.kL=.6;p.lRx=.5;}
    if(f.k==='p3'){p.ty=-.6+ex*1.3;p.aRx=ex>0?-.6-ex*2:.9;p.eR=ex>0?-.5:-1.4;p.y=ex>0?ex*.22:-.2;p.tx=ex>0?-.18:.4;p.kL=ex>0?.2:.9;p.kR=p.kL;p.lLx=ex>0?-.1:-.6;p.hx=-.2;}
    if(f.k==='kick'){const e=Math.max(ex,0);p.lRx=ex<0?.6:-1.65*e;p.kR=ex<0?1.5:.05+(1-e)*.6;p.tx=-.35*e;p.ty=.5*e;p.lLx=.12;p.kL=.12;p.aLx=-.4;p.aLz=.9*e;p.aRz=-.9*e;p.eL=p.eR=-.8;}
    if(f.k==='air'){p.lRx=-1.35;p.kR=0;p.lLx=-.5;p.kL=1.7;p.tx=-.25;p.rx=.35;p.aLz=.8;p.aRz=-.8;}}
  else if(f.st==='sp'){const t=f.t,k=f.k;sharp=30;
    if(k==='beam'){const c=t<30;Object.assign(p,c?{y:-.12,tx:.25,aLx:.5,aLz:.5,eL:-1.7,aRx:.5,aRz:-.5,eR:-1.7,lLx:-.6,kL:.8,lRx:.4,kR:.7}:{tx:-.05,aLx:-1.5,aLz:-.18,eL:-.05,aRx:-1.5,aRz:.18,eR:-.05,lLx:-.55,kL:.5,lRx:.55,kR:.2,y:-.06});}
    if(k==='dash')Object.assign(p,t<20?{y:-.2,tx:.6,aLx:.9,aRx:.9,eL:-.6,eR:-.6,lLx:-.9,kL:1.1,lRx:.5,kR:.9}:{oy:.25,rx:1.15,tx:.1,hx:-.8,aLx:.7,aRx:-2.9,aRz:.1,eL:-.1,eR:0,lLx:.1,kL:.15,lRx:.1,kR:.3});
    if(k==='quake')Object.assign(p,f.y>.05?{aLx:-2.9,aRx:-2.9,aLz:-.2,aRz:.2,eL:-.3,eR:-.3,lLx:-1.2,kL:1.7,lRx:-1.2,kR:1.7,tx:-.2}:t<14?{y:-.25,tx:.5,lLx:-1,kL:1.5,lRx:-1,kR:1.5}:{y:-.22,tx:.85,aLx:-1.5,aRx:-1.5,aLz:-.15,aRz:.15,eL:0,eR:0,lLx:-1,kL:1.4,lRx:-.9,kR:1.4});
    if(k==='drill')Object.assign(p,t<18?{y:-.15,tx:.3,ty:-.7,aRx:.7,eR:-1.6,lLx:-.8,kL:.9,lRx:.5}:{oy:.15,rx:.5,ty:.6,tx:.15,aRx:-1.7,aRz:.1,eR:0,aLx:.8,eL:-.5,lLx:-.7,kL:.8,lRx:.6,kR:.5,hx:-.3});
    if(k==='spin')Object.assign(p,t<12||t>82?{tx:.1,ty:-.9,aLz:1.1,aRz:-1.1,eL:-.2,eR:-.2,aLx:0,aRx:0}:{oy:.12,aLx:0,aRx:0,aLz:1.5,aRz:-1.5,eL:0,eR:0,lLx:0,kL:.1,lRx:0,kR:.1,tx:0,lz:0});}
  else if(f.st==='hurt'||f.st==='brk'){Object.assign(p,{tx:-.45,hx:-.35,aLx:.4,aLz:.6,aRx:.3,aRz:-.6,eL:-.7,eR:-.7,lLx:-.4,kL:.5,lRx:.1,kR:.5});if(f.st==='brk'){p.tx=.35+Math.sin(tm*9)*.08;p.tz=Math.sin(tm*7)*.2;p.hx=.4;p.aLx=p.aRx=-.1;p.y=-.12;}}
  else if(f.st==='down'){const up=f.hp>0?ez((f.t-42)/16):0;Object.assign(p,{rx:-1.5*(1-up),oy:.24*(1-up),tx:-.1,aLx:-.5,aLz:1,aRx:-.5,aRz:-1,eL:-.3,eR:-.3,lLx:-.35-up*.5,kL:.5+up*.5,lRx:-.1,kR:.35+up*.4});sharp=16;}
  const k=1-Math.exp(-dt*sharp),c=v.c;for(const n in p)c[n]=c[n]===undefined?p[n]:c[n]+(p[n]-c[n])*k;
  const J=v.J;J.hip.position.y=.79+c.y;J.spin.position.y=c.oy;v.sy=f.st==='sp'&&f.k==='spin'&&f.t>=12&&f.t<82?(v.sy||0)+dt*19:wrap(v.sy||0)*Math.exp(-dt*10);J.spin.rotation.set(c.rx,v.sy,c.rz);
  J.tor.rotation.set(c.tx,c.ty,c.tz);J.head.rotation.set(c.hx,-c.ty*.7,-c.tz*.6);J.aL.rotation.set(c.aLx,0,c.aLz);J.aR.rotation.set(c.aRx,0,c.aRz);J.eL.rotation.x=c.eL;J.eR.rotation.x=c.eR;J.lL.rotation.set(c.lLx,0,c.lz);J.lR.rotation.set(c.lRx,0,-c.lz);J.kL.rotation.x=c.kL;J.kR.rotation.x=c.kR;
  if(J.drill)J.drill.rotation.y+=dt*(f.st==='sp'?40:f.st==='atk'?16:1.5);
  v.bl-=dt;if(v.bl<-.12)v.bl=1.5+Math.random()*3;const hurt=f.st==='hurt'||f.st==='down'||f.st==='brk',e=hurt?.02:mood==='win'?.045:v.bl<0?.012:.085;J.eyes.forEach((m,i)=>{m.scale.y+=(e-m.scale.y)*Math.min(1,dt*30);m.scale.x=hurt?.075:.05;if(!v.r.boss)m.rotation.z=hurt?(i?.5:-.5):f.st==='atk'||f.st==='sp'?(i?-.4:.4)*-1:0;});
}
