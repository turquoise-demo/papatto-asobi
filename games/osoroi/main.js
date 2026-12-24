import {T,stage,shell,figure,pill,$,cl,back,rnd,mix,store,noise,sph,cyl,rbox,box,cone,canvasTex} from '../../shared/kit3d.js';
import {pic,put,thing} from '../../shared/things3d.js';
// おなじ えを ゆびで つないで あつめる
const K=window.Kids,U=shell(),S=stage(U.cv,{fov:34,shadow:8,map:2048,sky:['#3fb8c9','#e2fff0'],parts:260}),{sc}=S;
const C=6,R=7,KN=['apple','star','fish','flower','banana'],COL=['#ff5a4c','#ffcf33','#3f9bff','#ff8fc0','#ffe14a'],X=c=>c-(C-1)/2,Y=r=>(R-1)/2-r;
S.add(b=>{b.add(rbox(C+.7,R+.7,.5,.24),'#9a6238',[0,0,-.62]);b.add(rbox(C+.2,R+.2,.3,.16),'#fff4dc',[0,0,-.46]);for(let r=0;r<R;r++)for(let c=0;c<C;c++)b.add(rbox(.92,.92,.08,.04),(r+c)%2?'#d5f3e2':'#c3ebf5',[X(c),Y(r),-.3]);
  b.add(cyl(1,1,1,50),'#6fd07a',[0,-R/2-1.1,-3],[26,1,14]);for(const k of [-1,1]){b.add(rbox(.5,1.6,.5,.1),'#7a4a2a',[k*2.4,-R/2-.6,-.6]);put(b,'tree',k*7,-R/2+1.2,-5,4.4);put(b,'tree',k*11,-R/2+1,-8,4);put(b,'tulip',k*5,-R/2+.1,.5,1.5);put(b,'mushroom',k*6.3,-R/2,1.4,1.3);}put(b,'cloud',-8,5,-14,5);put(b,'cloud',9,6.5,-16,6);put(b,'cloud',2,8,-18,5);});
const fr=[figure('pyon',{s:1.5}),figure('kero',{s:1.5})];fr.forEach((f,i)=>{f.root.position.set(i?5.1:-5.1,-R/2-.6,.2);f.root.rotation.y=i?-.4:.4;sc.add(f.root);});
let g=[],path=[],want=[],moves=0,lvl=1,run=false,busy=0,pid=null;const links=[];
const beam=()=>{const m=new T.Mesh(cyl(1,1,1,10),new T.MeshBasicMaterial({color:'#2fd06a',toneMapped:false}));m.visible=false;sc.add(m);return m;};for(let i=0;i<42;i++)links.push(beam());
const rn=()=>Math.floor(Math.random()*5),mk=(k,r,c,o)=>{const m=thing(KN[k],.84);m.position.set(X(c),Y(r)+o,0);sc.add(m);return{k,m,o,v:0,s:1};};
const has=()=>{for(let y=0;y<R;y++)for(let x=0;x<C;x++){let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&g[y+a]&&g[y+a][x+b]&&g[y+a][x+b].k===g[y][x].k)n++;if(n>=2)return true;}return false;};
function fill(){g.flat().forEach(q=>q&&sc.remove(q.m));let k;do{k=Array.from({length:R},()=>Array.from({length:C},rn));g=k.map(r=>r.map(q=>({k:q})));}while(!has());g=k.map((row,r)=>row.map((q,c)=>mk(q,r,c,7+c*.3+(R-r)*.35)));}
function hud(){U.hud(`<div class="wants">${want.map(w=>`<div class="score ${w.n<=0?'okk':''}"><img src="${pic(KN[w.k])}" alt=""><b>${w.n<=0?'✓':w.n}</b></div>`).join('')}</div><span class="sp"></span>${pill('のこり',moves)}`);}
document.head.insertAdjacentHTML('beforeend','<style>.wants{display:flex;gap:6px;flex-wrap:wrap}.okk{background:#1fb35c!important}</style>');
function start(l){lvl=l;fill();path=[];const ks=K.shuffle([0,1,2,3,4]).slice(0,Math.min(4,1+l));want=ks.map(k=>({k,n:Math.min(20,7+l*2)}));moves=12+Math.min(l,8)*3;run=true;hud();U.say('レベル '+l);U.tip('おなじ えを 3つ いじょう つなごう',4000);}
function at(e){const p=S.at(e,0,[0,0,1]);if(!p)return null;const c=Math.round(p.x+(C-1)/2),r=Math.round((R-1)/2-p.y);if(r<0||c<0||r>=R||c>=C||Math.hypot(p.x-X(c),p.y-Y(r))>.44)return null;return{r,c};}
function add(p){if(!p)return;const i=path.findIndex(q=>q.r===p.r&&q.c===p.c);if(i>=0){if(i===path.length-2){path.pop();K.tone(300,.05,'triangle',.05);}return;}const l=path[path.length-1];if(!l||(Math.abs(l.r-p.r)<2&&Math.abs(l.c-p.c)<2&&g[p.r][p.c].k===g[l.r][l.c].k)){path.push(p);K.tone(380*Math.pow(1.08,path.length),.1,'triangle',.09);}}
U.cv.addEventListener('pointerdown',e=>{if(!run||busy>0||pid!==null)return;pid=e.pointerId;try{U.cv.setPointerCapture(pid);}catch(_){}path=[];add(at(e));});
U.cv.addEventListener('pointermove',e=>{if(e.pointerId===pid)add(at(e));});
U.cv.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;pid=null;if(path.length>=3)pop();path=[];});U.cv.addEventListener('pointercancel',e=>{if(e.pointerId===pid){pid=null;path=[];}});
function pop(){const k=g[path[0].r][path[0].c].k,n=path.length;moves--;const w=want.find(w=>w.k===k),add=n>=5?n+2:n;if(w)w.n-=add;const l=path[n-1];S.pop((w?'':'')+n+'こ！',X(l.c),Y(l.r),1,.7);
  path.forEach((p,i)=>{const q=g[p.r][p.c];g[p.r][p.c]=null;const x=X(p.c),y=Y(p.r);S.tw(.28,t=>{q.m.scale.setScalar(.84*(1+Math.sin(t*Math.PI)*.5)*(1-t*t)+.001);q.m.rotation.y=t*6;},()=>{sc.remove(q.m);S.burst(x,y,.3,7,[COL[k],'#fff'],3.4,.09,5);K.tone(500+i*60,.07,'triangle',.07);},i*.035);});busy=.25+n*.035;
  if(n>=5){K.yay(false);U.say('すごい！');fr.forEach(f=>f.happy(1.2));if(n>=8)S.shake=.15;}noise(.15,.2,1500,1);
  setTimeout(()=>{for(let c=0;c<C;c++){let wy=R-1;for(let r=R-1;r>=0;r--)if(g[r][c]){const t=g[r][c];if(wy!==r){g[r][c]=null;t.o+=wy-r;g[wy][c]=t;}wy--;}const m=wy+1;for(let r=wy;r>=0;r--)g[r][c]=mk(rn(),r,c,m+.6);}if(!has())fill();},busy*1000-60);
  hud();if(want.every(w=>w.n<=0)){run=false;setTimeout(()=>{K.yay();U.say('できたね！');K.say('ちゅうもん かんりょう！');fr.forEach(f=>f.happy(2));},500);setTimeout(()=>over('できたね！','つぎへ',lvl+1),2300);}else if(moves<=0){run=false;setTimeout(()=>K.oops(),500);setTimeout(()=>over('あと すこし！','もういちど',lvl),1300);}}
