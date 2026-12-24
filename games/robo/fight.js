// ロボバトルの 対戦の計算（画面に関係しない・1秒60コマ）
export const AR=7.4; // ステージの 半径
export const ROBOS=[
 {id:'volt',name:'あかボルト',sub:'バランス',col:'#ee3a34',dark:'#a51d22',acc:'#ffd23f',spd:4.6,pow:1,hp:100,sp:'beam',spn:'いなずま ビーム',st:[3,3,3]},
 {id:'jet',name:'あおジェット',sub:'すばやい',col:'#2f7bf6',dark:'#1a469e',acc:'#ffffff',spd:5.6,pow:.95,hp:97,sp:'dash',spn:'ジェット とっしん',st:[2,5,2]},
 {id:'tank',name:'きいろタンク',sub:'ちからもち',col:'#ffc21f',dark:'#b87a05',acc:'#3b4668',spd:3.7,pow:1.06,hp:106,sp:'quake',spn:'どっかん ジャンプ',st:[5,1,5]},
 {id:'drill',name:'みどりドリル',sub:'つっこむ',col:'#3fc25c',dark:'#1d7a3a',acc:'#dfe7f5',spd:4.4,pow:1.05,hp:100,sp:'drill',spn:'ぐるぐる ドリル',st:[4,3,3]},
 {id:'koma',name:'むらさきコマ',sub:'まわる',col:'#a05cf5',dark:'#5f2bb0',acc:'#ff8fc7',spd:5,pow:.95,hp:98,sp:'spin',spn:'くるくる たつまき',st:[3,4,3]},
 {id:'king',name:'おうさまギア',sub:'さいごの あいて',col:'#3a3f63',dark:'#1b1e38',acc:'#ffcf33',spd:3.7,pow:1.1,hp:135,sp:'beam',spn:'おうさま ビーム',st:[5,2,5],boss:true}];
const MV={
 p1:{dur:21,a:6,b:9,reach:1.75,dmg:4,kb:2.2,stun:17,next:'p2',from:11},p2:{dur:21,a:6,b:9,reach:1.8,dmg:4,kb:2.2,stun:17,next:'p3',from:11},p3:{dur:34,a:9,b:13,reach:1.95,dmg:8,kb:7,stun:24,down:true},
 kick:{dur:36,a:12,b:17,reach:2.1,dmg:9,kb:8,stun:26,down:true},air:{dur:40,a:4,b:36,reach:1.6,dmg:7,kb:5,stun:24}};
