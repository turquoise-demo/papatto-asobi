import {T,stage,shell,figure,faces,pill,$,cl,rnd,mix,store,noise,sph,cyl,tor,rbox,box,canvasTex} from '../../shared/kit3d.js';
import {pic,put} from '../../shared/things3d.js';
const K=window.Kids,U=shell(),S=stage(U.cv,{fov:42,shadow:9,map:2048,sky:['#ff9d5c','#ffe9c9']}),{sc}=S;U.F=faces(pic);
const HY=3,RR=.46,BR=.25,TB=.028,BZ=-.62,ST=[0,.7,5.6],GR=9.8;
S.floor(40,30,{map:canvasTex(1024,768,(c,w,h)=>{for(let i=0;i<26;i++){c.fillStyle=`hsl(${30+(i*7)%5} ${62+(i*5)%9}% ${66+(i*11)%7}%)`;c.fillRect(i*w/26,0,w/26+1,h);c.fillStyle='rgba(120,70,30,.16)';c.fillRect(i*w/26,0,2,h);}c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(w/2-64,h*.2,128,170);c.beginPath();c.arc(w/2,h*.2+170,62,0,7);c.stroke();c.beginPath();c.arc(w/2,h*.2+20,215,0,Math.PI);c.stroke();}),roughness:.4},0);
S.add(b=>{b.add(box(),'#ffb066',[0,4,-9],[44,9,.4]);b.add(box(),'#ff7d3c',[0,.6,-8.75],[44,1.2,.2]);for(let i=0;i<9;i++)b.add(rbox(1.5,1.9,.1,.08),i%2?'#ffd98a':'#fff3dc',[-16+i*4,5.4,-8.7]);for(let r=0;r<3;r++)b.add(rbox(18,.5,1,.06),['#5f7bf0','#6f8bff','#7f9bff'][r],[0,.35+r*.55,-5.6-r*1]);});
const fans=[];for(let i=0;i<8;i++){const f=figure(i,{s:.78});f.root.position.set(-6.4+i*1.83,.6+(i%3)*.55,-5.45-(i%3)*1);sc.add(f.root);fans.push(f);}
// ゴール
const hoop=new T.Group();sc.add(hoop);hoop.add(S.mesh(b=>{b.add(rbox(2,1.35,.08,.05),'#ffffff',[0,HY+.5,BZ-.06]);for(const [w,h,x,y] of [[.8,.05,0,.32],[.8,.05,0,.86],[.05,.58,-.4,.59],[.05,.58,.4,.59],[2.04,.07,0,-.16],[2.04,.07,0,1.15],[.07,1.36,-1,.5],[.07,1.36,1,.5]])b.add(box(),y===.5||y<0||y>1?'#2f6fe4':'#ee3a34',[x,HY+y,BZ],[w,h,.03]);b.add(box(),'#8b97b8',[0,HY,-.55],[.2,.08,.16]);b.add(cyl(1,1,1,12),'#8b97b8',[0,HY/2+.1,BZ-.5],[.11,HY+.5,.11]);b.add(box(),'#8b97b8',[0,HY+.4,BZ-.3],[.1,.1,.5]);b.add(rbox(1.5,.28,1.1,.08),'#5c6785',[0,.14,BZ-.6]);}));
hoop.add(S.mesh(b=>b.add(tor(RR,TB,10,36),'#ff5a2a',[0,HY,0],1,[Math.PI/2,0,0])));
const net=new T.Group();net.position.y=HY;hoop.add(net);{const P=[],n=12,L=5;for(let i=0;i<n;i++)for(let j=0;j<L;j++){const q=(a,k)=>{const r=RR*(1-k*.1),t=a/n*6.283;return[Math.sin(t)*r,-k*.13,Math.cos(t)*r];};P.push(...q(i,j),...q(i+(j%2?-.5:.5),j+1),...q(i,j),...q(i+(j%2?.5:-.5),j+1));}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));net.add(new T.LineSegments(g,new T.LineBasicMaterial({color:'#ffffff'})));}
const ball=S.add(b=>{b.add(sph(26),'#ff8f2a',[0,0,0],BR);for(const r of [[0,0,0],[0,Math.PI/2,0],[Math.PI/2,0,0]])b.add(tor(1,.03,6,36),'#4a2614',[0,0,0],[BR*.985,BR*.985,BR*.985],r);for(const k of [-1,1])b.add(tor(1,.035,6,30),'#4a2614',[k*BR*.62,0,0],[BR*.78,BR*.78,BR*.78],[0,Math.PI/2,0]);});
const dots=Array.from({length:9},(_,i)=>{const m=new T.Mesh(sph(8),new T.MeshBasicMaterial({color:'#fff',toneMapped:false,transparent:true,opacity:.9-i*.07}));m.scale.setScalar(.06);m.visible=false;sc.add(m);return m;});
let b,mode='menu',lv=0,shots=10,goals=0,comb=0,scd=false,hx=0,hd=1,hs=0,drag=null,t0=0,me=null,swish=0,touched=false;
const best=()=>+store.get('basket-best-'+lv,0);
function hud(){U.hud(`<div class="score">のこり <b>${shots}</b></div><span class="sp"></span>${comb>1?`<div class="score">れんぞく <b>${comb}</b></div>`:''}<div class="score"><img src="${pic('star')}" alt=""><b>${goals}</b></div>`);}
function rest(){b={x:rnd(-1,1)*(lv?1.2:.0),y:ST[1],z:ST[2],vx:0,vy:0,vz:0,sp:0};mode='aim';scd=touched=false;}
function vel(dx,dy){const H=S.proj(new T.Vector3(hx,HY+.35,0)),P=S.proj(new T.Vector3(b.x,b.y,b.z)),sA=Math.atan2(H.x-P.x,P.y-H.y),a=Math.atan2(dx,-dy),er=cl(a-sA,-.9,.9)*.42,f=1+(cl(-dy/(S.h*.3),.55,1.5)-1)*.24;const ap=HY+1.35,vy=Math.sqrt(2*GR*(ap-b.y)),t=vy/GR+Math.sqrt(2*(ap-HY)/GR),D=Math.hypot(hx-b.x,b.z),g=Math.atan2(hx-b.x,b.z)+er;return[Math.sin(g)*D/t*f,vy*Math.sqrt(f),-Math.cos(g)*D/t*f];}
U.cv.addEventListener('pointerdown',e=>{if(mode!=='aim')return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};try{U.cv.setPointerCapture(e.pointerId);}catch(_){}});
U.cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,on=dy<-20&&mode==='aim';const v=on&&vel(dx,dy);dots.forEach((d,i)=>{d.visible=on;if(on){const t=(i+1)*.075;d.position.set(b.x+v[0]*t,b.y+v[1]*t-GR*t*t/2,b.z+v[2]*t);}});});
const end=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;dots.forEach(d=>d.visible=false);if(e.type==='pointerup'&&dy<-24&&mode==='aim')shoot(dx,dy);};U.cv.addEventListener('pointerup',end);U.cv.addEventListener('pointercancel',end);
function shoot(dx,dy){[b.vx,b.vy,b.vz]=vel(dx,dy);mode='fly';t0=S.t;shots--;U.tip('');hud();me.happy(.5);K.tone(300,.14,'sine',.1,0,2);}
function hitN(nx,ny,nz,e){const v=b.vx*nx+b.vy*ny+b.vz*nz;if(v<0){b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;b.vz-=(1+e)*v*nz;if(v<-.6){noise(.12,Math.min(.4,-v*.07),520,3);K.tone(190,.1,'triangle',.06);}touched=true;}}
function step(dt){const py=b.y;b.vy-=GR*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  // リング
  const dx=b.x-hx,r=Math.hypot(dx,b.z)||1e-6,cx=hx+dx/r*RR,cz=b.z/r*RR,ex=b.x-cx,ey=b.y-HY,ez=b.z-cz,d=Math.hypot(ex,ey,ez),m=BR+TB;if(d<m&&d>1e-6){b.x=cx+ex/d*m;b.y=HY+ey/d*m;b.z=cz+ez/d*m;hitN(ex/d,ey/d,ez/d,.42);}
  // ボード
  const qx=cl(b.x,hx-1,hx+1),qy=cl(b.y,HY-.18,HY+1.18),qz=cl(b.z,BZ-.1,BZ),fx=b.x-qx,fy=b.y-qy,fz=b.z-qz,q=Math.hypot(fx,fy,fz);if(q<BR&&q>1e-6){b.x=qx+fx/q*BR;b.y=qy+fy/q*BR;b.z=qz+fz/q*BR;hitN(fx/q,fy/q,fz/q,.55);}
  if(b.y<BR){b.y=BR;if(b.vy<-1){noise(.12,Math.min(.35,-b.vy*.05),160,1);K.tone(110,.1,'sine',.14);}b.vy=Math.abs(b.vy)*.66;b.vx*=.8;b.vz*=.8;}
  if(!scd&&py>=HY&&b.y<HY&&Math.hypot(b.x-hx,b.z)<RR-.06){scd=true;goals++;comb++;swish=1;b.vx*=.25;b.vz*=.25;b.vy*=.55;noise(.3,.35,3200,.7);K.yay(false);const t=!touched?'スパッ！':comb>2?comb+'れんぞく！':'ゴール！';U.say(t);K.say(touched?'ゴール！':'すごい！');S.burst(hx,HY,.1,34,['#ff5a2a','#ffd23f','#6fd3ff','#8ee05a','#ff8fb8'],5,.09);fans.forEach((f,i)=>S.tw(.01,()=>{},()=>f.happy(1.5),i*.04));me.happy(1.5);if(lv)hs=Math.min(2.6,(hs||.6)+.22*lv);hud();}}
