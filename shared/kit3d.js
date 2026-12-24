// 3Dの ぶたい（全ゲーム共通）：描画・光・カメラ・粒・文字・タッチ判定
import * as T from './vendor/three.module.min.js';
import {Builder,sph,cyl,cone,tor,rbox,box,solidMat,paintMat,glowMat,canvasTex,rng} from '../games/kart/geo.js';
import {CHARS} from '../games/kart/models.js';
export {T,Builder,sph,cyl,cone,tor,rbox,box,solidMat,paintMat,glowMat,canvasTex,rng,CHARS};
export const $=i=>document.getElementById(i),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ez=t=>{t=cl(t,0,1);return t*t*(3-2*t);},rnd=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t;
export const back=t=>{t=cl(t,0,1);const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
export const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
export function skyMesh(top,hor,night=0){return new T.Mesh(new T.SphereGeometry(700,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(hor)},n:{value:night}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b;uniform float n;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}void main(){vec3 q=normalize(v);vec3 c=mix(b,a,pow(clamp(q.y,0.,1.),.55));if(n>.5){float r=h(floor(q*150.));c+=step(.9965,r)*smoothstep(.02,.35,q.y)*vec3(.9);}gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));}
let envT=null;
export function stage(cv,o={}){
  let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:!!o.alpha,powerPreference:'high-performance'});}catch(e){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:9;background:#2f7bf6;color:#fff;display:grid;place-content:center;font-size:22px;text-align:center';d.textContent='この きかいでは 3Dが うごかないみたい。';document.body.appendChild(d);throw e;}
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=o.exp||.95;
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(o.fov||38,1,.1,1600),S={T,gl,sc,cam,w:1,h:1,t:0,shake:0,inset:[0,0,0,0]};let ratio=Math.min(devicePixelRatio||1,/iPhone|iPad|Android/.test(navigator.userAgent)?1.7:2);
  if(!envT){const s=new T.Scene();s.add(skyMesh('#5fb2ff','#ffffff'));const p=new T.PMREMGenerator(gl);envT=p.fromScene(s,.03,.1,1000).texture;p.dispose();}sc.environment=envT;sc.environmentIntensity=o.env||.55;
  const hemi=S.hemi=new T.HemisphereLight(o.amb?.[0]||'#f4f8ff',o.amb?.[1]||'#b7a58c',o.amb?.[2]||1.3),sun=S.sun=new T.DirectionalLight(o.sun||'#fff3dc',o.key||2.3),sh=o.shadow||8;sun.position.set(sh*.6,sh*1.5,sh*.7);sun.castShadow=true;sun.shadow.mapSize.set(o.map||1024,o.map||1024);{const c=sun.shadow.camera;c.left=c.bottom=-sh;c.right=c.top=sh;c.near=.1;c.far=sh*5;}sun.shadow.bias=-.0005;sun.shadow.normalBias=.02*sh/6;sc.add(hemi,sun,sun.target);
  S.sky=null;S.setSky=(a,b,n=0)=>{if(S.sky)sc.remove(S.sky);S.sky=skyMesh(a,b,n);sc.add(S.sky);};if(o.sky)S.setSky(...o.sky);
  S.light=(x,z)=>{sun.position.set(x+sh*.6,sh*1.5,z+sh*.7);sun.target.position.set(x,0,z);};
  const onFit=[];S.onFit=f=>{onFit.push(f);f();};
  S.fit=()=>{const r=cv.parentElement===document.body?{width:innerWidth,height:innerHeight}:cv.parentElement.getBoundingClientRect();if(!r.width||!r.height)return;S.w=r.width;S.h=r.height;S.tall=S.h>S.w;gl.setPixelRatio(ratio);gl.setSize(S.w,S.h,false);cam.aspect=S.w/S.h;cam.updateProjectionMatrix();onFit.forEach(f=>f());};
  if(cv.parentElement===document.body)addEventListener('resize',S.fit);else new ResizeObserver(S.fit).observe(cv.parentElement);
  // カメラ：なめらかに うごかす
  const P=new T.Vector3(0,5,10),L=new T.Vector3();S.eye=P;S.aim=L;const V=new T.Vector3();
  S.look=(px,py,pz,tx,ty,tz,k=1)=>{P.lerp(V.set(px,py,pz),k);L.lerp(V.set(tx,ty,tz),k);};
  // 点の あつまりが ぜんぶ 入るところまで カメラを 引く（tilt=見おろす 角度、inset=ボタンなどの よけ幅px）
  S.frame=(pts,tilt=.9,yaw=0,o2={})=>{const [it,ir,ib,il]=o2.inset||S.inset;const f=new T.Vector3(-Math.sin(yaw)*Math.cos(tilt),-Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt)),r=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),u=new T.Vector3().crossVectors(r,f),th=Math.tan(cam.fov*Math.PI/360),tw=th*S.w/S.h;
    const x0=-1+2*il/S.w,x1=1-2*ir/S.w,y0=-1+2*ib/S.h,y1=1-2*it/S.h,c=pts.reduce((a,p)=>a.add(V.set(...p)),new T.Vector3()).multiplyScalar(1/pts.length).clone();let d=5,ox=0,oy=0;
    for(let i=0;i<40;i++){let a=9,b=-9,e=9,g=-9;for(const p of pts){V.set(...p).sub(c);const z=V.dot(f)+d,x=(V.dot(r)-ox)/(z*tw),y=(V.dot(u)-oy)/(z*th);a=Math.min(a,x);b=Math.max(b,x);e=Math.min(e,y);g=Math.max(g,y);}const s=Math.max((b-a)/(x1-x0),(g-e)/(y1-y0));ox+=((a+b)/2-(x0+x1)/2)*d*tw*.9;oy+=((e+g)/2-(y0+y1)/2)*d*th*.9;d*=mix(1,s,.7);if(!(d>.5))d=.5;}
    const at=c.clone().addScaledVector(r,ox).addScaledVector(u,oy),ps=at.clone().addScaledVector(f,-d);return{p:[ps.x,ps.y,ps.z],t:[at.x,at.y,at.z],d};};
  S.set=(q,k=1)=>S.look(...q.p,...q.t,k);
  const rc=new T.Raycaster(),N=new T.Vector2(),pl=new T.Plane();S.ray=e=>{const r=cv.getBoundingClientRect();N.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);cam.updateMatrixWorld();rc.setFromCamera(N,cam);return rc;};
  S.at=(e,y=0,n=[0,1,0])=>{S.ray(e);pl.normal.set(...n);pl.constant=-y;const v=new T.Vector3();return rc.ray.intersectPlane(pl,v)?v:null;};
  S.hit=(e,list)=>{S.ray(e);const h=rc.intersectObjects(list.filter(q=>q&&q.visible),true)[0];if(!h)return null;let q=h.object;while(q&&!list.includes(q))q=q.parent;return{o:q,p:h.point};};
  // いちばん ちかい もの（ちいさい子の ゆびでも おしやすいように 画面上の きょりで）
  S.near=(e,list,px=60)=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,m=px;for(const q of list){if(!q||!q.visible)continue;const s=S.proj(q.getWorldPosition(V));const d=Math.hypot(s.x-x,s.y-y);if(d<m){m=d;b=q;}}return b;};
  S.proj=v=>{const q=new T.Vector3().copy(v).project(cam);return{x:(q.x+1)/2*S.w,y:(1-q.y)/2*S.h,z:q.z};};
  // 粒
  const PN=o.parts||160,pI=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({toneMapped:false}),PN),ps=Array.from({length:PN},()=>({l:0})),CO=new T.Color(),M=new T.Matrix4(),Q=new T.Quaternion(),Z=new T.Vector3(),AX=new T.Vector3(.6,.8,0);pI.frustumCulled=false;pI.setColorAt(0,CO);sc.add(pI);let pk=0;S.gy=o.gy??0;
  for(let i=0;i<PN;i++)pI.setMatrixAt(i,M.makeScale(0,0,0));
  S.burst=(x,y,z,n=12,cols=['#ffd23f','#ffffff'],pw=4,s=.08,g=9)=>{for(let i=0;i<n;i++){const p=ps[pk=(pk+1)%PN],a=Math.random()*6.28,e=rnd(-.3,1.3),v=rnd(.4,1)*pw;Object.assign(p,{x,y,z,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(e)*v+pw*.2,vz:Math.sin(a)*Math.cos(e)*v,l:rnd(.4,.85),s:s*rnd(.6,1.5),g});pI.setColorAt(pk,CO.set(cols[i%cols.length]));}pI.instanceColor.needsUpdate=true;};
  // 文字（画面に うかぶ）
  const cache={};S.textTex=(t,c='#ffffff')=>cache[t+c]||(cache[t+c]=(()=>{const q=document.createElement('canvas'),x=q.getContext('2d'),F="900 110px 'M PLUS Rounded 1c','Hiragino Maru Gothic ProN',sans-serif";x.font=F;q.width=Math.ceil(x.measureText(t).width+60);q.height=170;x.font=F;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=34;x.strokeStyle='#141c40';x.strokeText(t,q.width/2,90);x.fillStyle=c;x.fillText(t,q.width/2,90);const tx=new T.CanvasTexture(q);tx.colorSpace=T.SRGBColorSpace;tx.userData={r:q.width/q.height};return tx;})());
  S.label=(t,s=.5,c)=>{const x=S.textTex(String(t),c),m=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true,depthTest:false,toneMapped:false}));m.scale.set(s*x.userData.r,s,1);m.renderOrder=20;return m;};
  S.pop=(t,x,y,z,s=.6,c='#ffd23f')=>{const m=S.label(t,s,c);m.position.set(x,y,z);sc.add(m);const w=m.scale.x;S.tw(.9,k=>{m.position.y=y+k*s*1.4;const q=back(Math.min(1,k*4));m.scale.set(w*q,s*q,1);m.material.opacity=k>.7?(1-k)/.3:1;},()=>{sc.remove(m);m.material.dispose();});};
  // うごき
  const tws=new Set();S.tw=(d,f,done,delay=0)=>{const w={t:-delay,d,f,done};tws.add(w);if(!delay)f(0);return w;};S.stopTw=w=>tws.delete(w);
  S.mesh=(f,mat,shadow=true)=>{const b=f instanceof Builder?f:new Builder();if(b!==f)f(b);const g=b.mesh(mat||solidMat);g.children.forEach(m=>{m.castShadow=shadow&&m.material!==glowMat;m.receiveShadow=true;});return g;};
  S.add=(f,mat,shadow)=>{const g=f.isObject3D?f:S.mesh(f,mat,shadow);sc.add(g);return g;};
  S.floor=(w,l,mat,y=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,l),mat.isMaterial?mat:new T.MeshStandardMaterial(typeof mat==='string'?{color:mat,roughness:.9}:mat));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;sc.add(m);return m;};
  let last=0,fr=0,sl=0;S.run=fn=>{S.fit();S.fn=fn;const loop=t=>{requestAnimationFrame(loop);const raw=t-last;last=t;S.tick(Math.min(.05,raw/1000||.016));if(raw<400){fr++;if(raw>24)sl++;if(fr>=90){if(sl>50&&ratio>.9){ratio*=.82;S.fit();}fr=sl=0;}}};requestAnimationFrame(loop);};
  S.tick=dt=>{S.t+=dt;for(const w of [...tws]){w.t+=dt;if(w.t<0)continue;const k=Math.min(1,w.t/w.d);w.f(k);if(k>=1){tws.delete(w);w.done&&w.done();}}S.fn&&S.fn(dt,S.t);
    ps.forEach((p,i)=>{if(p.l<=0){if(p.on){p.on=false;pI.setMatrixAt(i,M.makeScale(0,0,0));}return;}p.on=true;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<S.gy+.03){p.y=S.gy+.03;p.vy*=-.4;}const s=cl(p.l*4,0,1)*p.s;pI.setMatrixAt(i,M.compose(V.set(p.x,p.y,p.z),Q.setFromAxisAngle(AX,S.t*9+i),Z.set(s,s,s)));});pI.instanceMatrix.needsUpdate=true;
    cam.position.copy(P);if(S.shake>0){S.shake=Math.max(0,S.shake-dt*.7);cam.position.x+=rnd(-1,1)*S.shake*.5;cam.position.y+=rnd(-1,1)*S.shake*.5;}cam.lookAt(L);gl.render(sc,cam);};
  return S;}