const SP={beam:{dur:78},dash:{dur:74},quake:{dur:80},drill:{dur:84},spin:{dur:96}};
const DT=1/60,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>{while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a;};
export class Fight{
  constructor(ra,rb,opt={}){this.lv=opt.lv??1;this.ev=opt.ev||(()=>{});this.rnd=opt.rnd||Math.random;this.f=[this.mk(ra,0,-2.6,1),this.mk(rb,0,2.6,[.5,.8,.95][this.lv]*(opt.mul||1))];this.t=0;this.stop=0;this.limit=(opt.limit||70)*60;this.beams=[];this.rings=[];this.item=null;this.itemT=420;this.over=null;this.live=true;}
  mk(r,x,z,pw){return{r,x,z,y:0,vx:0,vz:0,vy:0,dir:z<0?0:Math.PI,hp:r.hp,max:r.hp,en:0,gd:100,st:'free',t:0,mv:null,k:'',hit:false,stun:0,inv:0,guard:false,buf:null,pw,walk:0,rad:r.boss?.7:.55,chain:0,chT:0,ai:{t:0,mx:0,mz:0,g:0,p:null},stat:{h:0,s:0}};}
  dist(){const[a,b]=this.f;return Math.hypot(a.x-b.x,a.z-b.z);}
  step(ins){
    if(this.stop>0){this.stop--;ins.forEach((n,i)=>{if(n.press)this.f[i].buf={k:n.press,t:12};});return;}
    this.t++;const[a,b]=this.f;this.upd(a,b,ins[0]);this.upd(b,a,ins[1]);
    // 重ならない
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=a.rad+b.rad;if(d<m&&Math.abs(a.y-b.y)<1.4&&a.st!=='down'&&b.st!=='down'){const p=(m-d)/2/d;a.x-=dx*p;a.z-=dz*p;b.x+=dx*p;b.z+=dz*p;}
    for(const f of this.f){const l=Math.hypot(f.x,f.z);if(l>AR-f.rad){const k=(AR-f.rad)/l;f.x*=k;f.z*=k;}}
    for(const q of this.beams){q.t++;if(q.o.st!=='sp'){q.t=99;continue;}const t=this.other(q.o),px=t.x-q.x,pz=t.z-q.z,s=Math.sin(q.dir),c=Math.cos(q.dir),al=px*s+pz*c,sd=Math.abs(px*c-pz*s);if(q.t%7===1&&al>0&&sd<.5+t.rad&&t.y<1.15)this.hit(q.o,t,{dmg:5,kb:1.6,stun:14,sp:true,down:q.t>28});}this.beams=this.beams.filter(q=>q.t<36);
    for(const q of this.rings){q.r+=8.5*DT;const t=this.other(q.o),l=Math.hypot(t.x-q.x,t.z-q.z);if(!q.done&&Math.abs(l-q.r)<.45&&t.y<.45){q.done=this.hit(q.o,t,{dmg:20,kb:7,stun:30,sp:true,down:true});}}this.rings=this.rings.filter(q=>q.r<7.5);
    // アイテム
    if(this.live){if(this.item){this.item.t--;for(const f of this.f)if(this.item&&f.st!=='down'&&Math.hypot(f.x-this.item.x,f.z-this.item.z)<1&&f.y<1.2){const it=this.item;this.item=null;if(it.k==='star')f.en=Math.min(100,f.en+35);else f.hp=Math.min(f.max,f.hp+14);this.ev('item',{f,k:it.k});}if(this.item&&this.item.t<=0)this.item=null;}
      else if(--this.itemT<=0){this.itemT=480+this.rnd()*300;const g=this.rnd()*6.28,r=2+this.rnd()*3.6;this.item={k:Math.min(a.hp/a.max,b.hp/b.max)<.5&&this.rnd()<.5?'heart':'star',x:Math.cos(g)*r,z:Math.sin(g)*r,t:540};this.ev('spawn',this.item);}
      if(this.t>=this.limit){const w=a.hp/a.max>=b.hp/b.max?a:b;this.end(w,true);}}
  }
  other(f){return f===this.f[0]?this.f[1]:this.f[0];}
  end(w,time){if(!this.live)return;this.live=false;this.over={w,l:this.other(w),time};this.ev('ko',this.over);}
  upd(f,o,n){
    f.t++;if(f.inv>0)f.inv--;if(f.chT>0&&--f.chT===0)f.chain=0;if(n.press)f.buf={k:n.press,t:12};else if(f.buf&&--f.buf.t<=0)f.buf=null;
    const to=Math.atan2(o.x-f.x,o.z-f.z),d=Math.hypot(o.x-f.x,o.z-f.z),gr=f.y<=0,ok=this.live;f.guard=false;if(f.gd<100&&f.st!=='brk')f.gd=Math.min(100,f.gd+.22);
    if(f.st==='free'){
      f.dir+=wrap(to-f.dir)*.22;
      if(gr){f.guard=ok&&!!n.guard;const sp=f.guard?0:f.r.spd;f.vx+=((ok?n.mx:0)*sp-f.vx)*.28;f.vz+=((ok?n.mz:0)*sp-f.vz)*.28;}else{f.vx+=(n.mx*f.r.spd-f.vx)*.05;f.vz+=(n.mz*f.r.spd-f.vz)*.05;}
      f.walk+=Math.hypot(f.vx,f.vz)*DT;
      if(ok&&f.buf){const k=f.buf.k;if(k==='sp'){if(f.en>=100&&gr){f.buf=null;f.en=0;f.dir=to;this.set(f,'sp');f.k=f.r.sp;f.hit=0;f.inv=20;this.ev('sp',{f});}}
        else if(k==='jump'){if(gr){f.buf=null;f.vy=8.6;f.y=.01;this.ev('jump',{f});}}
        else{f.buf=null;this.atk(f,gr?(k==='punch'?'p1':'kick'):'air',d,to);}}
    }else if(f.st==='atk'){const m=f.mv;f.dir+=wrap(to-f.dir)*(f.t<m.a?.3:.03);
      if(f.k!=='air'){const k=f.t<=m.a?.93:.84;f.vx*=k;f.vz*=k;}
      if(!f.hit&&f.t>=m.a&&f.t<=m.b&&d<m.reach+o.rad-.55+(f.r.boss?.3:0)&&Math.abs(wrap(to-f.dir))<1&&Math.abs(o.y-f.y)<1.35)f.hit=this.hit(f,o,m);
      if(m.next&&f.t>=m.from&&f.buf&&f.buf.k==='punch'){f.buf=null;this.atk(f,m.next,d,to);}else if(m.next&&f.t>=m.from&&f.buf&&f.buf.k==='kick'){f.buf=null;this.atk(f,'kick',d,to);}
      else if(f.k==='air'?gr&&f.t>2:f.t>=m.dur){this.set(f,'free');}
    }else if(f.st==='sp')this.special(f,o,n,d,to);
    else if(f.st==='hurt'||f.st==='brk'){f.vx*=.88;f.vz*=.88;if(--f.stun<=0&&gr)this.set(f,'free');}
    else if(f.st==='down'){if(gr){f.vx*=.9;f.vz*=.9;}if(f.t>58&&f.hp>0&&ok){this.set(f,'free');f.inv=46;}}
    if(f.y>0||f.vy>0){f.vy-=22*DT;f.y+=f.vy*DT;if(f.y<=0){const v=f.vy;f.y=0;f.vy=0;this.ev('land',{f,v});}}
    f.x+=f.vx*DT;f.z+=f.vz*DT;
  }
  set(f,s){f.st=s;f.t=0;f.mv=null;f.hit=false;}
  atk(f,k,d,to){this.set(f,'atk');f.mv=MV[k];f.k=k;const go=k==='air'?3.2:d<3.4?cl((d-1.2)*7,0,k==='kick'?9:7.5):2;f.vx=Math.sin(to)*go;f.vz=Math.cos(to)*go;if(k==='p3')f.vy=0;this.ev('swing',{f,k});}
  special(f,o,n,d,to){const t=f.t,k=f.k,s=Math.sin(f.dir),c=Math.cos(f.dir);const sl=q=>{f.vx*=q;f.vz*=q;};
    if(k==='beam'){sl(.8);if(t<26)f.dir+=wrap(to-f.dir)*.1;if(t===32){this.beams.push({o:f,x:f.x+s*.6,z:f.z+c*.6,dir:f.dir,t:0});this.ev('beam',{f});}}
    else if(k==='dash'){if(t<20){sl(.8);f.dir+=wrap(to-f.dir)*.2;}else if(t<58&&!f.hit){f.dir+=cl(wrap(to-f.dir),-.022,.022);f.vx=s*13;f.vz=c*13;if(t===20)this.ev('dash',{f});if(d<1.5&&o.y<1.2)f.hit=this.hit(f,o,{dmg:25,kb:11,stun:30,sp:true,down:true});}else sl(.82);}
    else if(k==='quake'){if(t===12){f.vy=9.4;f.y=.01;const g=Math.min(d*.55,4);f.vx=Math.sin(to)*g;f.vz=Math.cos(to)*g;this.ev('jump',{f});}if(t>12&&f.y<=0&&!f.hit){f.hit=1;f.vx=f.vz=0;this.rings.push({o:f,x:f.x,z:f.z,r:.4});this.ev('quake',{f});if(d<1.7)this.hit(f,o,{dmg:8,kb:4,stun:30,sp:true});}if(f.hit)sl(.7);}
    else if(k==='drill'){if(t<18){sl(.8);f.dir+=wrap(to-f.dir)*.2;}else if(t<66){f.dir+=cl(wrap(to-f.dir),-.035,.035);const v=d<1.25?2:9;f.vx=s*v;f.vz=c*v;if(t===18)this.ev('dash',{f});if((t-18)%8===2&&d<1.9&&Math.abs(wrap(to-f.dir))<.9&&o.y<1.2)this.hit(f,o,{dmg:5,kb:2.4,stun:16,sp:true,down:t>56});}else sl(.8);}
    else if(k==='spin'){if(t<12)sl(.8);else if(t<80){const mx=n.mx||Math.sin(to)*.8,mz=n.mz||Math.cos(to)*.8;f.vx+=(mx*6.2-f.vx)*.14;f.vz+=(mz*6.2-f.vz)*.14;if(t===12)this.ev('spin',{f});if(d<3.4&&d>1.1&&o.st!=='sp'){o.x-=Math.sin(to)*.022;o.z-=Math.cos(to)*.022;}if((t-12)%13===2&&d<2.1&&o.y<1.3)this.hit(f,o,{dmg:6,kb:2,stun:18,sp:true,down:t>64});}else sl(.8);}
    if(t>=SP[k].dur&&f.y<=0)this.set(f,'free');}
  hit(a,d,m){
    if(!this.live||d.inv>0||d.st==='down')return false;const to=Math.atan2(d.x-a.x,d.z-a.z);let dmg=m.dmg*a.r.pow*a.pw;
    if(d.guard){dmg*=m.sp?.35:.12;d.hp=Math.max(1,d.hp-dmg);d.gd-=m.dmg*(m.sp?2.2:3.2);d.vx=Math.sin(to)*m.kb*.5;d.vz=Math.cos(to)*m.kb*.5;d.en=Math.min(100,d.en+3);if(d.gd<=0){d.gd=100;this.set(d,'brk');d.stun=62;this.ev('break',{f:d});}else this.ev('guard',{a,d});this.stop=3;return true;}
    if(d.st==='sp'&&!m.sp&&d.t>18){dmg*=.5;d.hp=Math.max(1,d.hp-dmg);this.ev('hit',{a,d,m,arm:true});return true;}
    d.hp-=dmg;a.stat.h++;d.chain++;d.chT=50;a.stat.ch=Math.max(a.stat.ch||0,d.chain);if(!m.sp)a.en=Math.min(100,a.en+8);d.en=Math.min(100,d.en+dmg*.75);
    const kd=m.down||d.chain>5||d.y>.3,ko=d.hp<=0;d.vx=Math.sin(to)*m.kb;d.vz=Math.cos(to)*m.kb;d.dir=to+Math.PI;
    this.set(d,kd||ko?'down':'hurt');d.stun=m.stun;if(kd||ko){d.vy=ko?6.5:3.8;d.y=Math.max(d.y,.01);}this.stop=m.dmg>=7?7:4;this.ev('hit',{a,d,m});
    if(ko){d.hp=0;this.end(a);}return true;}
}
// コンピューターの かんがえかた
export function think(S,f,lv){
  const o=S.other(f),A=f.ai,R=S.rnd,d=S.dist(),to=Math.atan2(o.x-f.x,o.z-f.z),s=Math.sin(to),c=Math.cos(to),out={mx:A.mx,mz:A.mz,guard:A.g>0,press:null};if(A.g>0)A.g--;
  const mv=(fw,sd)=>{A.mx=s*fw+c*sd;A.mz=c*fw-s*sd;const l=Math.hypot(A.mx,A.mz);if(l>1){A.mx/=l;A.mz/=l;}};
  if(f.st==='atk'&&f.mv&&f.mv.next&&f.hit&&f.t===f.mv.from-2&&R()<[.12,.42,.9][lv]){out.press=R()<.75?'punch':'kick';return out;}
  if(--A.t>0)return out;A.t=[30,15,8][lv]+R()*[18,11,5][lv];A.side=A.side||1;if(R()<.12)A.side*=-1;
  const sk=[.1,.36,.68][lv],sp=o.st==='sp',ring=S.rings.some(q=>q.o!==f&&Math.hypot(q.x-f.x,q.z-f.z)-q.r<1.9&&Math.hypot(q.x-f.x,q.z-f.z)>q.r);
  if(ring&&R()<sk){out.press='jump';return out;}
  if(sp&&R()<sk){if(o.k==='beam'){if(o.t>18&&R()<.4)out.press='jump';else mv(0,A.side);}else if(R()<.55&&d<4){A.g=30;}else mv(-.8,A.side);return out;}
  if(o.st==='atk'&&d<2.6&&R()<sk){A.g=20+R()*12;out.guard=true;return out;}
  if(f.en>=100&&o.st!=='down'&&d<(f.r.sp==='spin'?3:6)&&R()<[.08,.3,.6][lv]){out.press='sp';return out;}
  if(o.st==='down'){mv(R()<.5?-.5:0,A.side*.8);return out;}
  if(S.item&&R()<[.3,.45,.6][lv]&&Math.hypot(S.item.x-f.x,S.item.z-f.z)<d+1){const g=Math.atan2(S.item.x-f.x,S.item.z-f.z);A.mx=Math.sin(g);A.mz=Math.cos(g);return out;}
  if(d<2.3&&R()<[.24,.52,.82][lv]){A.mx=A.mz=0;out.press=o.guard&&R()<.5?'kick':R()<.68?'punch':'kick';return out;}
  if(d<3.6&&d>2.2&&R()<.12){mv(1,0);out.press='jump';A.air=1;A.t=16;return out;}
  if(f.y>.6&&d<2.4){out.press='kick';return out;}
  if(d>2.2)mv(1,R()<.35?A.side*.6:0);else mv(R()<.4?-.7:0,A.side);
  return out;}
