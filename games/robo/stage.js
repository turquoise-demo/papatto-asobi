// ステージ：まち／うちゅう／かざん
import * as T from '../../shared/vendor/three.module.min.js';
import {Builder,sph,cyl,cone,tor,rbox,box,canvasTex,rng} from '../kart/geo.js';
import {skyMesh} from '../kart/world.js';
import {AR} from './fight.js';
const PI=Math.PI;
const TH={city:{n:'そらの うえの まち',top:'#2f86ee',hor:'#d8efff',sun:'#fff0d0',fog:['#cfe8ff',40,130],f:['#5a6ea8','#6f84c0','#ffd23f'],amb:['#eaf4ff','#8fa0c8',1.35],key:2.5},
 space:{n:'うちゅう きち',top:'#0b0f33',hor:'#3b2a86',sun:'#c9d6ff',night:1,fog:['#2a2168',50,170],f:['#39407c','#49539a','#6ff0ff'],amb:['#cdd6ff','#5a4a9c',1.5],key:2.3},
 lava:{n:'かざんの とうぎじょう',top:'#5a2350',hor:'#ff9a4d',sun:'#ffd08a',fog:['#d9703f',42,140],f:['#6b4a52','#82606a','#ff8a2b'],amb:['#ffe3cf','#8a4a4a',1.35],key:2.5}};
