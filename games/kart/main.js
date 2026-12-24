import * as T from '../../shared/vendor/three.module.min.js';
import {Builder,sph,cyl,cone,tor,rbox,box,solidMat,glowMat,canvasTex} from './geo.js';
import {CHARS,KARTS,makeKart} from './models.js';
import {COURSES,Track,wrapA} from './track.js';
import {buildWorld,skyMesh,getGlow} from './world.js';
import * as A from './audio.js';
const $=i=>document.getElementById(i),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('kart-'+k));return v==null?d:v;}catch(e){return d;}},set(k,v){try{localStorage.setItem('kart-'+k,JSON.stringify(v));}catch(e){}}};
const LEVELS=[{name:'ゆっくり',sub:'はじめてさん',sp:.84,ai:.95},{name:'ふつう',sub:'いつもの はやさ',sp:1,ai:.99},{name:'つよい',sub:'びゅんびゅん',sp:1.13,ai:1.03}];
const PTS=[15,12,10,8,6,4,2,1];
// ---- 描画 ----
const cv=$('cv');let quality=/iPhone|iPad|Android/.test(navigator.userAgent)?1:2;
let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('nogl').hidden=false;$('boot').hidden=true;throw e;}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=.82;
let ratio=Math.min(devicePixelRatio||1,quality>1?2:1.6);
const cam=new T.PerspectiveCamera(62,1,.3,1500);
function fit(){const w=innerWidth,h=innerHeight;gl.setPixelRatio(ratio);gl.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const l=$('lines');l.width=w/2;l.height=h/2;document.body.classList.toggle('tall',h>w);}
addEventListener('resize',fit);
const envs={};function env(th){const k=th.top;if(envs[k])return envs[k];const s=new T.Scene();s.add(skyMesh(th.top,th.hor,th.sunDir,th.sun,0));const g=new T.Mesh(new T.CircleGeometry(700,24),new T.MeshBasicMaterial({color:th.land?th.land[0]:'#dfe8ff'}));g.rotation.x=-Math.PI/2;g.position.y=-30;s.add(g);const p=new T.PMREMGenerator(gl),t=p.fromScene(s,.02,.1,1000).texture;p.dispose();return envs[k]=t;}
// ---- ショールーム（えらぶ画面・表彰台） ----
const show=(()=>{const sc=new T.Scene(),bg=canvasTex(8,256,(c)=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#1a3fb8');g.addColorStop(.55,'#3f86f5');g.addColorStop(1,'#9fd8ff');c.fillStyle=g;c.fillRect(0,0,8,256);});sc.background=bg;
  sc.add(new T.HemisphereLight('#dfeaff','#7f9be0',1.5));const l=new T.DirectionalLight('#fff4dc',3);l.position.set(5,9,7);l.castShadow=true;l.shadow.mapSize.set(1024,1024);const c=l.shadow.camera;c.left=c.bottom=-7;c.right=c.top=7;l.shadow.bias=-.0006;l.shadow.normalBias=.03;sc.add(l);const r=new T.DirectionalLight('#8fd2ff',1.6);r.position.set(-6,4,-6);sc.add(r);
  const b=new Builder();b.add(cyl(1,1.04,1,48),'#ffffff',[0,-.25,0],[3,.5,3]);b.add(tor(3.02,.09,8,60),'#ffcf33',[0,-.02,0],1,[Math.PI/2,0,0],true);const disc=b.mesh();disc.children[0].receiveShadow=true;disc.children[0].castShadow=false;sc.add(disc);
  const fl=new T.Mesh(new T.CircleGeometry(40,48),new T.MeshStandardMaterial({color:'#3f74e6',roughness:.35}));fl.rotation.x=-Math.PI/2;fl.position.y=-.55;fl.receiveShadow=true;sc.add(fl);
  // うしろの 流れる帯
  const bars=[];for(let i=0;i<9;i++){const m=new T.Mesh(new T.PlaneGeometry(1.3,22),new T.MeshBasicMaterial({color:i%2?'#ffffff':'#8fd0ff',transparent:true,opacity:.09,depthWrite:false}));m.position.set(-14+i*3.6,3,-9);m.rotation.z=-.42;sc.add(m);bars.push(m);}
  const pod=new T.Group();{const p=new Builder();[[0,1.5,'#ffcf33'],[-3.3,1,'#dbe3f2'],[3.3,.65,'#e8a468']].forEach(([x,h,k])=>p.add(rbox(3.1,h,3,.12),k,[x,h/2-.5,0]));pod.add(p.mesh());const nt=['1','2','3'];[[0,1.5],[-3.3,1],[3.3,.65]].forEach(([x,h],i)=>{const t=canvasTex(64,64,c=>{c.fillStyle='#ffffff';c.beginPath();c.arc(32,32,30,0,7);c.fill();c.fillStyle='#1c2238';c.font="900 44px 'M PLUS Rounded 1c',sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText(nt[i],32,35);});const m=new T.Mesh(new T.PlaneGeometry(.62,.62),new T.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,h/2-.5,1.52);pod.add(m);});}
  pod.visible=false;sc.add(pod);let cur=null,ang=.6,vy=0,y=0,tops=[];
  return{sc,pod,disc,set(ch,kt){if(cur)sc.remove(cur.root);cur=makeKart(ch,kt);sc.add(cur.root);y=1.1;vy=0;},podium(list){this.clear();disc.visible=false;pod.visible=true;tops=list.slice(0,3).map((e,i)=>{const m=makeKart(CHARS[e.c],KARTS[e.k]);m.root.position.set([0,-3.3,3.3][i],[1,.5,.15][i],0);m.root.rotation.y=[0,.25,-.25][i];sc.add(m.root);return m;});},clear(){tops.forEach(m=>sc.remove(m.root));tops=[];pod.visible=false;disc.visible=true;if(cur){sc.remove(cur.root);cur=null;}},
    step(t,dt,mode){bars.forEach((m,i)=>m.position.x=-16+((i*3.6+t*1.1)%32.4));if(cur){ang+=dt*.55;vy-=dt*14;y=Math.max(0,y+vy*dt);if(y===0&&vy<-1)vy=-vy*.35;cur.root.position.y=y;cur.root.rotation.y=ang;cur.head.rotation.z=Math.sin(t*3)*.07;cur.head.rotation.y=Math.sin(t*1.3)*.2;cur.wheels.forEach(w=>w.m.rotation.x=t*3);}
      tops.forEach((m,i)=>{m.tilt.position.y=Math.abs(Math.sin(t*4+i))*(i?.12:.35);m.head.rotation.z=Math.sin(t*6+i)*.15;});
      const tall=innerHeight>innerWidth;cam.fov=mode==='pod'?(tall?66:36):(tall?46:33);cam.updateProjectionMatrix();if(mode==='pod'){cam.position.set(Math.sin(t*.3)*1.2,2.6,tall?18:12);cam.lookAt(0,tall?.6:1.5,0);cam.clearViewOffset();}else{cam.position.set(0,2.5,9.6);cam.lookAt(0,.75,0);const w=innerWidth,h=innerHeight;if(tall)cam.setViewOffset(w,h,0,h*.17,w,h);else cam.setViewOffset(w,h,w*.2,h*.02,w,h);}cam.updateProjectionMatrix();}};})();
// ---- つぶ（けむり・火花・はなふぶき） ----
class Puffs{constructor(n,mat){this.n=n;this.m=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat,n);this.m.frustumCulled=false;this.p=Array.from({length:n},()=>({l:0}));this.c=0;this.M=new T.Matrix4();const z=new T.Matrix4().makeScale(0,0,0),w=new T.Color('#ffffff');for(let i=0;i<n;i++){this.m.setMatrixAt(i,z);this.m.setColorAt(i,w);}this.col=new T.Color();}
  add(x,y,z,vx,vy,vz,l,s,c,g=0,grow=0){const i=this.c=(this.c+1)%this.n;Object.assign(this.p[i],{x,y,z,vx,vy,vz,l,L:l,s,g,grow});this.m.setColorAt(i,this.col.set(c));this.m.instanceColor.needsUpdate=true;}
  step(dt){for(let i=0;i<this.n;i++){const p=this.p[i];if(p.l<=0){if(!p.z0){p.z0=1;this.M.makeScale(0,0,0);this.m.setMatrixAt(i,this.M);}continue;}p.z0=0;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const u=Math.max(0,p.l/p.L),s=p.s*(p.grow?(.4+(1-u)*p.grow)*Math.min(1,u*2.5):u);this.M.makeScale(s,s,s);this.M.setPosition(p.x,p.y,p.z);this.m.setMatrixAt(i,this.M);}this.m.instanceMatrix.needsUpdate=true;}}
// ---- レース ----
const ITEMS={soda:'しゅわしゅわ ソーダ',soda3:'ソーダ 3ぼん',bubble:'まもりの バブル',mochi:'ぺったん おもち',nut:'ころころ どんぐり',wind:'ぐるぐる つむじかぜ'};
const TOPS=['#4fd2ff','#ffb02e','#d07bff'];
const S={mode:'boot',R:null,sel:{c:store.get('char',0),k:store.get('kart',0),lv:store.get('lv',0),crs:0},assist:store.get('assist',true),cup:null,t:0,paused:false};
const inp={l:0,r:0,ax:0,drift:false,item:false,brake:false};
const geoItem={};
function itemMeshes(){if(geoItem.box)return geoItem;const b=new Builder();b.add(sph(8),'#ffcf33',[0,0,0],1);
  const st=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.27:.6;st[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}const sg=new T.ExtrudeGeometry(st,{depth:.14,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2});sg.translate(0,0,-.07);geoItem.star=sg;
  geoItem.starM=new T.MeshStandardMaterial({color:'#ffd23f',emissive:'#ff9d00',emissiveIntensity:.55,roughness:.3});
  geoItem.box=new T.OctahedronGeometry(1.05,1);const tx=canvasTex(128,64,(c)=>{const g=c.createLinearGradient(0,0,128,64);['#ff6f91','#ffd23f','#6fe08a','#5fc8ff','#c08bff'].forEach((k,i)=>g.addColorStop(i/4,k));c.fillStyle=g;c.fillRect(0,0,128,64);});geoItem.boxM=new T.MeshStandardMaterial({map:tx,transparent:true,opacity:.86,roughness:.08,metalness:.25,emissive:'#ffffff',emissiveIntensity:.16});
  const n=new Builder();n.add(sph(14),'#c98a45',[0,.55,0],[.5,.62,.5]);n.add(sph(14),'#7a4a26',[0,.88,0],[.56,.38,.56]);n.add(cyl(1,1,1,6),'#5d3719',[0,1.32,0],[.07,.26,.07]);geoItem.nut=()=>n.mesh();const m=new Builder();m.add(sph(16),'#ffffff',[0,.2,0],[1.15,.42,1.15]);m.add(sph(14),'#fff1f5',[0,.5,0],[.7,.32,.7]);for(const k of [-1,1])m.add(sph(6),'#1c2238',[k*.22,.62,.55],.07);geoItem.mochi=()=>m.mesh();return geoItem;}
class Race{
  constructor(def,entries,lv,opt={}){
    this.def=def;this.lv=lv;this.demo=!!opt.demo;this.tr=new Track(def);this.w=buildWorld(this.tr,quality);const sc=this.sc=this.w.sc;this.t=0;this.state='grid';this.cd=this.demo?0:-4.2;this.laps=def.laps;this.nuts=[];this.mochis=[];this.shake=0;this.orders=[];
    sc.environment=env(this.w.th);sc.environmentIntensity=this.w.th.env*.42;
    this.puff=new Puffs(150,new T.MeshLambertMaterial({transparent:true,opacity:.6,emissive:'#8a93a8'}));this.spark=new Puffs(150,new T.MeshBasicMaterial({toneMapped:false}));sc.add(this.puff.m,this.spark.m);
    this.ks=entries.map((e,i)=>{const ch=CHARS[e.c],kt=KARTS[e.k],g=makeKart(ch,kt);sc.add(g.root);const row=Math.floor(i/2),s=this.tr.len-9-row*5.4-(i%2)*2.4,lat=i%2?3:-3,p=this.tr.at(s,lat),st=ch.st.map((v,j)=>v+kt.st[j]);
      return{e,me:!!e.me&&!this.demo,ch,g,x:p.x,z:p.z,y:p.y,vy:0,air:false,big:false,h:p.h,vd:p.h,spd:0,i:p.i,s,lat,dist:s-this.tr.len,lap:0,dd:0,charge:0,cl:0,boost:0,bp:1.36,item:null,roll:0,cnt:0,spin:0,stick:0,shield:0,wind:0,star:0,inv:0,steer:0,prevD:false,rank:i+1,fin:0,
        top:(26.2+st[0]*.55)*LEVELS[lv].sp,acc:.62+st[1]*.16,turn:1.16+st[2]*.075,off:kt.id==='bug'?.74:.55,ai:{sk:LEVELS[lv].ai*(1.015-.022*e.sk),lane:rnd(-3.5,3.5),lt:0,it:0,ph:rnd(0,6)}};});
    this.me=this.demo?this.ks[3]:this.ks.find(k=>k.me);
    const G=itemMeshes();this.boxes=[];this.tr.items.forEach(i=>{const n=5;for(let q=0;q<n;q++){const lat=(q-(n-1)/2)*(this.tr.half*2-3.4)/(n-1),p=this.tr.at(i*this.tr.ds,lat);this.boxes.push({x:p.x,y:p.y+1.35,z:p.z,off:0});}});
    this.stars=[];const n=13;for(let k=0;k<n;k++){const i=Math.floor((k+.45)/n*this.tr.n),base=[0,-4.5,4.5,2.5,-2.5][k%5];if([...this.tr.items,...this.tr.ramps].some(q=>Math.abs(q-i)<9))continue;for(let q=0;q<5;q++){const p=this.tr.at((i+q*1.7)*this.tr.ds,base+Math.sin(q*.8+k)*1.2);this.stars.push({x:p.x,y:p.y+.95,z:p.z,off:0});}}
    this.boxM=new T.InstancedMesh(G.box,G.boxM,this.boxes.length);this.coreM=new T.InstancedMesh(G.star,G.starM,this.boxes.length);this.starM=new T.InstancedMesh(G.star,G.starM,this.stars.length);[this.boxM,this.coreM,this.starM].forEach(m=>{m.frustumCulled=false;sc.add(m);});
    this.windM=new T.Group();for(let i=0;i<4;i++){const m=new T.Mesh(new T.TorusGeometry(1.5+i*.55,.13,6,26,Math.PI*1.5),new T.MeshBasicMaterial({color:i%2?'#ffffff':'#a8f0ff',transparent:true,opacity:.75}));m.rotation.x=Math.PI/2;m.position.y=.3+i*.75;m.userData.k=i;this.windM.add(m);}this.windM.visible=false;sc.add(this.windM);
    this.cd0=null;this.camH=this.me.h;this.camP=new T.Vector3();this.fov=62;this.draft=0;this.draw(0);
  }
  rank(){const o=this.ks.slice().sort((a,b)=>(a.fin&&b.fin)?a.fin-b.fin:a.fin?-1:b.fin?1:b.dist-a.dist);o.forEach((k,i)=>k.rank=i+1);this.order=o;}
  burst(k,n,cols,sp=6,up=5,s=.22){for(let i=0;i<n;i++){const a=Math.random()*6.3;this.spark.add(k.x,k.y+.9,k.z,Math.cos(a)*sp*Math.random(),up*Math.random()+1,Math.sin(a)*sp*Math.random(),.5+Math.random()*.5,s,cols[i%cols.length],9);}}
  dash(k,t,p=1.38){k.boost=Math.max(k.boost,t);k.bp=p;k.spd=Math.max(k.spd,k.top*1.12);if(k.me){A.fx('boost');this.shake=Math.max(this.shake,.18);}}
  hurt(k,kind){if(k.inv>0||k.wind>0||k.rain>0)return;if(k.shield>0){k.shield=0;k.inv=1;this.burst(k,16,['#9fe8ff','#ffffff']);if(k.me)A.fx('shield');return;}
    if(kind==='mochi'){k.stick=1.3;k.spd*=.4;}else{k.spin=1.05;k.spd*=.45;}k.inv=2.6;k.dd=0;k.charge=k.cl=0;k.boost=0;this.burst(k,18,['#ffcf33','#ffffff','#ff7a4f']);if(k.me){A.fx(kind==='mochi'?'mochi':'hit');this.shake=.5;navigator.vibrate&&navigator.vibrate(80);toast(kind==='mochi'?'ぺたっ！':'くるくる〜！');}}
  use(k){if(!k.item||k.roll>0||k.spin>0)return;const it=k.item;if(it==='soda')this.dash(k,1.35);else if(it==='soda3'){this.dash(k,1.25);k.cnt--;if(k.cnt>0){if(k.me)hudItem(k);return;}}
    else if(it==='bubble'){k.shield=14;if(k.me)A.fx('shield');}else if(it==='wind'){k.wind=4;if(k.me)A.fx('wind');}
    else if(it==='mochi'){const p=this.tr.at(k.s-4,k.lat),m=itemMeshes().mochi();m.position.set(p.x,p.y,p.z);m.rotation.y=p.h;this.sc.add(m);this.mochis.push({m,x:p.x,z:p.z,t:26,by:k,g:.6});if(k.me)A.fx('mochi');}
    else if(it==='nut'){const m=itemMeshes().nut();this.sc.add(m);const tg=this.ks.filter(o=>o!==k&&!o.fin&&o.dist>k.dist&&o.dist-k.dist<110).sort((a,b)=>a.dist-b.dist)[0];this.nuts.push({m,s:k.s+3,lat:k.lat,t:6,by:k,tg,x:0,z:0});if(k.me)A.fx('nut');if(tg&&tg.me){toast('うしろから どんぐり！',1);A.fx('warn');}}
    k.item=null;if(k.me)hudItem(k);}
  give(k){if(k.item||k.roll>0)return;const r=k.rank;const w=r<=2?{bubble:4,mochi:5,nut:1.5,soda:1}:r<=5?{soda:3,nut:3.5,bubble:1.5,mochi:1,soda3:1.5}:{soda:2,soda3:4,nut:2,wind:4};let q=Math.random()*Object.values(w).reduce((a,b)=>a+b);for(const n in w){q-=w[n];if(q<=0){k.next=n;break;}}k.next=k.next||'soda';k.roll=k.me?1.1:.8;if(k.me)A.fx('box');}
  aiCtl(k,dt){const a=k.ai,tr=this.tr;a.lt-=dt;if(a.lt<=0){a.lt=rnd(1.5,4);a.lane=rnd(-1,1)*3.2;}
    const la=8+k.spd*.36,p0=tr.at(k.s+la);let lat=clamp(tr.line[p0.i]*.8+a.lane,-tr.half+1.5,tr.half-1.5);
    for(const m of this.mochis){const d=Math.hypot(m.x-k.x,m.z-k.z);if(d<20&&d>2){const pr=tr.project(m.x,m.z,k.i,14);if(Math.abs(pr.lat-lat)<2.4)lat=pr.lat+(pr.lat>0?-3.2:3.2);}}
    const p=tr.at(k.s+la,lat),want=Math.atan2(p.x-k.x,p.z-k.z),e=wrapA(want-k.h),cv=Math.abs(tr.k[p0.i]);
    if(k.item&&!k.roll&&this.state==='race'){a.it-=dt;if(a.it<=0){this.use(k);a.it=rnd(.6,3);}}else a.it=rnd(.8,4.5);
    let f=a.sk*(1+Math.sin(this.t*.35+a.ph)*.012);if(!this.demo&&!k.me){const gap=k.dist-this.me.dist;f*=gap>0?1-clamp(gap/[420,650,900][this.lv],0,[.13,.08,.05][this.lv]):1+clamp(-gap/500,0,.09);}
    return{steer:clamp(-e*2.6,-1,1),drift:cv>.0165&&k.spd>k.top*.6,f,ai:true};}
  step(dt){
    this.t+=dt;const tr=this.tr;if(this.state==='grid'){const b=Math.ceil(-this.cd);this.cd+=dt;const n=Math.ceil(-this.cd);if(n!==b&&n<=3&&n>=1)count(n);if(this.cd>=0){this.state='race';this.t=0;if(!this.demo){count(0);A.music(this.def.id);}this.ks.forEach(k=>{if(k.me?(k.pre>.12&&k.pre<1.15):Math.random()<.3){this.dash(k,k.me?1.1:.5);if(k.me)toast('ロケット スタート！');}});}
      if(inp.drift)this.me.pre=(this.me.pre||0)+dt;else this.me.pre=0;}
    const go=this.state==='race';
    for(const k of this.ks){
      const auto=!k.me||k.fin;const c=auto?this.aiCtl(k,dt):{steer:clamp(inp.r-inp.l+inp.ax,-1,1),drift:inp.drift,f:1};
      k.steer+=(c.steer-k.steer)*(1-Math.exp(-dt*(auto?9:13)));for(const q of ['spin','stick','shield','wind','inv','boost','rain'])k[q]=Math.max(0,(k[q]||0)-dt);
      if(k.roll>0){k.roll-=dt;if(k.me){k.rt=(k.rt||0)-dt;if(k.rt<=0){k.rt=.08;A.fx('roll');hudRoll();}}if(k.roll<=0){k.roll=0;k.item=k.next;k.next=null;k.cnt=k.item==='soda3'?3:1;if(k.me){A.fx('get');hudItem(k);toast(ITEMS[k.item]);}}}
      const off=Math.abs(k.lat)>tr.half+.9&&!k.air&&!k.big;k.offr=off;
      // はやさ
      let top=k.top*c.f*(1+(k.wind>0?.16:0));if(k.boost>0)top=k.top*k.bp*(auto?Math.max(.95,c.f):1);else if(off&&!(k.rain>0))top*=k.off;if(k.stick>0)top*=.34;if(k.spin>0)top*=.12;if(!go)top=0;if(!auto&&inp.brake)top*=.18;
      k.spd+=(top-k.spd)*(1-Math.exp(-dt*(top>k.spd?(k.boost>0?5:k.acc):(off?2.4:k.boost>0?1:1.5))));if(!go)k.spd=0;
      // ドリフト
      const press=c.drift&&!k.prevD;k.prevD=c.drift;
      if(go&&k.spin<=0&&k.stick<=0){
        if(press&&k.big&&k.air&&!k.trick&&!auto){k.trick=1;A.fx('charge',3);this.burst(k,14,['#ffd23f','#ff6f91','#5fc8ff']);}
        else if(press&&!k.air&&!auto){k.vy=3.4;k.air=true;k.hop=1;A.fx('hop');}
        if(c.drift&&!k.dd&&k.spd>k.top*.45&&(!k.air||auto)&&Math.abs(k.steer)>(auto?.12:.28)){k.dd=Math.sign(k.steer);k.charge=0;k.cl=0;}
      }
      if(k.dd){if(!c.drift||k.spd<k.top*.3){if(k.cl&&go&&c.drift===false){this.dash(k,[0,.6,1.15,1.9][k.cl]*(auto?.45:1));if(k.me)toast(['','ミニダッシュ！','スーパーダッシュ！','ウルトラダッシュ！'][k.cl]);}k.dd=0;k.charge=0;k.cl=0;}
        else{k.charge+=dt*(.75+.55*Math.max(0,k.steer*k.dd))*(off?.3:1);const l=k.charge>2.7?3:k.charge>1.55?2:k.charge>.7?1:0;if(l>k.cl){k.cl=l;if(k.me)A.fx('charge',l);}}}
      // むき
      let yaw=k.steer*k.turn*Math.min(1,k.spd/8);if(k.dd&&!auto)yaw=(k.dd*k.turn*.8+k.steer*k.turn*.5)*Math.min(1,k.spd/10);if(auto)yaw=k.steer*1.75*Math.min(1,k.spd/7);if(k.spin>0)yaw=0;
      k.h-=yaw*dt;
      if(!auto&&go){const a=tr.at(k.s+k.spd*.32),er=wrapA(a.h-k.h),lz=Math.abs(k.steer)<.2;
        if(S.assist){if(lz&&!k.dd){k.h+=tr.k[k.i]*k.spd*.8*dt+er*1.5*dt;}const m=Math.abs(k.lat)-(tr.half-2.2);if(m>0){const out=Math.sign(k.lat)*wrapA(tr.h[k.i]-k.vd);if(out>-.12)k.h+=Math.sign(k.lat)*Math.min(1.9,m*.75)*dt;}}
        else if(lz&&!k.dd)k.h+=er*.35*dt;}
      const grip=k.dd?(this.def.ice?3.2:4.6):(this.def.ice?4.6:auto?12:10);k.vd+=wrapA(k.h-k.vd)*(1-Math.exp(-dt*grip));
      if(k.dd&&!auto){const sl=wrapA(k.h-k.vd);k.vd+=clamp(sl,-.05,.05);}
      const px=k.x,pz=k.z;k.x+=Math.sin(k.vd)*k.spd*dt;k.z+=Math.cos(k.vd)*k.spd*dt;
      let pr=tr.project(k.x,k.z,k.i);
      if(Math.abs(pr.lat)>tr.limit){const sg=Math.sign(pr.lat),q=tr.at(pr.s,sg*tr.limit);k.x=q.x;k.z=q.z;const into=Math.abs(wrapA(k.vd-pr.h));if(into>.12&&!k.wallT){k.spd*=1-Math.min(.45,into*.5);if(k.me){A.fx('bump');this.shake=.22;}for(let i=0;i<6;i++)this.spark.add(k.x,k.y+.6,k.z,rnd(-4,4),rnd(1,5),rnd(-4,4),.4,.13,'#ffe28a',10);k.wallT=.3;}
        k.h+=wrapA(pr.h-k.h)*Math.min(1,dt*7);k.vd+=wrapA(pr.h+sg*.12-k.vd)*Math.min(1,dt*14);pr.lat=sg*tr.limit;}k.wallT=Math.max(0,(k.wallT||0)-dt);
      let ds=pr.s-k.s;if(ds<-tr.len/2)ds+=tr.len;if(ds>tr.len/2)ds-=tr.len;const i0=k.i;k.dist+=ds;k.s=((pr.s%tr.len)+tr.len)%tr.len;k.i=pr.i;k.lat=pr.lat;k.slope=pr.slope;k.back=Math.abs(wrapA(k.h-pr.h))>1.9;
      if(k.me&&k.back&&go){k.bt=(k.bt||0)+dt;if(k.bt>1.2){k.h=pr.h;k.vd=pr.h;k.bt=0;}}else k.bt=0;
      // たかさ
      let gy=pr.y;for(const r of tr.ramps){let q=k.i-r;if(q>tr.n/2)q-=tr.n;const zz=(pr.s-r*tr.ds);if(zz>-6.2&&zz<=.4&&Math.abs(k.lat)<tr.half*.75){gy=pr.y+Math.min(1,(zz+6)/6)*1.7;if(zz>-1&&!k.big&&!k.jm&&k.spd>8){k.vy=7.2+k.spd*.12;k.air=true;k.big=true;k.trick=0;k.jm=1.5;if(k.me)A.fx('hop');}}}k.jm=Math.max(0,(k.jm||0)-dt);
      if(k.air){k.vy-=24*dt;k.y+=k.vy*dt;if(k.y<=gy&&k.vy<0){k.y=gy;k.air=false;if(k.big){if(k.trick||(auto&&Math.random()<.5)){this.dash(k,auto?.4:.9);if(k.me)toast('ジャンプ わざ！');}if(k.me)A.fx('land');for(let i=0;i<8;i++)this.puff.add(k.x,k.y+.2,k.z,rnd(-4,4),rnd(.5,2),rnd(-4,4),.6,.5,'#ffffff',0,1.6);}k.big=false;k.trick=0;k.vy=0;}}else k.y=gy;
      // しかけ
      if(go)for(const p of this.w.pads){let q=(k.s-p.i*tr.ds);if(Math.abs(q)<3.2&&Math.abs(k.lat-p.lat)<2.8&&!k.air&&k.boost<.6)this.dash(k,.95);}
      if(go&&!k.fin){for(const b of this.boxes)if(b.off<=0&&Math.abs(b.x-k.x)<1.9&&Math.abs(b.z-k.z)<1.9){b.off=3.5;this.burst({x:b.x,y:b.y-.8,z:b.z},14,['#ff6f91','#ffd23f','#6fe08a','#5fc8ff','#c08bff'],7,6);this.give(k);}
        if(k.me){const rr=k.wind>0?5.5:1.75;for(const s of this.stars)if(s.off<=0&&Math.hypot(s.x-k.x,s.z-k.z)<rr&&k.y<s.y+1.6){s.off=9;k.star++;A.fx('star',k.star);this.burst({x:s.x,y:s.y-.6,z:s.z},5,['#ffd23f','#ffffff'],3,4,.13);if(k.star>=10){k.star=0;k.rain=3;this.dash(k,3,1.46);toast('きらきら ダッシュ！！');A.fx('lap');}hudStar(k.star);}}
        for(const m of this.mochis)if(m.g<=0&&Math.hypot(m.x-k.x,m.z-k.z)<1.75&&!k.air){m.t=0;this.hurt(k,'mochi');}
        const lap=Math.floor(k.dist/tr.len);if(lap>k.lap){k.lap=lap;if(lap>=this.laps){k.fin=this.t;if(k.me)this.finish();}else if(k.me){A.fx('lap');if(lap===this.laps-1){toast('さいごの 1しゅう！',1);setTimeout(()=>S.R===this&&this.state==='race'&&!k.fin&&A.music(this.def.id,1.14),700);}else toast((lap+1)+'しゅうめ！');}}}
    }
    // かぜに のる（まえの車のうしろ）
    const me=this.me;if(go&&me.me&&!me.fin){let d=false;for(const o of this.ks)if(o!==me){const g=o.dist-me.dist;if(g>2.5&&g<13&&Math.abs(o.lat-me.lat)<1.5&&me.spd>me.top*.8)d=true;}this.draft=d?this.draft+dt:Math.max(0,this.draft-dt*2);if(this.draft>1.4){this.draft=0;this.dash(me,.9);toast('おいかぜ ダッシュ！');}}
    // ぶつかり
    for(let a=0;a<this.ks.length;a++)for(let b=a+1;b<this.ks.length;b++){const p=this.ks[a],q=this.ks[b];const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01;if(p.wind>0&&d<4.4)this.hurt(q,'wind');if(q.wind>0&&d<4.4)this.hurt(p,'wind');
      if(d<1.75&&Math.abs(p.y-q.y)<1.4){const m=(1.75-d)/2,nx=dx/d,nz=dz/d;p.x-=nx*m;p.z-=nz*m;q.x+=nx*m;q.z+=nz*m;if((p.me||q.me)&&!(this.bt>0)&&go){A.fx('bump');this.bt=.35;this.spark.add((p.x+q.x)/2,p.y+.6,(p.z+q.z)/2,0,3,0,.35,.3,'#ffffff',4);}if(p.rain>0)this.hurt(q);if(q.rain>0)this.hurt(p);}}
    this.bt=Math.max(0,(this.bt||0)-dt);
    for(const n of this.nuts){n.t-=dt;n.s+=46*dt;if(n.tg&&!n.tg.fin){let g=n.tg.s-n.s;if(g<-tr.len/2)g+=tr.len;if(g>tr.len/2)g-=tr.len;if(g>-4)n.lat+=clamp(n.tg.lat-n.lat,-9*dt,9*dt);}const p=tr.at(n.s,n.lat);n.x=p.x;n.z=p.z;n.m.position.set(p.x,p.y+Math.abs(Math.sin(n.t*9))*.8,p.z);n.m.rotation.set(-n.t*13,0,0);if(Math.random()<.4)this.puff.add(p.x,p.y+.2,p.z,0,1,0,.4,.3,'#ffffff',0,1.4);
      for(const k of this.ks)if(k!==n.by&&!k.fin&&n.t>0&&Math.hypot(k.x-n.x,k.z-n.z)<1.8&&k.y-p.y<2){this.hurt(k,'nut');n.t=0;}for(const m of this.mochis)if(Math.hypot(m.x-n.x,m.z-n.z)<1.8){m.t=0;n.t=0;}}
    for(const m of this.mochis){m.t-=dt;m.g-=dt;m.m.scale.set(1+Math.sin(this.t*6)*.05,1-Math.sin(this.t*6)*.08,1+Math.sin(this.t*6)*.05);}
    for(const L of [this.nuts,this.mochis])for(let i=L.length-1;i>=0;i--)if(L[i].t<=0){this.sc.remove(L[i].m);L.splice(i,1);}
    this.boxes.forEach(b=>b.off-=dt);this.stars.forEach(b=>b.off-=dt);this.rank();
    if(this.state==='race'&&this.demo&&this.t>200)this.ks.forEach(k=>k.lap=0);
  }
  finish(){const k=this.me;this.finT=this.t;this.rank();A.fx('fin');A.music(null);this.burst(k,40,['#ff6f91','#ffd23f','#6fe08a','#5fc8ff'],9,10,.28);count('fin');this.camSpin=0;setTimeout(()=>S.R===this&&raceDone(this),2600);}
  draw(dt){
    const t=S.t,tr=this.tr,M=this.M||(this.M=new T.Matrix4()),Q=this.Q||(this.Q=new T.Quaternion()),E=this.E||(this.E=new T.Euler()),V=new T.Vector3(),Z=new T.Vector3();
    for(const k of this.ks){const g=k.g,r=g.root;let vis=0;if(k.dd)vis=k.dd*(k.me?.42:.24);k.va=(k.va||0)+(vis-(k.va||0))*(1-Math.exp(-dt*9));k.sp0=(k.sp0||0);const sp=k.spin>0?(1.05-k.spin)/1.05*Math.PI*4:0,tk=k.big&&k.trick?(k.tk=Math.min(1,(k.tk||0)+dt*1.9)):(k.tk=0);
      r.position.set(k.x,k.y,k.z);r.rotation.order='YXZ';k.sl=(k.sl||0)+((k.air?clamp(k.vy*.035,-.3,.35):Math.atan(k.slope||0))-(k.sl||0))*(1-Math.exp(-dt*10));r.rotation.set(-k.sl,k.h-k.va+sp+tk*Math.PI*2,0);
      g.tilt.rotation.z=k.steer*(k.dd?.02:.07)+k.va*.14+Math.sin(t*38+k.rank)*.004*Math.min(1,k.spd/10);g.tilt.rotation.x=-(k.boost>0?.09:0);g.tilt.position.y=Math.sin(t*31+k.rank*2)*.012*(k.offr?5:1);const sq=k.stick>0?.62+Math.sin(t*20)*.08:1;g.tilt.scale.set(1+(1-sq)*.4,sq,1+(1-sq)*.3);
      g.head.rotation.y=-k.steer*.45;g.head.rotation.z=k.steer*.14;for(const w of g.wheels){w.m.rotation.x=(w.m.rotation.x+k.spd*dt/w.r)%6.2832;if(w.front)w.piv.rotation.y=-k.steer*.42+(k.dd?k.va*.9:0);}
      g.bub.visible=k.shield>0;if(k.shield>0)g.bub.scale.setScalar(1+Math.sin(t*5)*.03);
      // けむり・火花
      const c=Math.cos(k.h-k.va),s=Math.sin(k.h-k.va),bx=(l,b)=>[k.x-c*l-s*b,k.z+s*l-c*b];
      if(k.dd&&!k.air&&dt){for(const l of [-.8,.8]){const [x,z]=bx(l,.95);if(k.cl){for(let i=0;i<(k.me?2:1);i++)this.spark.add(x,k.y+.15,z,rnd(-2,2)-s*k.spd*.12,rnd(1.5,4.5),rnd(-2,2)-c*k.spd*.12,.26+Math.random()*.16,.12+k.cl*.035,Math.random()<.35?'#ffffff':TOPS[k.cl-1],12);}if(Math.random()<(k.me?.45:.18))this.puff.add(x,k.y+.15,z,rnd(-1,1),rnd(.5,1.4),rnd(-1,1),.5,.42,this.def.id==='beach'?'#ffeec2':'#ffffff',0,1.7);}}
      if(k.offr&&k.spd>7&&dt&&Math.random()<.6){const [x,z]=bx(rnd(-.8,.8),1);this.puff.add(x,k.y+.15,z,rnd(-1,1),rnd(1,2.5),rnd(-1,1),.5,.34,{hill:'#9ad86c',beach:'#f3dca0',snow:'#ffffff',fes:'#6fae7c'}[this.def.id],3,1.4);}
      if(k.boost>0&&dt)for(const l of [-.27,.27]){const [x,z]=bx(l,1.65);this.spark.add(x,k.y+.78,z,-s*5+rnd(-.6,.6),rnd(0,1),-c*5+rnd(-.6,.6),.17,.3,k.rain>0?['#ff6f91','#ffd23f','#6fe08a','#5fc8ff','#c08bff'][Math.floor(Math.random()*5)]:['#ffd23f','#ff7a1f','#fff3b0'][Math.floor(Math.random()*3)]);}
    }
    const wk=this.ks.find(k=>k.wind>0);this.windM.visible=!!wk;if(wk){this.windM.position.set(wk.x,wk.y,wk.z);this.windM.children.forEach((m,i)=>m.rotation.z=-t*(9+i*2));}
    const cp=cam.position;this.boxes.forEach((b,i)=>{const s=b.off>0?0:1;E.set(.35,t*1.5+i,0);M.compose(V.set(b.x,b.y+Math.sin(t*2.4+i)*.14,b.z),Q.setFromEuler(E),Z.setScalar(s*1.05));this.boxM.setMatrixAt(i,M);E.set(0,t*3+i,0);M.compose(V,Q.setFromEuler(E),Z.setScalar(s*.85));this.coreM.setMatrixAt(i,M);});this.stars.forEach((b,i)=>{E.set(0,t*3.2+i*.5,0);M.compose(V.set(b.x,b.y+Math.sin(t*3+i)*.1,b.z),Q.setFromEuler(E),Z.setScalar(b.off>0?0:.8));this.starM.setMatrixAt(i,M);});[this.boxM,this.coreM,this.starM].forEach(m=>m.instanceMatrix.needsUpdate=true);
    this.puff.step(dt);this.spark.step(dt);this.camera(dt,t);this.w.update(t,dt,cam.position);this.w.focus(new T.Vector3(this.me.x,this.me.y,this.me.z));
  }
  camera(dt,t){const k=this.me,tall=innerHeight>innerWidth;cam.clearViewOffset();let fov=tall?80:60;
    if(this.demo){const seg=Math.floor(t/7)%3,f=this.ks[[0,2,5][seg]];this.me=f;const a=f.h+[2.7,-2.2,.7][seg]+Math.sin(t*.25)*.4,d=tall?9:7.2;cam.position.set(f.x+Math.sin(a)*d,f.y+[2.2,3.4,1.7][seg],f.z+Math.cos(a)*d);cam.lookAt(f.x,f.y+1.5,f.z);cam.fov=tall?64:52;cam.updateProjectionMatrix();return;}
    if(this.state==='grid'&&this.cd<-3){const u=(this.cd+4.2)/1.2,a=k.h+Math.PI*(1.0-.95*u*u*(3-2*u)),d=5.5+1.4*u;cam.position.set(k.x-Math.sin(a)*d*1,k.y+1.5+u*1.7,k.z-Math.cos(a)*d);cam.lookAt(k.x,k.y+1.2,k.z);cam.fov=fov;cam.updateProjectionMatrix();this.camH=k.h;return;}
    if(k.fin){this.camSpin+=dt;const a=k.h+Math.PI+Math.min(2.6,this.camSpin*1.3)+Math.sin(this.camSpin*.3)*.2;const d=6.6;cam.position.set(k.x+Math.sin(a)*d,k.y+2.1,k.z+Math.cos(a)*d);cam.lookAt(k.x,k.y+1.2,k.z);cam.fov=fov-6;if(S.mode==='result'){const w=innerWidth,h=innerHeight;if(tall)cam.setViewOffset(w,h,0,h*.24,w,h);else cam.setViewOffset(w,h,w*.24,0,w,h);}cam.updateProjectionMatrix();return;}
    const tg=k.vd+wrapA(k.h-k.vd)*.35;this.camH+=wrapA(tg-this.camH)*(1-Math.exp(-dt*(k.dd?4.2:6.2)));this.shake=Math.max(0,this.shake-dt);const d=(tall?7.4:6.3)+(k.boost>0?.9:0);this.cdist=(this.cdist||d)+(d-(this.cdist||d))*(1-Math.exp(-dt*4));this.cy=(this.cy==null?k.y:this.cy)+(k.y-(this.cy==null?k.y:this.cy))*(1-Math.exp(-dt*9));
    const sx=Math.sin(this.camH),cz=Math.cos(this.camH),q=this.shake*.5;cam.position.set(k.x-sx*this.cdist+rnd(-q,q),this.cy+(tall?4.1:3.15)+rnd(-q,q)*.7,k.z-cz*this.cdist);cam.lookAt(k.x+sx*5.5,this.cy+(tall?.7:1.15)+(k.slope||0)*4,k.z+cz*5.5);
    fov+=(k.boost>0?13:0)+clamp(k.spd-24,0,8)*.5;this.fov+=(fov-this.fov)*(1-Math.exp(-dt*5));cam.fov=this.fov;cam.updateProjectionMatrix();}
  dispose(){this.w.dispose();this.sc.clear();}
}
// ---- 画面の部品 ----
const ICON={
 soda:'<path d="M36 34h28l5 50q-19 9-38 0z" fill="#5fd0ff"/><path d="M33.5 58h33l2.5 26q-19 9-38 0z" fill="#ff5f8a"/><rect x="39" y="18" width="22" height="18" rx="4" fill="#fff"/><rect x="38" y="13" width="24" height="9" rx="4" fill="#ffb02e"/><g fill="#fff"><circle cx="45" cy="68" r="4"/><circle cx="57" cy="76" r="3"/><circle cx="54" cy="50" r="3"/></g>',
 bubble:'<circle cx="50" cy="50" r="36" fill="#8fe3ff" opacity=".75"/><circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="5"/><path d="M26 44q5-15 19-19" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="66" cy="66" r="5" fill="#fff"/>',
 mochi:'<ellipse cx="50" cy="68" rx="38" ry="18" fill="#fff"/><ellipse cx="50" cy="48" rx="27" ry="16" fill="#fff" stroke="#ffd0dc" stroke-width="3"/><circle cx="42" cy="48" r="3.5" fill="#1c2238"/><circle cx="58" cy="48" r="3.5" fill="#1c2238"/><path d="M46 54q4 4 8 0" stroke="#1c2238" stroke-width="2.5" fill="none"/>',
 nut:'<path d="M26 44q0 34 24 44 24-10 24-44z" fill="#d59a55"/><path d="M20 46q4-24 30-24t30 24q-30 10-60 0z" fill="#7a4a26"/><rect x="46" y="11" width="8" height="14" rx="3" fill="#5d3719"/><path d="M37 58q2 12 8 18" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>',
 wind:'<g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M18 28h54a10 10 0 1 0-10-10"/><path d="M26 47h46" /><path d="M30 65h34"/><path d="M40 82h16"/></g><path d="M80 36q8 6-8 11" stroke="#8fe3ff" stroke-width="7" fill="none" stroke-linecap="round"/>'};
const svg=(i)=>`<svg viewBox="0 0 100 100">${ICON[i==='soda3'?'soda':i]}</svg>`;
let toastT;function toast(s,hot){const e=$('toast');e.textContent=s;e.className='toast show'+(hot?' hot':'');clearTimeout(toastT);toastT=setTimeout(()=>e.className='toast',1300);}
function count(n){const e=$('count');e.className='';void e.offsetWidth;e.textContent=n==='fin'?'ゴール！':n===0?'スタート！':n;e.className='go'+(n===0||n==='fin'?' start':'');if(n===0)A.fx('go');else if(n!=='fin')A.fx('count');clearTimeout(count.t);count.t=setTimeout(()=>e.className='',n==='fin'?2300:900);}
function hudItem(k){const b=$('bItem');b.innerHTML=k.item?svg(k.item)+(k.item==='soda3'?`<i>×${k.cnt}</i>`:''):'';b.classList.toggle('has',!!k.item);b.classList.remove('roll');}
let ri=0;function hudRoll(){const b=$('bItem');b.classList.add('roll');b.innerHTML=svg(Object.keys(ICON)[ri++%5]);}
function hudStar(n){$('stars').innerHTML=Array.from({length:10},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('');}
const fmt=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${Math.floor(t*10%10)}`;
let mapC;function mapInit(R){const c=$('map'),s=c.width=c.height=240,x=c.getContext('2d'),tr=R.tr,a=Math.min(...tr.x),b=Math.max(...tr.x),d=Math.min(...tr.z),e=Math.max(...tr.z),k=(s-44)/Math.max(b-a,e-d),ox=(s-(b-a)*k)/2,oy=(s-(e-d)*k)/2;const P=(X,Z)=>[s-(ox+(X-a)*k),s-(oy+(Z-d)*k)];const p=new Path2D();for(let i=0;i<tr.n;i+=2){const q=P(tr.x[i],tr.z[i]);p[i?'lineTo':'moveTo'](...q);}p.closePath();mapC={x,p,P,s,tr};}
function mapDraw(R){const {x,p,P,s,tr}=mapC;x.clearRect(0,0,s,s);x.lineJoin='round';x.strokeStyle='rgba(20,28,64,.75)';x.lineWidth=20;x.stroke(p);x.strokeStyle='#fff';x.lineWidth=11;x.stroke(p);const a=P(tr.x[0],tr.z[0]);x.fillStyle='#ff4f4f';x.fillRect(a[0]-9,a[1]-3,18,6);R.order&&R.order.slice().reverse().forEach(k=>{const q=P(k.x,k.z);x.beginPath();x.arc(q[0],q[1],k.me?12:8,0,7);x.fillStyle=k.ch.col;x.fill();x.lineWidth=k.me?5:3;x.strokeStyle=k.me?'#1c2238':'#fff';x.stroke();});}
let lastPos=0;function hud(R){const k=R.me;if(k.rank!==lastPos){lastPos=k.rank;const e=$('pos');e.innerHTML=`<b>${k.rank}</b><span>い<small>/8</small></span>`;e.dataset.r=k.rank;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');}
  $('lap').innerHTML=`<small>しゅう</small><b>${clamp(k.lap+1,1,R.laps)}</b>/${R.laps}`;$('time').textContent=fmt(R.state==='race'?(k.fin||R.t):0);mapDraw(R);
  $('bDrift').dataset.l=k.dd?k.cl:'';const l=$('lines'),x=l.getContext('2d');x.clearRect(0,0,l.width,l.height);if(k.boost>0&&!k.fin){const W=l.width,H=l.height,rr=Math.hypot(W,H)/2;x.strokeStyle=k.rain>0?`hsl(${(S.t*300)%360} 100% 75%)`:'rgba(255,255,255,.75)';for(let i=0;i<34;i++){const a=Math.random()*6.3,r0=rr*rnd(.62,.8);x.lineWidth=rnd(1,3.4);x.beginPath();x.moveTo(W/2+Math.cos(a)*r0,H/2+Math.sin(a)*r0);x.lineTo(W/2+Math.cos(a)*rr*1.1,H/2+Math.sin(a)*rr*1.1);x.stroke();}}}
// ---- 顔の写真 ----
const faces=[];function makeFaces(){const sc=new T.Scene();sc.add(new T.HemisphereLight('#ffffff','#a9b8e8',2.2));const l=new T.DirectionalLight('#fff',2.6);l.position.set(2,4,5);sc.add(l);const c=new T.PerspectiveCamera(22,1,.1,30);c.position.set(0,.25,4);c.lookAt(0,.14,0);gl.setPixelRatio(1);gl.setSize(200,200,false);gl.setClearColor(0,0);
  CHARS.forEach((ch,i)=>{const b=new Builder();ch.head(b);const m=b.mesh();m.rotation.set(.04,-.3,0);sc.add(m);gl.render(sc,c);faces[i]=cv.toDataURL('image/png');sc.remove(m);});}
// ---- 画面の流れ ----
const scr=id=>{document.querySelectorAll('.scr').forEach(e=>e.hidden=e.id!==id);$('hud').hidden=id!=='hud';const f=document.querySelector('#'+id+' [autofocus],#'+id+' .cta');if(f&&S.pad)f.focus();};
function wipe(fn){const w=$('wipe');w.className='in';setTimeout(()=>{fn();requestAnimationFrame(()=>requestAnimationFrame(()=>{w.className='out';}));},380);}
function drop(){if(S.R){S.R.dispose();S.R=null;}}
function entries(me=true){const a=CHARS.map((_,i)=>i).filter(i=>i!==S.sel.c);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}const l=a.map((c,i)=>({c,k:i%3,sk:i,pts:0}));l.splice(me?5:0,0,{c:S.sel.c,k:S.sel.k,sk:2,me,pts:0});return l;}
function title(){show.clear();drop();S.mode='title';S.cup=null;S.R=new Race(COURSES[Math.floor(Math.random()*4)],entries(false),1,{demo:true});for(let i=0;i<240;i++)S.R.step(1/60);scr('title');A.music('menu');}
function bars(el,st){el.innerHTML=[['はやさ',0],['かそく',1],['まがる',2]].map(([n,i])=>`<div><span>${n}</span><em>${Array.from({length:6},(_,q)=>`<i class="${q<st[i]?'on':''}"></i>`).join('')}</em></div>`).join('');}
function showSel(){const c=CHARS[S.sel.c],k=KARTS[S.sel.k];$('cname').textContent=c.name;$('csay').textContent=c.say;$('kname').textContent=k.name;$('ksay').textContent=k.say;bars($('bars'),c.st.map((v,i)=>v+k.st[i]));document.documentElement.style.setProperty('--cc',c.col);show.set(c,k);[...$('faces').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===S.sel.c));store.set('char',S.sel.c);store.set('kart',S.sel.k);}
function garage(){drop();show.clear();S.mode='garage';scr('garage');showSel();}
function courses(){S.mode='courses';scr('courses');drawCourses();[...$('lvs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===S.sel.lv));}
function drawCourses(){$('clist').innerHTML='';COURSES.forEach((c,i)=>{const b=document.createElement('button');b.className='crs '+c.id;const t=new Track(c),a=Math.min(...t.x),z=Math.min(...t.z),k=78/Math.max(Math.max(...t.x)-a,Math.max(...t.z)-z);let d='';for(let q=0;q<t.n;q+=4)d+=(q?'L':'M')+(90-(t.x[q]-a)*k-(80-(Math.max(...t.x)-a)*k)/2).toFixed(1)+' '+(90-(t.z[q]-z)*k-(80-(Math.max(...t.z)-z)*k)/2).toFixed(1);const rec=store.get('best-'+c.id,null);b.innerHTML=`<svg viewBox="0 0 100 100"><path d="${d}Z" fill="none" stroke="rgba(20,28,64,.35)" stroke-width="11" stroke-linejoin="round"/><path d="${d}Z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg><b>${c.name}</b><span>${c.sub}</span><small>${rec?'ベスト '+fmt(rec):'まだ はしって いないよ'}</small>`;b.onclick=()=>{A.fx('ok');S.cup=null;start(i);};$('clist').appendChild(b);});
  const cp=[0,1,2].map(l=>store.get('cup-'+l,0));$('cupinfo').innerHTML=cp.some(x=>x)?LEVELS.map((l,i)=>cp[i]?`<i class="m${cp[i]}">${cp[i]}い</i> ${l.name}`:'').filter(Boolean).join('　'):'4つの コースを つづけて はしろう';}
function start(i,es){wipe(()=>{show.clear();drop();S.sel.crs=i;S.paused=false;S.R=new Race(COURSES[i],es||(S.cup?S.cup.es:entries()),S.sel.lv);S.mode='race';A.music(null);lastPos=0;mapInit(S.R);hudItem(S.R.me);hudStar(0);const c=COURSES[i];$('intro').innerHTML=`<small>${S.cup?`グランプリ ${S.cup.n+1} / 4`:'ひとつの コース'}</small><b>${c.name}</b>`;$('intro').className='';void $('intro').offsetWidth;$('intro').className='go';scr('hud');inp.drift=inp.item=false;});}
function raceDone(R){R.rank();const o=R.order,me=R.me,b=store.get('best-'+R.def.id,null),rec=!b||me.fin<b;if(rec)store.set('best-'+R.def.id,+me.fin.toFixed(2));S.mode='result';
  if(S.cup)o.forEach((k,i)=>{k.e.gain=PTS[i];k.e.pts+=PTS[i];});scr('result');$('rtitle').textContent=['いちばん！','すごい！','やったね！'][me.rank-1]||'ゴール！';$('rtime').innerHTML=`タイム <b>${fmt(me.fin)}</b>${rec?'<i>しんきろく！</i>':''}`;
  $('rlist').innerHTML=o.map((k,i)=>`<li class="${k.me?'me':''}" style="--d:${i*.06}s"><b>${i+1}</b><img src="${faces[k.e.c]}" alt=""><span>${k.ch.name}</span>${S.cup?`<em>+${k.e.gain}</em><strong>${k.e.pts}</strong>`:''}</li>`).join('');$('bNext').textContent=S.cup?(S.cup.n<3?'つぎの コースへ':'ひょうしょうしき'):'もういちど';$('bSel').hidden=!!S.cup;if(me.rank<=3)Kids.confetti();A.music('menu');}
function podium(){wipe(()=>{drop();const l=S.cup.es.slice().sort((a,b)=>b.pts-a.pts),r=l.findIndex(e=>e.me)+1;show.podium(l);S.mode='podium';scr('podium');$('ptitle').textContent=r===1?'グランプリ ゆうしょう！':r<=3?`${r}い おめでとう！`:`${r}い よく がんばったね！`;$('plist').innerHTML=l.map((e,i)=>`<li class="${e.me?'me':''}"><b>${i+1}</b><img src="${faces[e.c]}" alt=""><strong>${e.pts}</strong></li>`).join('');const p=store.get('cup-'+S.sel.lv,0);if(!p||r<p)store.set('cup-'+S.sel.lv,r);A.fx('fin');A.music('menu');Kids.confetti();setTimeout(()=>S.mode==='podium'&&Kids.confetti(),1500);});}
function pause(v){if(S.mode!=='race')return;S.paused=v;$('pause').hidden=!v;}
// ---- ボタン ----
const on=(id,f,s='ok')=>$(id).addEventListener('click',()=>{A.wake();A.fx(s);f();});
on('bStart',()=>wipe(garage));on('bGarBack',()=>wipe(title),'ui');on('bGarOk',()=>courses());on('bCrsBack',()=>{S.mode='garage';scr('garage');},'ui');
on('bCup',()=>{S.cup={n:0,es:entries()};start(0);});on('bNext',()=>{if(!S.cup)start(S.sel.crs);else if(S.cup.n<3){S.cup.n++;S.cup.es.sort((a,b)=>a.pts-b.pts);start(S.cup.n);}else podium();});on('bSel',()=>wipe(()=>{drop();show.clear();showSel();courses();}));on('bPodOk',()=>wipe(()=>{S.cup=null;show.clear();showSel();courses();}));
on('bPause',()=>pause(true),'ui');on('bResume',()=>pause(false));on('bRetry',()=>{$('pause').hidden=true;start(S.sel.crs);});on('bQuit',()=>{$('pause').hidden=true;S.cup=null;S.paused=false;wipe(()=>{drop();show.clear();showSel();courses();});},'ui');
document.querySelectorAll('.snd').forEach(b=>{const p=()=>b.setAttribute('aria-pressed',A.isOn());b.onclick=()=>{A.wake();A.setOn(!A.isOn());document.querySelectorAll('.snd').forEach(x=>x.setAttribute('aria-pressed',A.isOn()));};p();});
const pa=()=>document.querySelectorAll('.asb').forEach(b=>b.setAttribute('aria-pressed',S.assist));document.querySelectorAll('.asb').forEach(b=>b.onclick=()=>{S.assist=!S.assist;store.set('assist',S.assist);A.fx('ui');pa();});pa();
const kt=d=>{S.sel.k=(S.sel.k+d+3)%3;showSel();};on('kPrev',()=>kt(-1),'ui');on('kNext',()=>kt(1),'ui');
LEVELS.forEach((l,i)=>{const b=document.createElement('button');b.innerHTML=`<b>${l.name}</b><span>${l.sub}</span>`;b.onclick=()=>{A.fx('ui');S.sel.lv=i;store.set('lv',i);[...$('lvs').children].forEach((x,j)=>x.setAttribute('aria-pressed',j===i));};$('lvs').appendChild(b);});
// タッチ：ひだり手＝ハンドル（よこに すべらせる）／みぎ手＝ドリフト・アイテム
const wh=$('wheel');let wid=null;const wm=e=>{const r=wh.getBoundingClientRect(),v=clamp((e.clientX-r.left-r.width/2)/(r.width*.32),-1,1);inp.ax=Math.abs(v)<.12?0:v;wh.style.setProperty('--x',v);wh.dataset.s=inp.ax<0?'l':inp.ax>0?'r':'';};
wh.addEventListener('pointerdown',e=>{e.preventDefault();wid=e.pointerId;try{wh.setPointerCapture(wid);}catch(_){}wm(e);});wh.addEventListener('pointermove',e=>{if(e.pointerId===wid)wm(e);});['pointerup','pointercancel','lostpointercapture'].forEach(n=>wh.addEventListener(n,e=>{if(e.pointerId===wid){wid=null;inp.ax=0;wh.style.setProperty('--x',0);wh.dataset.s='';}}));
const hold=(id,dn,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('on');dn();});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>{b.classList.remove('on');up&&up();}));b.addEventListener('contextmenu',e=>e.preventDefault());};
const useItem=()=>{const R=S.R;if(S.mode==='race'&&R&&R.state==='race'&&!R.me.fin&&!S.paused)R.use(R.me);};hold('bDrift',()=>inp.drift=true,()=>inp.drift=false);hold('bItem',useItem);
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(S.mode!=='race'){if(k==='arrowright'||k==='arrowleft'){S.pad=1;move(k==='arrowright'?1:-1);}return;}if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k))e.preventDefault();if(k==='arrowleft'||k==='a')inp.l=1;if(k==='arrowright'||k==='d')inp.r=1;if(k==='arrowdown'||k==='s')inp.brake=true;if(k===' '||k==='shift')inp.drift=true;if((k==='x'||k==='enter'||k==='arrowup'||k==='w')&&!e.repeat)useItem();if(k==='escape'||k==='p')pause(!S.paused);});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')inp.l=0;if(k==='arrowright'||k==='d')inp.r=0;if(k==='arrowdown'||k==='s')inp.brake=false;if(k===' '||k==='shift')inp.drift=false;});
function move(d){const l=[...document.querySelectorAll('.scr:not([hidden]) button,#pause:not([hidden]) button')].filter(b=>b.offsetParent);if(!l.length)return;const i=l.indexOf(document.activeElement);l[(i+d+l.length)%l.length].focus();A.fx('ui');}
const gp={};function pad(){const p=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(Boolean);if(!p)return;S.pad=1;const b=i=>p.buttons[i]&&p.buttons[i].pressed,edge=i=>{const v=b(i),r=v&&!gp[i];gp[i]=v;return r;},x=p.axes[0]||0,d=(b(15)?1:0)-(b(14)?1:0);
  if(S.mode==='race'&&!S.paused){if(wid==null)inp.ax=Math.abs(x)>.18?x:d;const dr=b(5)||b(7)||b(0);if(dr!==gp.dr){inp.drift=!!dr;gp.dr=dr;}if(edge(2)||edge(1)||edge(6)||edge(4))useItem();if(edge(9))pause(true);}else{const m=Math.abs(x)>.5?Math.sign(x):d;if(m&&m!==gp.m)move(m);gp.m=m;if(edge(0)||edge(1)){A.wake();const a=document.activeElement;if(a&&a.tagName==='BUTTON')a.click();else move(1);}}}