// どうぶつの なかま（足もとが 原点・高さ およそ 1.75）
export function figure(i,o={}){const ch=typeof i==='number'?CHARS[i]:CHARS.find(c=>c.id===i),b=new Builder();b.add(sph(16),ch.body,[0,.5,0],[.42,.5,.38]);b.add(sph(12),ch.acc,[0,.48,.12],[.28,.34,.3]);for(const k of [-1,1])b.add(sph(10),ch.col,[k*.2,.08,.08],[.17,.12,.24]);const root=new T.Group(),body=b.mesh(),hb=new Builder(),arms=[];ch.head(hb);const head=hb.mesh();head.position.y=1.25;body.add(head);for(const k of [-1,1]){const a=new T.Group(),q=new Builder();a.position.set(k*.36,.8,.04);q.add(sph(10),ch.body,[0,-.16,0],[.11,.22,.11]);a.add(q.mesh());a.rotation.z=k*.5;body.add(a);arms.push(a);}root.add(body);
  const F={ch,root,body,head,arms,j:0,t:Math.random()*6,tick(dt){F.t+=dt;F.j=Math.max(0,F.j-dt);const h=F.j>0;body.position.y=h?Math.abs(Math.sin(F.t*9))*.42:0;body.scale.y=h?1:1+Math.sin(F.t*2.6)*.018;head.rotation.z=Math.sin(F.t*(h?11:1.8))*(h?.18:.06);arms.forEach((a,q)=>{const k=q?1:-1,w=h?2.5+Math.sin(F.t*18)*.25:.45+Math.sin(F.t*2.6)*.05;a.rotation.z+=(k*w-a.rotation.z)*Math.min(1,dt*14);});},happy(s=1.4){F.j=s;}};root.scale.setScalar(o.s||1);return F;}