export const STAGES=Object.keys(TH);export const stageName=k=>TH[k].n;
export function buildStage(k){
  const th=TH[k],g=new T.Group(),R=rng(k.length*977+7),b=new Builder(),A=(a,r,y=0)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  g.add(skyMesh(th.top,th.hor,[.5,.35,.8],th.sun,th.night||0));
  // とうぎ台
  const tx=canvasTex(1024,1024,(c,w)=>{const o=w/2;c.fillStyle=th.f[0];c.fillRect(0,0,w,w);for(let i=0;i<24;i++){c.fillStyle=i%2?th.f[1]:th.f[0];c.beginPath();c.moveTo(o,o);c.arc(o,o,o,i*PI/12,(i+1)*PI/12);c.fill();}
    c.strokeStyle='rgba(15,20,50,.28)';c.lineWidth=5;for(const r of [.33,.62])c.beginPath(),c.arc(o,o,o*r,0,7),c.stroke();for(let i=0;i<24;i++){const a=i*PI/12;c.beginPath();c.moveTo(o+Math.cos(a)*o*.33,o+Math.sin(a)*o*.33);c.lineTo(o+Math.cos(a)*o,o+Math.sin(a)*o);c.stroke();}
    c.fillStyle='#ffffff';c.beginPath();c.arc(o,o,o*.24,0,7);c.fill();c.fillStyle=th.f[0];c.beginPath();c.arc(o,o,o*.215,0,7);c.fill();c.fillStyle=th.f[2];c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-1.57,q=o*(i%2?.085:.185);c[i?'lineTo':'moveTo'](o+Math.cos(a)*q,o+Math.sin(a)*q);}c.fill();
    c.strokeStyle=th.f[2];c.lineWidth=16;c.beginPath();c.arc(o,o,o*.93,0,7);c.stroke();for(let i=0;i<48;i++){c.fillStyle=i%2?'#1a2140':th.f[2];c.beginPath();c.arc(o,o,o,i*PI/24,(i+1)*PI/24);c.arc(o,o,o*.965,(i+1)*PI/24,i*PI/24,true);c.fill();}});
  const fl=new T.Mesh(new T.CircleGeometry(AR+.7,72),new T.MeshStandardMaterial({map:tx,roughness:.55}));fl.rotation.x=-PI/2;fl.receiveShadow=true;g.add(fl);
  b.add(cyl(1,.86,1,48),'#2a3258',[0,-1.02,0],[AR+.8,2,AR+.8]);b.add(tor(1,.02,8,72),th.f[2],[0,-.06,0],[AR+.78,AR+.78,6],[PI/2,0,0],true);
  // さく：はしらと ひかる バリア
  for(let i=0;i<16;i++){const a=i/16*PI*2;b.add(rbox(.26,.62,.26,.06),i%2?'#ffffff':th.f[2],A(a,AR+.55,.3));b.add(sph(10),'#ffffff',A(a,AR+.55,.68),.09,[0,0,0],true);}
  const bar=new T.Mesh(new T.CylinderGeometry(AR+.55,AR+.55,.3,72,1,true),new T.MeshBasicMaterial({color:th.f[2],transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));bar.position.y=.42;g.add(bar);
  // かんきゃくせき
  const crowd=[new Builder(),new Builder(),new Builder()],cc=['#ff6b6b','#ffd23f','#6fd3ff','#8ee05a','#ff9fd0','#b58cff','#ffffff'];
  for(let s=0;s<4;s++){const c=s*PI/2+PI/4;for(let row=0;row<3;row++){const r=AR+4.2+row*1.35,h=-.9+row*.75;for(let i=-4;i<=4;i++){const a=c+i*.092;b.add(rbox(1.35,.7,1.35,.05),row%2?'#e9eefc':'#cfd9f5',A(a,r,h),1,[0,a,0]);if(R()<.9){const q=crowd[Math.floor(R()*3)],p=A(a,r,h+.35),col=cc[Math.floor(R()*7)];q.add(sph(8),col,[p[0],p[1]+.36,p[2]],[.34,.4,.34]);const f=[-Math.sin(a)*.29,-Math.cos(a)*.29],t=[Math.cos(a)*.12,-Math.sin(a)*.12];for(const e of [-1,1])q.add(sph(5),'#1a2140',[p[0]+f[0]+t[0]*e,p[1]+.45,p[2]+f[1]+t[1]*e],.05);}}}}
  const fans=crowd.map(q=>{const m=q.mesh();m.traverse(x=>x.castShadow=false);g.add(m);return m;});
  // まわりの けしき
  if(k==='city'){const c=['#ffffff','#cfe3ff','#ffe2b8','#ffc9c0','#c9f0dc'];for(let i=0;i<46;i++){const a=i/46*PI*2+R()*.06,r=26+R()*26,h=9+R()*20,w=4+R()*4,p=A(a,r,-14+h/2);b.add(rbox(w,h,w,.25),c[i%5],p,1,[0,a,0]);for(let y=0;y<Math.min(5,h/3);y++)b.add(box(),'#4d8fd8',[p[0]-Math.sin(a)*(w/2),-14+h-1.5-y*2.4,p[2]-Math.cos(a)*(w/2)],[w*.76,1.05,.12],[0,a,0]);if(i%4===0)b.add(cone(4),'#ff6b4a',[p[0],p[1]+h/2+1.1,p[2]],[w*.7,2.2,w*.7],[0,a+PI/4,0]);}
    for(let i=0;i<14;i++){const p=A(i*2.4,45+R()*30,8+R()*18);for(let q=0;q<4;q++)b.add(sph(8),'#ffffff',[p[0]+(q-1.5)*2.6,p[1]+(q%2)*.9,p[2]],[2.4,1.5,2],[0,0,0],true);}
    ['#ff5f6d','#ffd23f','#7bd84f'].forEach((c2,i)=>{const p=A(i*2.1+.5,24,8+i*1.6);b.add(sph(14),c2,p,[1.9,2.2,1.9]);b.add(tor(1,.05,6,24),'#ffffff',p,[1.9,1.9,6],[PI/2,0,0]);b.add(rbox(.9,.7,.9,.1),'#a4703f',[p[0],p[1]-3.2,p[2]]);});}
  if(k==='space'){const pl=(c,p,s)=>b.add(sph(24),c,p,s);pl('#ff9d5c',[-34,16,46],9);b.add(tor(1,.09,6,48),'#ffe2a8',[-34,16,46],[15,15,3],[1.25,.3,0]);pl('#5fd0c8',[40,24,30],6);pl('#d07bff',[20,12,-55],8);pl('#7fa8ff',[-46,10,-30],7);
    for(let i=0;i<26;i++){const p=A(R()*6.28,22+R()*26,-8+R()*22);b.add(sph(6),'#8a86b8',p,[.6+R()*1.4,.5+R(),.6+R()*1.2],[R()*3,R()*3,0]);}for(let i=0;i<8;i++){const a=i/8*PI*2;b.add(rbox(2.4,11,2.4,.3),'#e6ebff',A(a,21,-4.5),1,[0,a,0]);b.add(rbox(1.5,.35,.2,.05),'#6ff0ff',A(a,19.75,-.2),1,[0,a,0],true);b.add(cone(14),'#5a66b8',A(a,21,2.4),[1.9,3,1.9]);}}
  if(k==='lava'){const l=new T.Mesh(new T.CircleGeometry(150,48),new T.MeshBasicMaterial({map:canvasTex(512,512,(c,w)=>{c.fillStyle='#ff7a1f';c.fillRect(0,0,w,w);for(let i=0;i<150;i++){c.fillStyle=i%3?'rgba(160,30,10,.5)':'rgba(255,225,90,.6)';c.beginPath();c.ellipse(R()*w,R()*w,8+R()*34,5+R()*16,R()*3,0,7);c.fill();}},true),toneMapped:false}));l.material.map.repeat.set(14,14);l.rotation.x=-PI/2;l.position.y=-5;g.add(l);g.userData.lava=l;
    for(let i=0;i<13;i++){const a=i/13*PI*2+R()*.2,r=40+R()*24,h=16+R()*20;b.add(cone(9),i%2?'#5a3440':'#6c4250',A(a,r,-5+h/2),[h*.72,h,h*.72]);b.add(cone(9),'#ffb02e',A(a,r,-5+h*.93),[h*.13,h*.2,h*.13],[0,0,0],true);}for(let i=0;i<22;i++){const p=A(R()*6.28,17+R()*18,-4.6);b.add(cone(6),'#4a2c38',[p[0],p[1]+1,p[2]],[1+R()*1.4,3+R()*4,1+R()*1.4]);}}
  const m=b.mesh();m.children.forEach(x=>{x.castShadow=false;x.receiveShadow=true;});g.add(m);
  g.userData.th=th;g.userData.tick=(tm,ex)=>{fans.forEach((f,i)=>f.position.y=Math.abs(Math.sin(tm*(4+ex*7)+i*1.1))*(.06+ex*.42));bar.material.opacity=.2+Math.sin(tm*3)*.07;if(g.userData.lava){g.userData.lava.material.map.offset.set(tm*.012,tm*.008);}};
  return g;}