addEventListener('pointerdown',()=>{A.wake();if(!addEventListener.k){addEventListener.k=1;if(S.mode==='title')A.music('menu');}});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true);});
// ---- くりかえし ----
let last=0,acc=0,slow=0,fr=0;
function render(dt){S.t+=dt;if(S.R){if(!S.paused){acc=Math.min(acc+dt,.1);while(acc>=1/60){S.R.step(1/60);acc-=1/60;}S.R.draw(dt);}if(S.mode==='race')hud(S.R);gl.render(S.R.sc,cam);}else{show.step(S.t,dt,S.mode==='podium'?'pod':'');gl.render(show.sc,cam);}
  const R=S.R;A.engine(R&&S.mode==='race'?R.me.spd:0,R&&R.me.dd,R&&S.mode==='race'&&!S.paused&&!R.me.fin);}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016),raw=t-last;last=t;pad();render(dt);
  if(S.mode==='race'&&raw<400){fr++;if(raw>24)slow++;if(fr>=90){if(slow>50&&ratio>.85){ratio=Math.max(.85,ratio*.82);fit();}else if(slow>50&&quality>0&&S.R){quality=0;S.R.sc.traverse(o=>{if(o.isInstancedMesh)o.castShadow=false;});}fr=slow=0;}}}
async function boot(){try{await Promise.race([document.fonts.load("900 40px 'M PLUS Rounded 1c'",'スタートゴール'),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
  makeFaces();gl.setClearColor('#8fd0ff',1);fit();show.sc.environment=env({top:'#4f9bff',hor:'#ffffff',sunDir:[.4,.8,.5],sun:'#ffffff'});show.sc.environmentIntensity=.6;
  CHARS.forEach((c,i)=>{const b=document.createElement('button');b.innerHTML=`<img src="${faces[i]}" alt="">`;b.setAttribute('aria-label',c.name);b.style.setProperty('--c',c.col);b.onclick=()=>{A.fx('ui');S.sel.c=i;showSel();};$('faces').appendChild(b);});
  title();$('boot').classList.add('bye');setTimeout(()=>$('boot').hidden=true,500);requestAnimationFrame(loop);}
window.__kart={S,inp,render,start,garage,courses,title,cam,gl,entries,LEVELS,COURSES,makeKart,get ratio(){return ratio;}};
boot();
