// ゴルフの コースと ボールの うごき（画面に関係しない計算だけ）
// マス＝2文字（しゅるい＋たかさ）。.. なし / gg とびこえる すきま / f しばふ / s すな / i こおり / S スタート / H カップ
// ^v<> その むきへ のぼる さか / n u e w その むきへ とばす ダッシュ（きた みなみ ひがし にし） / a b c d かどを ななめに（きたにし きたひがし みなみひがし みなみにし）
export const CS=2,HS=.6,R=.17,HR=.32,RAIL=.34;
export const HOLES=[
 {n:'はじめの いっぽ',w:'grass',p:2,m:['f0 H0 f0','f0 f0 f0','f0 f0 f0','f0 f0 f0','f0 S0 f0'],g:[[1,2],[0,1],[2,1]]},
 {n:'まがりかど',w:'grass',p:3,m:['a0 f0 f0 f0 b0','f0 f0 f0 f0 f0','f0 f0 .. f0 H0','f0 f0 .. .. ..','f0 f0 .. .. ..','S0 f0 .. .. ..'],g:[[0,1],[2,0],[4,1]]},
 {n:'おかの ふうしゃ',w:'grass',p:3,m:['f0 H0 f0','f0 f0 f0','v0 v0 v0','f1 f1 f1','f1 f1 f1','^0 ^0 ^0','f0 f0 f0','f0 S0 f0'],g:[[1,3],[0,0],[2,0]],o:[{k:'mill',c:1,r:3.6}]},
 {n:'うみを ジャンプ',net:1,w:'sea',p:3,m:['f0 H0 f0','f0 f0 f0','f0 f0 f0','gg gg gg','^0 ^0 ^0','f0 f0 f0','f0 f0 f0','f0 S0 f0'],g:[[1,3],[0,1],[2,1]]},
 {n:'すなはま めいろ',w:'sea',p:3,m:['f0 f0 H0','f0 s0 f0','f0 f0 f0','f0 f0 f0','s0 f0 f0','f0 f0 f0','S0 f0 s0'],g:[[1,1],[2,3],[0,4]],o:[{k:'move',c:1,r:2.1,w:1.5,d:.4,ax:'x',amp:1.9,sp:1.3},{k:'move',c:1,r:4.4,w:1.5,d:.4,ax:'x',amp:1.9,sp:-1.6},{k:'bump',c:.5,r:3.3},{k:'bump',c:1.6,r:3.3}]},
 {n:'だんだん たき',w:'sea',p:3,m:['.. f0 H0 f0','.. f0 f0 f0','.. f1 f1 f1','.. f1 f1 f1','f2 f2 f2 c2','f2 f2 f2 ..','f3 f3 .. ..','f3 S3 .. ..'],g:[[1,4],[2,2],[1,0]],o:[{k:'bump',c:2,r:2.6}]},
 {n:'つるつる こおり',w:'snow',p:3,m:['a0 i0 i0 b0','i0 i0 i0 i0','i0 i0 i0 i0','f0 .. f0 f0','f0 .. H0 f0','f0 .. .. ..','S0 .. .. ..'],g:[[0,2],[1,0],[3,1]]},
 {n:'びゅーん ロケット',net:1,w:'snow',p:3,m:['f0 H0 f0','f0 f0 f0','f0 f0 f0','gg gg gg','gg gg gg','^1 ^1 ^1','n1 n1 n1','^0 ^0 ^0','f0 f0 f0','f0 S0 f0'],g:[[1,4],[1,3],[0,2]]},
 {n:'てっぺんの カップ',w:'snow',p:4,m:['.. f2 H2 f2 ..','.. f2 f2 f2 ..','.. ^1 ^1 ^1 ..','f1 f1 f1 f1 f1','f1 f1 f1 f1 f1','.. ^0 ^0 ^0 ..','f0 f0 f0 f0 f0','f0 f0 S0 f0 f0'],g:[[0,3],[4,4],[1,1]],o:[{k:'spin',c:2,r:3.5,l:1.5,sp:1.3},{k:'bump',c:.5,r:6},{k:'bump',c:3.5,r:6}]}];
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),SL='^v<>',CUT='abcd';
export class Course{
  constructor(def){this.def=def;this.cells=def.m.map(r=>r.split(/\s+/).map(s=>s==='..'?null:s==='gg'?{k:'g'}:{k:s[0],h:+s[1]*HS}));this.R=this.cells.length;this.C=this.cells[0].length;this.segs=[];this.t=0;
    this.each((q,r,c)=>{q.r=r;q.c=c;const h=q.h,u=h+HS;q.y=q.k==='^'?[u,u,h,h]:q.k==='v'?[h,h,u,u]:q.k==='>'?[h,u,u,h]:q.k==='<'?[u,h,h,u]:[h,h,h,h];if(q.k==='S')this.start=[this.X(c),h+R,this.Z(r)];if(q.k==='H')this.hole=[this.X(c),h,this.Z(r)];});
    // ふち：きた ひがし みなみ にし（かどは きたにし きたひがし みなみひがし みなみにし の じゅん）
    this.each((q,r,c)=>{const x=this.X(c),z=this.Z(r),P=[[x-1,z-1],[x+1,z-1],[x+1,z+1],[x-1,z+1]],cut=CUT.indexOf(q.k);
      [[0,1,-1,0],[1,2,0,1],[2,3,1,0],[3,0,0,-1]].forEach(([a,b,dr,dc],s)=>{if(cut>=0&&(s===cut||s===(cut+3)%4))return;const n=this.at(r+dr,c+dc),ya=q.y[a],yb=q.y[b];
        if(n&&n.k==='g')return;if(!n){if(SL.includes(q.k)&&'^>v<'.indexOf(q.k)===s)return;this.segs.push({a:P[a],b:P[b],ya,yb,ta:ya+(this.def.net&&s===0?3.2:RAIL),tb:yb+(this.def.net&&s===0?3.2:RAIL),rail:true,net:!!(this.def.net&&s===0)});return;}
        const o=[[3,2],[0,3],[1,0],[2,1]][s],na=n.y[o[0]],nb=n.y[o[1]];if(na>ya+.02||nb>yb+.02)this.segs.push({a:P[a],b:P[b],ya,yb,ta:na-.01,tb:nb-.01,step:true});});
      if(cut>=0){const a=(cut+1)%4,b=(cut+3)%4;this.segs.push({a:P[a],b:P[b],ya:h0(q),yb:h0(q),ta:h0(q)+RAIL,tb:h0(q)+RAIL,rail:true});}});
    // カップまでの みちのり（どちらへ うつか・テスト用）
    const D=this.D=this.cells.map(r=>r.map(()=>1e9)),Q=[];this.each((q,r,c)=>{if(q.k==='H'){D[r][c]=0;Q.push([r,c]);}});while(Q.length){const [r,c]=Q.shift();for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=this.at(r+dr,c+dc);if(n&&D[r+dr][c+dc]>D[r][c]+1){if(n.k!=='g'&&this.at(r,c).k!=='g'&&Math.max(...this.at(r,c).y)-Math.max(...n.y)>HS*.9&&!SL.includes(n.k)&&!SL.includes(this.at(r,c).k))continue;D[r+dr][c+dc]=D[r][c]+1;Q.push([r+dr,c+dc]);}}}
    this.obs=(def.o||[]).map(o=>({...o,x:this.X(o.c),z:this.Z(o.r),y:this.floor(this.X(o.c),this.Z(o.r))?.y??0,hit:0}));this.gems=(def.g||[]).map(([c,r])=>{const x=this.X(c),z=this.Z(r),f=this.floor(x,z);return{x,z,y:f?f.y+.42:1.35,on:true};});}
  X(c){return(c-(this.C-1)/2)*CS;}Z(r){return(r-(this.R-1)/2)*CS;}
  at(r,c){return this.cells[r]&&this.cells[r][c]||null;}
  each(f){this.cells.forEach((row,r)=>row.forEach((q,c)=>{if(q&&q.k!=='g')f(q,r,c);}));}
  cell(x,z){return this.at(Math.round(z/CS+(this.R-1)/2),Math.round(x/CS+(this.C-1)/2));}
  floor(x,z){const q=this.cell(x,z);if(!q||q.k==='g')return null;const u=x-this.X(q.c)+1,v=z-this.Z(q.r)+1,ct=CUT.indexOf(q.k);if(ct>=0){const m=.02;if([u+v<2-m,2-u+v<2-m,4-u-v<2-m,u+2-v<2-m][ct])return null;}
    const gx=(q.y[1]-q.y[0])/2,gz=(q.y[3]-q.y[0])/2;return{y:q.y[0]+gx*u+gz*v,gx,gz,k:q.k,q};}
  // カップへ むかう みち（すこし さきの マス）
  ahead(x,z,n=4){let q=this.cell(x,z);if(!q)return this.hole;let r=q.r??Math.round(z/CS+(this.R-1)/2),c=q.c??Math.round(x/CS+(this.C-1)/2),dir=null;for(let i=0;i<n&&this.D[r][c]>0;i++){let b=null;for(const [dr,dc] of [[-1,0],[0,1],[0,-1],[1,0]]){const D=this.D[r+dr]&&this.D[r+dr][c+dc];if(D<this.D[r][c]&&(!b||(dir&&dr===dir[0]&&dc===dir[1])))b=[dr,dc];}if(!b)break;if(dir&&i>1&&(b[0]!==dir[0]||b[1]!==dir[1]))break;dir=b;r+=b[0];c+=b[1];}if(this.D[r][c]===0)return this.hole;return[this.X(c),0,this.Z(r)];}
  // うごく ものの いち
  parts(o,t){const B=[];if(o.k==='mill'){for(const k of [-1,1])B.push({x:o.x+k*1.9,z:o.z,w:2.2,d:.9,h:1.4});if(this.millShut(o,t))B.push({x:o.x,z:o.z+.55,w:1.6,d:.12,h:.9});}
    if(o.k==='move'){const s=Math.sin(t*o.sp)*o.amp,v=Math.cos(t*o.sp)*o.sp*o.amp;B.push({x:o.x+(o.ax==='x'?s:0),z:o.z+(o.ax==='z'?s:0),w:o.w,d:o.d,h:.55,vx:o.ax==='x'?v:0,vz:o.ax==='z'?v:0});}return B;}
  millAng(t){return t*1.15;}
  millShut(o,t){const a=((this.millAng(t)%(Math.PI/2))+Math.PI/2)%(Math.PI/2);return Math.min(a,Math.PI/2-a)<.22;}
}
const h0=q=>q.h;
export const ball=c=>({x:c.start[0],y:c.start[1],z:c.start[2],vx:0,vy:0,vz:0,air:false,in:0,out:false,still:0,t:0});
export const DT=1/240;
export function step(C,b,t,ev){
  b.t+=DT;const f=C.floor(b.x,b.z);b.vy-=9.8*DT;b.x+=b.vx*DT;b.y+=b.vy*DT;b.z+=b.vz*DT;
  const g=C.floor(b.x,b.z);let gr=false;
  if(g&&b.y-R<=g.y+.012&&b.y>g.y-.32){const l=Math.hypot(g.gx,1,g.gz),nx=-g.gx/l,ny=1/l,nz=-g.gz/l,vn=b.vx*nx+b.vy*ny+b.vz*nz;b.y=Math.max(b.y,g.y+R);if(vn<0){const e=vn<-1.2?.38:0;if(vn<-1.2)ev&&ev('land',-vn);b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny;b.vz-=(1+e)*vn*nz;}gr=true;
    const k='nuew'.indexOf(g.k);if(k>=0){const d=[[0,-1],[0,1],[1,0],[-1,0]][k];if(b.vx*d[0]+b.vz*d[1]<11.5){b.vx+=d[0]*34*DT;b.vz+=d[1]*34*DT;}b.vx*=1-(d[0]?0:2)*DT;b.vz*=1-(d[1]?0:2)*DT;if(ev&&b.bo!==g.q){ev('boost');b.bo=g.q;}}
    const v=Math.hypot(b.vx,b.vy,b.vz),dc=(g.k==='s'?5.5+3*v:g.k==='i'?.28+.06*v:.95+.3*v)*DT;if(v>0){const m=Math.max(0,v-dc)/v;b.vx*=m;b.vy*=m;b.vz*=m;}
    if(v<.09&&!g.gx&&!g.gz&&k<0){b.still++;b.vx=b.vz=0;}else b.still=0;}
  else b.still=0;b.air=!gr;
  // かべ
  const wall=(px,pz,wx,wz,e,s)=>{let dx=b.x-px,dz=b.z-pz,d=Math.hypot(dx,dz);if(d>=s||d<1e-6)return false;dx/=d;dz/=d;b.x=px+dx*s;b.z=pz+dz*s;const vn=(b.vx-wx)*dx+(b.vz-wz)*dz;if(vn<0){b.vx-=(1+e)*vn*dx;b.vz-=(1+e)*vn*dz;if(vn<-.5&&ev)ev('wall',-vn);}return true;};
  for(const s of C.segs){const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],u=cl(((b.x-s.a[0])*ex+(b.z-s.a[1])*ez)/(ex*ex+ez*ez),0,1),px=s.a[0]+ex*u,pz=s.a[1]+ez*u;if(Math.abs(b.x-px)>.4||Math.abs(b.z-pz)>.4)continue;const top=s.ta+(s.tb-s.ta)*u,bot=s.ya+(s.yb-s.ya)*u;if(b.y-R*.6>top||(s.step&&b.y-R>top-.06)||b.y<bot-.5)continue;wall(px,pz,0,0,s.net?.12:.72,s.rail?R+.08:R);}
  for(const o of C.obs){if(b.y-R>o.y+1.4)continue;
    if(o.k==='bump'){if(b.y-R<o.y+.6&&wall(o.x,o.z,0,0,.9,R+.36)){const v=Math.hypot(b.vx,b.vz);if(v>.2){const m=Math.max(4.2,v*1.05)/v;b.vx*=m;b.vz*=m;}ev&&ev('bump',o);}}
    else if(o.k==='spin'){if(b.y-R<o.y+.45)for(const k of [1,-1]){const a=t*o.sp,ex=Math.cos(a)*o.l*k,ez=Math.sin(a)*o.l*k,u=cl(((b.x-o.x)*ex+(b.z-o.z)*ez)/(o.l*o.l),0,1);wall(o.x+ex*u,o.z+ez*u,-ez*u*o.sp,ex*u*o.sp,.7,R+.1);}}
    else for(const p of C.parts(o,t)){if(b.y-R>o.y+p.h)continue;const nx=cl(b.x,p.x-p.w/2,p.x+p.w/2),nz=cl(b.z,p.z-p.d/2,p.z+p.d/2);if(nx===b.x&&nz===b.z){const ax=p.w/2-Math.abs(b.x-p.x),az=p.d/2-Math.abs(b.z-p.z);if(ax<az){const s=Math.sign(b.x-p.x)||1;b.x=p.x+s*(p.w/2+R);b.vx=s*Math.max(Math.abs(b.vx)*.6,Math.abs(p.vx||0)+.3);}else{const s=Math.sign(b.z-p.z)||1;b.z=p.z+s*(p.d/2+R);b.vz=s*Math.max(Math.abs(b.vz)*.6,Math.abs(p.vz||0)+.3);}}else wall(nx,nz,p.vx||0,p.vz||0,.65,R);}}
  for(const q of C.gems)if(q.on&&Math.hypot(b.x-q.x,b.z-q.z)<.48&&Math.abs(b.y-q.y)<.75){if(ev){q.on=false;ev('gem',q);}}
  // カップ
  const hx=C.hole[0]-b.x,hz=C.hole[2]-b.z,d=Math.hypot(hx,hz),v=Math.hypot(b.vx,b.vz);if(gr&&d<.85&&v<3.2){b.vx+=hx/d*2.6*DT;b.vz+=hz/d*2.6*DT;b.still=0;}if(Math.abs(b.y-R-C.hole[1])<.12&&d<HR-.04&&v<6.2){b.in=1;ev&&ev('in');}
  if(b.y<-.95)b.out=true;
}
export const MAXV=13.5;
export function shoot(b,a,p){b.vx=Math.sin(a)*p*MAXV;b.vz=Math.cos(a)*p*MAXV;b.vy=0;b.still=0;b.t=0;b.bo=null;}
