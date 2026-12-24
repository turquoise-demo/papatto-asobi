// ボウリングの 物理（画面に関係しない計算だけ・単位はメートル）
// ピン＝たまを たてに つないだ形＋底のふち8点。ボール＝たま。z が大きいほど おく。
export const LANE=1.05,GUT=.24,FOUL=0,HEAD=13,DECK=HEAD+1.0,PIT=DECK+.75,BR=.108,H=1/480;
export const SPOT=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)SPOT.push([(i-r/2)*.3048,HEAD+r*.264]);
const CY=.147,PS=[[.058,.05],[.114,.0605],[.166,.053],[.215,.036],[.265,.027],[.345,.034]].map(([y,r])=>[y-CY,r]),RING=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*.029,Math.sin(i*Math.PI/4)*.029]);
const PM=1.55,PA=1/.0165,PB=1/.0017,BM=6.2;
const floorY=(x,z)=>z>DECK+.02?-.42:Math.abs(x)<=LANE/2?0:-.1;
export class Alley{
  constructor(){this.onHit=null;this.bumper=false;this.pins=SPOT.map((_,i)=>this.pin(i));this.ball=null;this.t=0;}
  pin(i){return{i,p:[SPOT[i][0],CY,SPOT[i][1]],v:[0,0,0],w:[0,0,0],q:[0,0,0,1],u:[0,1,0],on:true,awake:false,rest:0,im:1/PM,a:PA,b:PB};}
  rack(keep){this.pins=SPOT.map((_,i)=>{const n=this.pin(i);n.on=!keep||keep[i];return n;});this.ball=null;this.t=0;}
  // x：いち　ang：むき（ラジアン・+で 画面の ひだり）　sp：はやさ　hook：まがり（-1〜1）
  roll(x,ang,sp,hook=0){this.ball={p:[x,BR,FOUL],v:[Math.sin(ang)*sp,0,Math.cos(ang)*sp],w:[0,0,0],u:[0,1,0],im:1/BM,a:0,b:0,hook,gut:false,hit:false,ball:true};this.t=0;}
  step(){
    const b=this.ball,C=[];this.t+=H;
    if(b){if(b.p[2]>4.5&&b.p[2]<HEAD&&!b.gut)b.v[0]+=b.hook*.62*H;b.v[1]-=9.81*H;const L=LANE/2;
      if(this.bumper&&!b.gut&&Math.abs(b.p[0])>L-BR*.5&&b.p[2]<HEAD-.35&&b.p[0]*b.v[0]>0){b.v[0]*=-.75;b.hook*=.3;this.onHit&&this.onHit('bump',1);}
      if(!b.gut&&Math.abs(b.p[0])>L&&b.p[2]<DECK&&!this.bumper){b.gut=true;this.onHit&&this.onHit('gut',1);}
      if(b.gut&&b.p[2]<DECK){const gx=Math.sign(b.p[0])*(L+GUT/2);b.v[0]=(gx-b.p[0])*9;}
      const fy=b.gut&&b.p[2]<DECK?-.1:floorY(b.p[0],b.p[2]);if(b.p[1]<fy+BR&&fy+BR-b.p[1]<.3){b.p[1]=fy+BR;if(b.v[1]<0)b.v[1]*=-.12;}
      if(b.p[2]>PIT-BR){b.p[2]=PIT-BR;b.v[2]*=-.12;b.v[0]*=.8;}const w=L+GUT-BR;if(Math.abs(b.p[0])>w){b.p[0]=Math.sign(b.p[0])*w;b.v[0]*=-.4;}if(b.p[2]>DECK){const k=1-2.5*H;b.v[0]*=k;b.v[2]*=k;}}
    const A=this.pins.filter(n=>n.on);
    if(b)for(const n of A){const dx=n.p[0]-b.p[0],dz=n.p[2]-b.p[2];if(dx*dx+dz*dz<.16&&!b.gut)this.pair(b,[[0,BR]],n,PS,C);}
    for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const m=A[i],n=A[j];if(!m.awake&&!n.awake)continue;const dx=n.p[0]-m.p[0],dy=n.p[1]-m.p[1],dz=n.p[2]-m.p[2];if(dx*dx+dy*dy+dz*dz<.24)this.pair(m,PS,n,PS,C);}
    for(const n of A){if(!n.awake)continue;n.v[1]-=9.81*H;this.ground(n,C);}
    for(const c of C)this.prep(c);for(let k=0;k<10;k++)for(const c of C)this.solve(c);
    for(const n of A){if(!n.awake)continue;const d=1-.35*H,dw=1-1.1*H;for(let k=0;k<3;k++){n.v[k]*=d;n.w[k]*=dw;n.p[k]+=n.v[k]*H;}this.spin(n);
      const L=LANE/2+GUT;if(Math.abs(n.p[0])>L+.02){n.p[0]=Math.sign(n.p[0])*(L+.02);n.v[0]*=-.45;}if(n.p[2]>PIT){n.p[2]=PIT;n.v[2]*=-.15;}
      const s=Math.hypot(...n.v)+Math.hypot(...n.w)*.1;n.rest=s<.03?n.rest+H:0;if(n.rest>.25){n.awake=false;n.v=[0,0,0];n.w=[0,0,0];}}
    if(b)for(let k=0;k<3;k++)b.p[k]+=b.v[k]*H;
  }
  pair(a,as,b,bs,C){for(const [ya,ra] of as)for(const [yb,rb] of bs){const ax=a.p[0]+a.u[0]*ya,ay=a.p[1]+a.u[1]*ya,az=a.p[2]+a.u[2]*ya,dx=b.p[0]+b.u[0]*yb-ax,dy=b.p[1]+b.u[1]*yb-ay,dz=b.p[2]+b.u[2]*yb-az,d2=dx*dx+dy*dy+dz*dz,R=ra+rb;if(d2>=R*R||d2<1e-9)continue;const d=Math.sqrt(d2),n=[dx/d,dy/d,dz/d],P=[ax+n[0]*ra,ay+n[1]*ra,az+n[2]*ra];
      const was=b.awake;if(!b.ball)b.awake=true;if(!a.ball)a.awake=true;C.push({a,b,n,P,pen:R-d,mu:.12,e:a.ball?.35:.6,fresh:!was});}}
  ground(n,C){const f=(x,y,z,r)=>{const g=floorY(x,z),pen=g+r-y;if(pen>0&&pen<.05+r)C.push({a:null,b:n,n:[0,1,0],P:[x,y-r,z],pen,mu:.32,e:.25});};
    for(const [y,r] of PS)f(n.p[0]+n.u[0]*y,n.p[1]+n.u[1]*y,n.p[2]+n.u[2]*y,r);for(const [x,z] of RING){const o=rot(n.q,[x,-CY,z]);f(n.p[0]+o[0],n.p[1]+o[1],n.p[2]+o[2],0);}}
  rel(c){const v=vel(c.b,c.rb);if(c.a){const o=vel(c.a,c.ra);v[0]-=o[0];v[1]-=o[1];v[2]-=o[2];}return v;}
  prep(c){c.rb=sub(c.P,c.b.p);if(c.a)c.ra=sub(c.P,c.a.p);const f=(o,r)=>{const x=cross(r,c.n);return o.im+dot(x,iI(o,x));};c.k=f(c.b,c.rb)+(c.a?f(c.a,c.ra):0);const vn=dot(this.rel(c),c.n);c.bias=.12/H*Math.max(0,c.pen-.0008);if(c.bias>1.2)c.bias=1.2;c.vt=vn<-.25?-c.e*vn:0;c.jn=0;c.jt=[0,0,0];if(c.a&&vn<-.5&&this.onHit)this.onHit(c.a.ball?'ball':'pin',-vn);if(c.a&&c.a.ball)c.a.hit=true;}
  solve(c){let v=this.rel(c),vn=dot(v,c.n),j=(Math.max(c.vt,c.bias)-vn)/c.k;const o=c.jn;c.jn=Math.max(0,o+j);j=c.jn-o;if(j)this.push(c,[c.n[0]*j,c.n[1]*j,c.n[2]*j]);
    v=this.rel(c);vn=dot(v,c.n);const t=[v[0]-c.n[0]*vn,v[1]-c.n[1]*vn,v[2]-c.n[2]*vn],l=Math.hypot(...t);if(l<1e-5)return;const d=[t[0]/l,t[1]/l,t[2]/l],f=(o2,r)=>{const x=cross(r,d);return o2.im+dot(x,iI(o2,x));},k=f(c.b,c.rb)+(c.a?f(c.a,c.ra):0),old=c.jt,m=-l/k,q=[old[0]+d[0]*m,old[1]+d[1]*m,old[2]+d[2]*m],ql=Math.hypot(...q),mx=c.mu*c.jn;if(ql>mx){const s=ql?mx/ql:0;q[0]*=s;q[1]*=s;q[2]*=s;}c.jt=q;this.push(c,sub(q,old));}
  push(c,j){const f=(o,r,s)=>{for(let k=0;k<3;k++)o.v[k]+=j[k]*o.im*s;const w=iI(o,cross(r,j));for(let k=0;k<3;k++)o.w[k]+=w[k]*s;};f(c.b,c.rb,1);if(c.a)f(c.a,c.ra,-1);}
  spin(n){const [x,y,z]=n.w,h=H/2,q=n.q,a=[q[0]+h*(x*q[3]+y*q[2]-z*q[1]),q[1]+h*(y*q[3]+z*q[0]-x*q[2]),q[2]+h*(z*q[3]+x*q[1]-y*q[0]),q[3]-h*(x*q[0]+y*q[1]+z*q[2])],l=Math.hypot(...a);n.q=a.map(v=>v/l);n.u=rot(n.q,[0,1,0]);}
  standing(){return this.pins.map(n=>n.on&&n.u[1]>.94&&n.p[1]>CY-.02&&n.p[1]<CY+.05&&n.p[2]<DECK);}
  // とまったか（ピンが うごいていない・ボールが おくへ いった）
  quiet(){return this.pins.every(n=>!n.on||!n.awake||n.p[1]<-.1);}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const iI=(o,t)=>{if(!o.a)return[0,0,0];const k=(o.b-o.a)*dot(o.u,t);return[o.a*t[0]+k*o.u[0],o.a*t[1]+k*o.u[1],o.a*t[2]+k*o.u[2]];};