// 音（ぶつかる・ころがる など）
let ac=null,nb=null;export function wake(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}}catch(e){ac=null;}}
export function noise(d,v,f,q=1,type='bandpass',sl=1){if(!ac||!nb)return;const t=ac.currentTime,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type=type;b.frequency.setValueAtTime(f,t);if(sl!==1)b.frequency.exponentialRampToValueAtTime(f*sl,t+d);b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(ac.destination);s.start(t,Math.random()*.4);s.stop(t+d+.05);}
addEventListener('pointerdown',wake,{passive:true,capture:true});document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});
// 画面の まわり（おうちボタン・てんすう・せつめい・メニュー）
export function shell(){const K=window.Kids;document.body.insertAdjacentHTML('afterbegin','<canvas id="cv"></canvas><a class="home" id="home" href="../index.html" aria-label="おうちへ もどる"></a><div id="hud" hidden></div><div id="tip" hidden></div><div id="say"></div><div class="overlay" id="ov"></div><div id="boot">じゅんびちゅう…</div>');$('home').innerHTML=K.homeIcon;let tt=0,lh='';
  const U={cv:$('cv'),char:+store.get('papatto-char',4)||0,F:null,
    hud(h){if(h===lh)return;lh=h;$('hud').hidden=!h;$('hud').innerHTML=h||'';},
    tip(t,ms=0){clearTimeout(tt);$('tip').hidden=!t;$('tip').innerHTML=t||'';if(t&&ms)tt=setTimeout(()=>$('tip').hidden=true,ms);},
    say(t,c='#FFD23F'){const e=$('say');e.textContent=t;e.style.color=c;const n=[...String(t)].length;e.style.fontSize=n>7?`min(12vmin,${(86/n).toFixed(1)}vw)`:'';e.classList.remove('go');void e.offsetWidth;e.classList.add('go');},
    // title, sub, choices:[{t,s,img,on}], html(まんなかに いれる もの)
    menu(o){const e=$('ov');e.hidden=false;U.tip('');e.innerHTML=`<p class="msg">${o.title}</p>${o.sub?`<p class="sub">${o.sub}</p>`:''}${o.pick&&U.F?`<div class="pickrow">${U.F.map((f,i)=>`<button type="button" class="pick ${i===U.char?'on':''}" aria-label="${CHARS[i].name||i+1}"><img src="${f}" alt=""></button>`).join('')}</div>`:''}${o.html||''}<div class="choices"></div>`;if(o.pick)e.querySelectorAll('.pick').forEach((x,i,a)=>x.onclick=()=>{U.char=i;store.set('papatto-char',i);K.blip();a.forEach(y=>y.classList.toggle('on',y===x));o.pick!==true&&o.pick(i);});const b=e.querySelector('.choices');(o.choices||[]).forEach(c=>{const x=document.createElement('button');x.type='button';if(c.big||(!c.img&&!c.s&&!c.stars)){x.className='big';x.textContent=c.t;}else{x.className='choice';x.innerHTML=`${c.img?`<img src="${c.img}" alt="">`:''}${c.stars?`<span style="color:#ffb400">${'★'.repeat(c.stars)}</span>`:''}<span>${c.t}</span>${c.s?`<small>${c.s}</small>`:''}`;}x.onclick=()=>{K.blip(800);if(c.keep!==true)e.hidden=true;c.on();};b.appendChild(x);});return e;},
    get open(){return !$('ov').hidden;},ready(){$('boot').hidden=true;}};
  onresize=null;const tall=()=>document.body.classList.toggle('tall',innerHeight>innerWidth);addEventListener('resize',tall);tall();return U;}
export const pill=(l,v)=>`<div class="score">${l} <b>${v}</b></div>`;
let FC=null;export function faces(pic){return FC||(FC=CHARS.map(ch=>{const b=new Builder();ch.head(b);return pic(b.mesh(),{yaw:-.2});}));}