function finish(){mode='end';const o=best(),nb=goals>o;if(nb)store.set('basket-best-'+lv,goals);K.yay(goals>=5);U.hud('');menu(`${goals}ゴール！`,nb?'じこベスト！':'さいこう '+o+'ゴール');}
function start(l){lv=l;goals=comb=0;shots=10;hx=0;hs=l===2?1:0;if(me)sc.remove(me.root);me=figure(U.char,{s:.8});sc.add(me.root);rest();hud();U.tip('ボールを うえへ はらって シュート！');}
function menu(t='ふわっと シュート',s='ゆびで ボールを うえに はらおう（10かい）'){U.menu({title:t,sub:s,pick:true,choices:[{t:'とまる ゴール',stars:1,s:'うごかない',on:()=>start(0)},{t:'うごく ゴール',stars:2,s:'いれると うごく',on:()=>start(1)},{t:'はやい ゴール',stars:3,s:'どんどん はやく',on:()=>start(2)}]});}
b={x:0,y:ST[1],z:ST[2],vx:0,vy:0,vz:0};
S.run((dt,t)=>{fans.forEach(f=>f.tick(dt));if(hs&&mode!=='menu'){hx+=hd*hs*dt;if(Math.abs(hx)>1.9)hd=-Math.sign(hx);}hoop.position.x=hx;
  if(mode==='fly'){for(let i=0;i<8;i++)step(dt/8);const w=t-t0;if((scd&&w>2.1)||(!scd&&(w>2.3||(b.y<.5&&w>1.5)))){if(!scd){comb=0;K.oops();U.say('おしい！','#7DDCFF');hud();}if(shots<=0){mode='wait';setTimeout(finish,1500);}else rest();}}
  ball.position.set(b.x,b.y,b.z);ball.rotation.x-=(mode==='fly'?7:0)*dt;if(mode==='aim'&&!drag)ball.position.y+=Math.sin(t*3)*.04;
  if(me){me.tick(dt);if(mode==='aim')me.root.position.set(b.x-.75,0,b.z+.1);me.root.rotation.y=Math.PI-.35;}
  swish=Math.max(0,swish-dt*1.6);net.scale.set(1-Math.sin(swish*9)*swish*.22,1+Math.sin(swish*12)*swish*.4,1-Math.sin(swish*9)*swish*.22);
  if(mode==='menu'||mode==='end')S.look(Math.sin(t*.25)*3,3.2,7.6,0,2.4,0,.04);else{const tl=S.tall;S.look(b.x*(mode==='aim'?.5:0),tl?2.7:2.1,tl?12:9.4,hx*.15,tl?2.2:2.15,0,.08);}});
menu();U.ready();window.__g={S,get mode(){return mode;},get goals(){return goals;},get shots(){return shots;},start,shoot,get b(){return b;}};
