// コースの 形（画面に関係しない計算だけ）
export const STEP=2;
export const COURSES=[
 {id:'hill',name:'そよかぜの おか',sub:'かざぐるまと おはなの みち',lv:1,half:9,laps:3,
  pts:[[0,-100,0],[0,30,0],[14,100,4],[70,142,9],[134,118,11],[146,56,7],[104,10,3],[104,-44,1],[152,-88,1],[140,-156,3],[76,-180,4],[18,-160,1]],
  boosts:[.13,.42,.66,.88],items:[.09,.34,.58,.76],ramps:[.5],arches:[[.24,.3]]},
 {id:'beach',name:'なぎさの みなみじま',sub:'うみかぜ うける すなはま',lv:1,half:9,laps:3,
  pts:[[0,-90,1],[0,40,1],[34,112,2],[106,122,5],[136,64,8],[86,22,8],[92,-40,4],[150,-52,2],[214,-20,1],[244,-84,1],[188,-146,1],[104,-128,1],[60,-176,1],[14,-158,1]],
  boosts:[.12,.36,.6,.9],items:[.08,.3,.52,.76],ramps:[.44,.7],arches:[[.64,.68]]},
 {id:'snow',name:'こなゆき さんぽみち',sub:'つるつる すべる ゆきやま',lv:2,half:8.5,laps:3,ice:true,
  pts:[[0,-110,0],[0,10,0],[-32,86,7],[-108,112,16],[-170,68,21],[-156,-2,17],[-98,-14,13],[-70,-70,8],[-112,-130,5],[-92,-196,2],[-24,-186,0]],
  boosts:[.14,.5,.72],items:[.1,.32,.56,.8],ramps:[.61],arches:[[.4,.46]]},
 {id:'fes',name:'よぞらの おまつり',sub:'ちょうちんと はなびの よる',lv:3,half:8.5,laps:3,
  pts:[[0,-80,0],[0,60,0],[-26,126,3],[-92,146,7],[-132,96,10],[-88,46,8],[-86,-14,5],[-142,-34,3],[-204,-8,2],[-240,-70,1],[-186,-128,0],[-118,-104,0],[-84,-158,1],[-22,-150,0]],
  boosts:[.13,.31,.55,.84],items:[.09,.29,.5,.75],ramps:[.42,.68],arches:[[.18,.23],[.58,.64]]}
];
function cr(p0,p1,p2,p3,t){ // centripetal Catmull-Rom
  const d=(a,b)=>Math.max(1e-4,Math.sqrt(Math.hypot(a[0]-b[0],a[1]-b[1]))),t0=0,t1=d(p0,p1),t2=t1+d(p1,p2),t3=t2+d(p2,p3),u=t1+(t2-t1)*t,L=(a,b,x,y)=>a.map((v,i)=>v*(y-u)/(y-x)+b[i]*(u-x)/(y-x));
  const A=L(p0,p1,t0,t1),B=L(p1,p2,t1,t2),C=L(p2,p3,t2,t3);return L(L(A,B,t0,t2),L(B,C,t1,t3),t1,t2);
}
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
export {wrapA};
export class Track{
  constructor(def){
    this.def=def;this.half=def.half;this.limit=def.half+6.2;const P=def.pts,n=P.length,raw=[];
    for(let i=0;i<n;i++)for(let k=0;k<40;k++)raw.push(cr(P[(i+n-1)%n],P[i],P[(i+1)%n],P[(i+2)%n],k/40));
    const even=q=>{let len=0;const cum=[0],m=q.length;for(let i=0;i<m;i++){const a=q[i],b=q[(i+1)%m];len+=Math.hypot(a[0]-b[0],a[1]-b[1]);cum.push(len);}
      const N=Math.round(len/STEP),ds=len/N,out=[];for(let i=0,j=0;i<N;i++){const s=i*ds;while(cum[j+1]<s)j++;const f=(s-cum[j])/(cum[j+1]-cum[j]),a=q[j%m],b=q[(j+1)%m];out.push(a.map((v,k)=>v+(b[k]-v)*f));}return{out,len,ds,N};};
    let e=even(raw);const M=e.N;for(let r=0;r<70;r++)e.out=e.out.map((v,i)=>{const a=e.out[(i+M-1)%M],b=e.out[(i+1)%M];return v.map((q,k)=>(a[k]+q*2+b[k])/4);});e=even(e.out);
    const N=this.n=e.N;this.len=e.len;this.ds=e.ds;this.x=e.out.map(p=>p[0]);this.z=e.out.map(p=>p[1]);this.y=e.out.map(p=>p[2]);
    for(let r=0;r<14;r++)this.y=this.y.map((v,i)=>(this.y[(i+N-1)%N]+v*2+this.y[(i+1)%N])/4);
    this.h=this.x.map((_,i)=>Math.atan2(this.x[(i+1)%N]-this.x[(i+N-1)%N],this.z[(i+1)%N]-this.z[(i+N-1)%N]));
    this.k=this.h.map((_,i)=>wrapA(this.h[(i+2)%N]-this.h[(i+N-2)%N])/(4*this.ds)); // +：ひだりまがり
    // なめらかな レコードライン（まがる ほうの うちがわへ）
    let line=this.k.map(k=>Math.max(-1,Math.min(1,k*22))*-(this.half-3));for(let r=0;r<60;r++)line=line.map((v,i)=>(line[(i+N-1)%N]+v+line[(i+1)%N])/3);this.line=line;
    // しかけは、できるだけ まっすぐな所へ ずらす
    const straight=(f,w)=>{const c=Math.floor(f*N);let b=c,bk=1e9;for(let q=-Math.floor(N*w);q<=N*w;q++){let m=0;for(let u=-4;u<=8;u++)m=Math.max(m,Math.abs(this.k[this.idx(c+q+u)]));m+=Math.abs(q)*1e-5;if(m<bk){bk=m;b=this.idx(c+q);}}return b;};
    this.ramps=def.ramps.map(f=>straight(f,.06));this.boosts=def.boosts.map(f=>straight(f,.03));this.items=def.items.map(f=>straight(f,.03));this.arches=def.arches.map(a=>a.map(f=>Math.floor(f*N)));
  }
  idx(i){return((i%this.n)+this.n)%this.n;}
  right(i){return[-Math.cos(this.h[i]),Math.sin(this.h[i])];}
  at(s,lat=0){let f=s/this.ds;f=((f%this.n)+this.n)%this.n;const i=Math.floor(f)%this.n,j=(i+1)%this.n,t=f-Math.floor(f);const h=this.h[i]+wrapA(this.h[j]-this.h[i])*t;
    return{x:this.x[i]+(this.x[j]-this.x[i])*t-Math.cos(h)*lat,z:this.z[i]+(this.z[j]-this.z[i])*t+Math.sin(h)*lat,y:this.y[i]+(this.y[j]-this.y[i])*t,h,i,k:this.k[i]};}
  // いまの場所を コースに あてはめる（i=まえの番号）
  project(x,z,i,span=8){let b=i,bd=1e9;for(let k=-span;k<=span;k++){const j=this.idx(i+k),d=(x-this.x[j])**2+(z-this.z[j])**2;if(d<bd){bd=d;b=j;}}
    const h=this.h[b],f=(x-this.x[b])*Math.sin(h)+(z-this.z[b])*Math.cos(h),t=Math.max(-1,Math.min(1,f/this.ds));const o=this.at((b+t)*this.ds);
    const lat=(x-o.x)*-Math.cos(o.h)+(z-o.z)*Math.sin(o.h);return{i:b,s:(b+t)*this.ds,lat,y:o.y,h:o.h,slope:(this.y[this.idx(b+2)]-this.y[this.idx(b-2)])/(4*this.ds)};}
  nearest(x,z){let b=0,bd=1e9;for(let j=0;j<this.n;j+=2){const d=(x-this.x[j])**2+(z-this.z[j])**2;if(d<bd){bd=d;b=j;}}return{i:b,d:Math.sqrt(bd)};}
}