const vel=(o,r)=>{const c=cross(o.w,r);return[o.v[0]+c[0],o.v[1]+c[1],o.v[2]+c[2]];};
function rot(q,v){const t=cross(q,v).map(x=>x*2),c=cross(q,t);return[v[0]+q[3]*t[0]+c[0],v[1]+q[3]*t[1]+c[1],v[2]+q[3]*t[2]+c[2]];}
// ---- 点数 ----
export class Card{
  constructor(){this.rolls=[];this.fr=0;this.th=0;this.up=SPOT.map(()=>true);this.done=false;}
  // なげた あとに のこった ピンを わたす → なにが おきたか
  add(up){const n=this.up.filter(Boolean).length-up.filter(Boolean).length,full=this.up.every(Boolean),left=up.filter(Boolean).length;this.rolls.push(n);this.up=up;const strike=full&&left===0&&(this.th===0||this.fr===9),spare=!strike&&left===0;let turn=false;
    const all=()=>{this.up=SPOT.map(()=>true);};
    if(this.fr<9){if(this.th===0&&left){this.th=1;}else{this.fr++;this.th=0;all();turn=true;}}
    else{const r=this.frames()[9],ex=r[0]===10||(r.length>1&&r[0]+r[1]===10);if(this.th===0||(this.th===1&&ex)){this.th++;if(!left)all();}else{this.done=true;turn=true;}}
    return{n,strike,spare,turn};}
  frames(){const f=[],R=this.rolls;let i=0;for(let k=0;k<10&&i<R.length;k++){if(k<9){if(R[i]===10){f.push([10]);i++;}else{f.push(R.slice(i,i+2));i+=2;}}else f.push(R.slice(i));}return f;}
  sums(){const out=[],R=this.rolls;let i=0,acc=0;for(let k=0;k<10&&i<R.length;k++){let v=null;if(k===9){const r=R.slice(i),need=r[0]===10||r[0]+r[1]===10?3:2;if(r.length>=need)v=r.reduce((a,b)=>a+b,0);}else if(R[i]===10){if(R.length>i+2)v=10+R[i+1]+R[i+2];i++;}else{if(R.length>i+1){const s=R[i]+R[i+1];v=s<10?s:R.length>i+2?10+R[i+2]:null;}i+=2;}if(v===null)break;acc+=v;out.push(acc);}return out;}
  total(){const s=this.sums();return s.length?s[s.length-1]:0;}
  marks(k){const r=this.frames()[k]||[],o=[];let left=10;r.forEach((v,j)=>{if(v===left)o.push(left===10&&(j===0||k===9)?'X':'/');else o.push(v?String(v):'-');left-=v;if(left===0)left=10;});return o;}
}