function over(t,b,l){U.hud('');const o=+store.get('osoroi-lv',1);if(l>o)store.set('osoroi-lv',l);U.menu({title:t,sub:'レベル '+lvl,choices:[{t:b,on:()=>start(l)}]});}
const pts=()=>S.tall?[-1,1].flatMap(x=>[-1,1].map(y=>[x*(C/2+.4),y*(R/2+.4),0])):[-1,1].flatMap(x=>[-1,1].map(y=>[x*(C/2+.4),y*(R/2+.4),0]));
S.gy=-99;S.run((dt,t)=>{busy=Math.max(0,busy-dt);fr.forEach(f=>f.tick(dt));g.forEach((row,r)=>row.forEach((q,c)=>{if(!q)return;if(q.o>0){q.v+=34*dt;q.o-=q.v*dt;if(q.o<=0){q.o=0;if(q.v>4){const v=Math.min(.22,q.v*.014);S.tw(.25,k=>{q.sq=Math.sin(k*Math.PI)*v;});}q.v=0;}}const on=path.some(p=>p.r===r&&p.c===c),s=.84*(on?1.16+Math.sin(t*12)*.04:1);q.s=mix(q.s,s,.3);q.m.position.set(X(c),Y(r)+q.o,on?.35:0);q.m.scale.set(q.s*(1+(q.sq||0)),q.s*(1-(q.sq||0)),q.s);q.m.rotation.y=on?Math.sin(t*9)*.4:Math.sin(t*1.2+r+c)*.14-.1;}));
  links.forEach((m,i)=>{const a=path[i],b=path[i+1];m.visible=!!b;if(b){const x0=X(a.c),y0=Y(a.r),x1=X(b.c),y1=Y(b.r);m.position.set((x0+x1)/2,(y0+y1)/2,-.12);m.scale.set(.13,Math.hypot(x1-x0,y1-y0),.13);m.rotation.z=Math.atan2(y1-y0,x1-x0)-Math.PI/2;}});
  const f=S.frame(pts(),.06,0,{inset:[S.tall?120:58,S.tall?8:8,S.tall?60:12,8]});if(U.open)S.look(Math.sin(t*.4)*3,.6,f.d*1.15,0,0,0,.06);else S.set(f,.14);});
fill();U.menu({title:'おそろいつなぎ',sub:'おなじ えを ゆびで 3つ いじょう つないで あつめよう（ななめも OK）',choices:[{t:'はじめから',on:()=>start(1)},...(+store.get('osoroi-lv',1)>1?[{t:'レベル '+store.get('osoroi-lv',1)+' から',on:()=>start(+store.get('osoroi-lv',1))}]:[])]});
U.ready();window.__g={S,start,X,Y,get g(){return g.map(r=>r.map(q=>q?q.k:-1));},get want(){return want;},get moves(){return moves;},get busy(){return busy;},get run(){return run;}};
