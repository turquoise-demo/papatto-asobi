import {T,stage,shell,figure,$,cl,back,ez,mix,rnd,sph,cyl,cone,tor,rbox,box,canvasTex} from '../../shared/kit3d.js';
import {pic,put,thing} from '../../shared/things3d.js';
const K=window.Kids,U=shell(),S=stage(U.cv,{fov:30,shadow:7,map:2048,sky:['#7cc8ff','#fff3dc'],parts:300}),{sc}=S;$('ov').hidden=true;
const COLORS=[['あか','#E8342E'],['オレンジ','#F7931E'],['きいろ','#FFD23F'],['きみどり','#8BC34A'],['みどり','#2E9E4F'],['みずいろ','#4FC3F7'],['あお','#2563C9'],['むらさき','#8E44AD'],['ピンク','#F78FB3'],['はだいろ','#F5C9A0'],['ちゃいろ','#8D5A3B'],['くろ','#222222'],['はいいろ','#9AA3B8'],['しろ','#FFFFFF']];
const SIZES=[[8,70],[20,120],[42,190]],st={tool:'bucket',color:'#E8342E',size:1,stamp:'star',tpl:'cat',hue:0};
const IC={
 pen:'<svg viewBox="0 0 32 32"><path d="M6 26l3-8L21 6l5 5-12 12z" fill="#F7931E" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 26l3-8 5 5z" fill="#F5C9A0" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/></svg>',
 rainbow:'<svg viewBox="0 0 32 32" fill="none" stroke-width="3.4" stroke-linecap="round"><path d="M4 24a12 12 0 0124 0" stroke="#E8342E"/><path d="M8 24a8 8 0 0116 0" stroke="#FFD23F"/><path d="M12 24a4 4 0 018 0" stroke="#4FC3F7"/></svg>',
 sparkle:'<svg viewBox="0 0 32 32"><path d="M14 3l2.4 7.6L24 13l-7.6 2.4L14 23l-2.4-7.6L4 13l7.6-2.4z" fill="#FFD23F" stroke="#1F2A44" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="24" r="3" fill="#F78FB3"/><circle cx="7" cy="26" r="2" fill="#4FC3F7"/></svg>',
 bucket:'<svg viewBox="0 0 32 32"><path d="M6 12l10-8 10 10-9 9z" fill="#4FC3F7" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/><path d="M26 18c2 3 3 5 3 6.5a3 3 0 01-6 0c0-1.5 1-3.5 3-6.5z" fill="#2563C9"/></svg>',
 stamp:'<svg viewBox="0 0 32 32"><path d="M16 4c4 0 7 3 7 7 0 3-2 4-2 7h-10c0-3-2-4-2-7 0-4 3-7 7-7z" fill="#F78FB3" stroke="#1F2A44" stroke-width="2.2"/><rect x="5" y="20" width="22" height="7" rx="2" fill="#E8342E" stroke="#1F2A44" stroke-width="2.2"/></svg>',
 eraser:'<svg viewBox="0 0 32 32"><path d="M4 21l11-11 9 9-7 7H9z" fill="#fff" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/><path d="M15 10l5-5 9 9-5 5z" fill="#F78FB3" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/></svg>'
};
const TOOLS=[['pen','ペン'],['rainbow','にじ'],['sparkle','キラキラ'],['bucket','バケツ'],['stamp','スタンプ'],['eraser','けしごむ']];
const STAMPS=[['star','ほし'],['heart','ハート'],['flower','はな'],['kira','キラ'],['bubble','あわ'],['note','おんぷ']];
function drawStamp(c,k,x,y,s,color,rot){
  c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=color;c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=Math.max(1.5,s*.04);c.lineJoin='round';
  const r=s/2;c.beginPath();
  if(k==='star'){for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fill();c.stroke();}
  else if(k==='heart'){c.moveTo(0,r*.9);c.bezierCurveTo(-r*1.3,-r*.1,-r*.6,-r*1.1,0,-r*.4);c.bezierCurveTo(r*.6,-r*1.1,r*1.3,-r*.1,0,r*.9);c.fill();c.stroke();
    c.beginPath();c.fillStyle='rgba(255,255,255,.6)';c.ellipse(-r*.45,-r*.35,r*.15,r*.09,-.6,0,7);c.fill();}
  else if(k==='flower'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.moveTo(Math.cos(a)*r*.55+r*.38,Math.sin(a)*r*.55);c.arc(Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.38,0,7);}c.fill();c.stroke();
    c.beginPath();c.fillStyle='#FFD23F';c.arc(0,0,r*.3,0,7);c.fill();c.stroke();}
  else if(k==='kira'){c.moveTo(0,-r);c.quadraticCurveTo(r*.12,-r*.12,r,0);c.quadraticCurveTo(r*.12,r*.12,0,r);c.quadraticCurveTo(-r*.12,r*.12,-r,0);c.quadraticCurveTo(-r*.12,-r*.12,0,-r);c.fill();c.stroke();}
  else if(k==='bubble'){c.arc(0,0,r*.85,0,7);c.globalAlpha=.75;c.fill();c.globalAlpha=1;c.stroke();c.beginPath();c.fillStyle='rgba(255,255,255,.8)';c.arc(-r*.32,-r*.32,r*.2,0,7);c.fill();}
  else if(k==='note'){c.ellipse(-r*.3,r*.55,r*.32,r*.24,-.4,0,7);c.fill();c.stroke();c.beginPath();c.lineWidth=Math.max(3,s*.09);c.strokeStyle=color;c.moveTo(-r*.02,r*.5);c.lineTo(-r*.02,-r*.8);c.quadraticCurveTo(r*.5,-r*.6,r*.6,-r*.1);c.stroke();}
  c.restore();
}

/* ぬりえの下絵（1000×750の座標） */
const TPL={
 cat:['ねこ',h=>{h.ell(500,575,175,140);h.poly([[385,215],[395,85],[480,170]]);h.poly([[615,215],[605,85],[520,170]]);h.circle(500,305,150);
   h.ell(445,290,22,30);h.ell(555,290,22,30);h.dot(450,282,8);h.dot(560,282,8);h.poly([[485,338],[515,338],[500,356]]);
   h.arc(482,358,18,0,Math.PI*.9);h.arc(518,358,18,Math.PI*.1,Math.PI);
   h.line(395,330,300,310);h.line(395,350,300,360);h.line(605,330,700,310);h.line(605,350,700,360);
   h.path(c=>{c.moveTo(655,640);c.quadraticCurveTo(860,640,820,430);c.quadraticCurveTo(805,395,780,430);c.quadraticCurveTo(810,590,665,600);});
   h.ell(430,690,60,30);h.ell(570,690,60,30);}],
 fish:['さかな',h=>{h.poly([[700,380],[900,240],[880,380],[900,520]]);h.ell(460,380,260,165);h.poly([[400,225],[500,120],[590,235]],false);h.poly([[420,535],[480,620],[540,540]],false);
   h.circle(320,345,30);h.dot(326,340,12);h.arc(260,380,90,-.9,.9);
   h.arc(470,330,40,-.9,.9);h.arc(560,380,40,-.9,.9);h.arc(470,430,40,-.9,.9);h.arc(560,280,30,-.6,.9);
   h.circle(160,200,24);h.circle(120,120,16);h.circle(175,60,10);
   h.path(c=>{c.moveTo(0,690);for(let x=0;x<1000;x+=100){c.quadraticCurveTo(x+50,650,x+100,690);}},false);}],
 house:['おうち',h=>{h.rect(605,185,55,110);h.poly([[250,345],[500,145],[750,345]]);h.rect(300,345,400,320);h.rect(450,505,100,160);h.dot(530,590,8);
   h.rect(335,400,85,85);h.line(377,400,377,485);h.line(335,442,420,442);h.rect(580,400,85,85);h.line(622,400,622,485);h.line(580,442,665,442);
   h.circle(140,140,60);for(let i=0;i<8;i++){const a=i*Math.PI/4;h.line(140+Math.cos(a)*80,140+Math.sin(a)*80,140+Math.cos(a)*110,140+Math.sin(a)*110);}
   h.path(c=>{c.moveTo(780,150);c.arc(820,130,40,Math.PI,0);c.arc(880,140,35,Math.PI*1.2,Math.PI*.2);c.lineTo(780,175);c.closePath();});
   h.line(0,665,1000,665);h.path(c=>{c.moveTo(780,665);c.lineTo(800,600);c.lineTo(820,665);c.moveTo(830,665);c.lineTo(850,610);c.lineTo(870,665);},false);}],
 car:['くるま',h=>{h.path(c=>{c.moveTo(200,520);c.lineTo(200,420);c.quadraticCurveTo(200,385,240,385);c.lineTo(320,385);c.lineTo(395,270);c.lineTo(610,270);c.lineTo(690,385);c.lineTo(760,385);c.quadraticCurveTo(810,385,810,430);c.lineTo(810,520);c.closePath();});
   h.poly([[350,380],[408,290],[495,290],[495,380]]);h.poly([[515,380],[515,290],[600,290],[660,380]]);h.line(505,385,505,520);
   h.circle(340,530,72);h.circle(340,530,30);h.circle(670,530,72);h.circle(670,530,30);h.circle(775,430,18);h.rect(190,470,30,25);
   h.line(0,605,1000,605);h.line(80,680,220,680);h.line(420,680,560,680);h.line(760,680,900,680);}],
 flower:['おはな',h=>{h.rect(488,390,24,250);h.ell(415,500,75,30,-.5);h.ell(585,470,75,30,.5);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;h.circle(500+Math.cos(a)*112,280+Math.sin(a)*112,58);}h.circle(500,280,66);
   h.poly([[390,640],[610,640],[575,740],[425,740]]);h.line(380,640,620,640);
   h.path(c=>{c.moveTo(800,200);c.quadraticCurveTo(760,140,800,130);c.quadraticCurveTo(820,140,805,200);c.quadraticCurveTo(870,140,880,180);c.quadraticCurveTo(870,215,805,205);c.closePath();});}],
 blank:['しろい かみ',h=>{}]
};
function helpers(c){
  const S=(f,close)=>{c.beginPath();f();if(close)c.closePath();c.stroke();};
  return{
    circle:(x,y,r)=>S(()=>c.arc(x,y,r,0,Math.PI*2)),
    ell:(x,y,rx,ry,rot=0)=>S(()=>c.ellipse(x,y,rx,ry,rot,0,Math.PI*2)),
    poly:(p,close=true)=>S(()=>{c.moveTo(...p[0]);p.slice(1).forEach(q=>c.lineTo(...q));},close),
    rect:(x,y,w,hh)=>S(()=>c.rect(x,y,w,hh)),
    line:(a,b,x,y)=>S(()=>{c.moveTo(a,b);c.lineTo(x,y);}),
    arc:(x,y,r,a,b)=>S(()=>c.arc(x,y,r,a,b)),
    dot:(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill();},
    path:(f,close=true)=>S(()=>f(c),close)
  };
}
function drawTpl(c,key,w,h,lw=7){
  c.clearRect(0,0,w,h);if(!key||!TPL[key])return;
  const s=Math.min(w/1000,h/750)*.94, ox=(w-1000*s)/2, oy=(h-750*s)/2;
  c.save();c.translate(ox,oy);c.scale(s,s);c.strokeStyle='#1F2A44';c.fillStyle='#1F2A44';c.lineWidth=Math.max(lw,3/s);c.lineCap='round';c.lineJoin='round';
  TPL[key][1](helpers(c));c.restore();
}

function hex(c){const n=parseInt(c.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255];}

// かみ：え(paint)と せん(lines)を かさねて 3Dの かみに はる
let W=1200,H=900;const mkc=()=>document.createElement('canvas'),paint=mkc(),lines=mkc(),view=mkc(),pctx=paint.getContext('2d',{willReadFrequently:true}),lctx=lines.getContext('2d',{willReadFrequently:true}),vc=view.getContext('2d');const DPR=1;
const vt=new T.CanvasTexture(view);vt.colorSpace=T.SRGBColorSpace;vt.anisotropy=8;let PW=8,PH=6,paper=null,desk=null,dirty=true,lay='',undo=[],puff=null,gz=0;
S.floor(70,70,{map:canvasTex(256,256,c=>{c.fillStyle='#e0a566';c.fillRect(0,0,256,256);for(let i=0;i<4;i++){c.fillStyle=i%2?'#d99b5a':'#e6b076';c.fillRect(0,i*64,256,61);}},true)},-.4).material.map.repeat.set(8,8);
function compose(){vc.fillStyle='#fffefa';vc.fillRect(0,0,W,H);vc.drawImage(paint,0,0);vc.drawImage(lines,0,0);vt.needsUpdate=true;dirty=false;}
function sizeTo(tall){lay=tall?'t':'l';let o=null;if(paper){o=mkc();o.width=W;o.height=H;o.getContext('2d').drawImage(paint,0,0);}const ow=W,oh=H;[W,H]=tall?[900,1200]:[1200,900];[PW,PH]=tall?[6,8]:[8,6];for(const c of [paint,lines,view]){c.width=W;c.height=H;}if(o){const s=Math.min(W/ow,H/oh);pctx.drawImage(o,(W-ow*s)/2,(H-oh*s)/2,ow*s,oh*s);}drawTpl(lctx,st.tpl,W,H,9);undo.length=0;vt.dispose();if(paper)sc.remove(paper);if(desk)sc.remove(desk);paper=new T.Mesh(new T.PlaneGeometry(PW,PH),new T.MeshStandardMaterial({map:vt,roughness:.85}));paper.rotation.x=-Math.PI/2;paper.position.y=.02;paper.receiveShadow=true;sc.add(paper);
  desk=S.add(b=>{b.add(rbox(PW+.6,.3,PH+.6,.13),'#5aa9e6',[0,-.16,0]);b.add(rbox(PW+.14,.04,PH+.14,.02),'#ffffff',[0,-.01,0]);const x=PW/2+1.5,z=PH/2;for(let i=0;i<9;i++){const c=COLORS[i][1],X=tall?(i-4)*.72:-x-.1+(i%2)*.18,Z=tall?-z-1.6:(i-4)*.62;b.add(cyl(1,1,1,6),c,[X,-.24,Z],[.15,1.7,.15],tall?[Math.PI/2,0,0]:[0,0,Math.PI/2]);b.add(cone(6),'#f3d3a0',tall?[X,-.24,Z+1.05]:[X+1.05,-.24,Z],[.15,.42,.15],tall?[Math.PI/2,0,0]:[0,0,-Math.PI/2]);}for(const [n,X,Z,s] of [['cup',x+.5,-z+.6,1.7],['apple',x+.4,1,1.3],['cookie',x+.2,z-.2,1.1],['star',-x-.9,z+1.3,1.1]])put(b,n,X,-.4+s*.45,Z,s,.4);});compose();}
const pen=S.add(b=>{b.add(cone(8),'#f3d3a0',[0,.3,0],[.17,.6,.17],[Math.PI,0,0]);b.add(cyl(1,1,1,8),'#ffffff',[0,1.6,0],[.17,2,.17]);b.add(cyl(1,1,1,12),'#dfe5f0',[0,2.65,0],[.18,.16,.18]);});const nibM=new T.MeshStandardMaterial({color:'#e8342e',roughness:.4}),nib=new T.Group();{const a=new T.Mesh(cone(8),nibM);a.position.y=.09;a.rotation.x=Math.PI;a.scale.set(.075,.2,.075);const b=new T.Mesh(cyl(1,1,1,8),nibM);b.position.y=1.5;b.scale.set(.176,1.2,.176);nib.add(a,b);}pen.add(nib);pen.rotation.set(.35,0,-.6);let px=2,pz=2,down=0;
const toast=m=>U.tip(m,1900),blip=(f=520,d=.08,t='sine')=>K.tone(f,d,t,.06,0,1.6);
function snap(){undo.push({img:pctx.getImageData(0,0,W,H),tpl:st.tpl});if(undo.length>16)undo.shift();}
function doUndo(){const s=undo.pop();if(!s){toast('もう もどせないよ');return;}pctx.putImageData(s.img,0,0);if(s.tpl!==st.tpl){st.tpl=s.tpl;drawTpl(lctx,st.tpl,W,H,9);}dirty=true;blip(400);}
const col=()=>{if(st.tool==='rainbow'){st.hue=(st.hue+4)%360;return`hsl(${st.hue},90%,55%)`;}return st.color;};
function seg(a,b){const w=SIZES[st.size][0];dirty=true;if(st.tool==='sparkle'){for(let i=0;i<3;i++){const t=Math.random(),cs=['#FFD23F','#F78FB3','#4FC3F7','#FFFFFF',st.color];drawStamp(pctx,Math.random()<.5?'kira':'star',a.x+(b.x-a.x)*t+(Math.random()-.5)*w*3,a.y+(b.y-a.y)*t+(Math.random()-.5)*w*3,w*(.7+Math.random()),cs[Math.floor(Math.random()*5)],Math.random()*3);}return;}
  pctx.save();pctx.globalCompositeOperation=st.tool==='eraser'?'destination-out':'source-over';pctx.strokeStyle=st.tool==='eraser'?'#000':col();pctx.lineWidth=st.tool==='eraser'?w*1.8:w;pctx.lineCap=pctx.lineJoin='round';pctx.beginPath();pctx.moveTo(a.x,a.y);pctx.lineTo(b.x,b.y);pctx.stroke();pctx.restore();}
const pos=e=>{const p=S.at(e,.02);if(!p)return null;px=p.x;pz=p.z;return{x:(p.x/PW+.5)*W,y:(p.z/PH+.5)*H};},inn=p=>p&&p.x>=0&&p.y>=0&&p.x<W&&p.y<H;let last=null,pid=null;
U.cv.addEventListener('pointerdown',e=>{if(pid!==null||U.open)return;if(puff){flat();return;}const p=pos(e);if(!inn(p))return;if(st.tool==='bucket'){snap();if(flood(p.x,p.y)){blip(330,.15,'triangle');dirty=true;S.burst(px,.2,pz,14,[st.color,'#fff'],3.4,.1);}else undo.pop();return;}if(st.tool==='stamp'){snap();drawStamp(pctx,st.stamp,p.x,p.y,SIZES[st.size][1],st.color,(Math.random()-.5)*.6);dirty=true;blip(500+Math.random()*300);S.burst(px,.2,pz,8,[st.color],2.6,.08);return;}pid=e.pointerId;try{U.cv.setPointerCapture(pid);}catch(_){}snap();down=1;last=p;seg(p,{x:p.x+.01,y:p.y});});
U.cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid){if(!e.buttons)pos(e);return;}for(const v of e.getCoalescedEvents?.()||[e]){const p=pos(v);if(p){seg(last,p);last=p;}}});for(const k of ['pointerup','pointercancel'])U.cv.addEventListener(k,e=>{if(e.pointerId===pid){pid=null;last=null;down=0;}});
function flood(cx,cy){const PW=W,PH=H,x0=Math.floor(cx),y0=Math.floor(cy);const pd=pctx.getImageData(0,0,PW,PH),p=pd.data,l=lctx.getImageData(0,0,PW,PH).data;const i0=(y0*PW+x0)*4;if(l[i0+3]>80)return false;const sr=p[i0],sg=p[i0+1],sb=p[i0+2],sa=p[i0+3];const[fr,fg,fb]=hex(st.color);if(sa>250&&Math.abs(sr-fr)+Math.abs(sg-fg)+Math.abs(sb-fb)<10)return false;
  const tol=90;
  const ok=i=>l[i+3]<=80&&(sa<20?p[i+3]<60:(Math.abs(p[i]-sr)+Math.abs(p[i+1]-sg)+Math.abs(p[i+2]-sb)+Math.abs(p[i+3]-sa))<=tol);
  const seen=new Uint8Array(PW*PH),stack=[x0,y0];
  while(stack.length){
    const y=stack.pop(),x=stack.pop();let xl=x;
    while(xl>=0&&!seen[y*PW+xl]&&ok((y*PW+xl)*4))xl--;xl++;
    let up=false,dn=false;
    for(let xx=xl;xx<PW;xx++){const k=y*PW+xx;if(seen[k]||!ok(k*4))break;seen[k]=1;
      if(y>0){const u=k-PW;if(!seen[u]&&ok(u*4)){if(!up){stack.push(xx,y-1);up=true;}}else up=false;}
      if(y<PH-1){const d=k+PW;if(!seen[d]&&ok(d*4)){if(!dn){stack.push(xx,y+1);dn=true;}}else dn=false;}
    }
  }
  // 線のふちのすき間を埋めるため、2回だけ外側へ広げる
  for(let pass=0;pass<2;pass++){
    const add=[];
    for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){const k=y*PW+x;if(seen[k])continue;
      if(seen[k-1]||seen[k+1]||seen[k-PW]||seen[k+PW]){const i=k*4;if(pass===0||l[i+3]>0||p[i+3]<200)add.push(k);}}
    add.forEach(k=>seen[k]=2);
  }
  for(let k=0;k<seen.length;k++)if(seen[k]){const i=k*4;p[i]=fr;p[i+1]=fg;p[i+2]=fb;p[i+3]=255;}
  pctx.putImageData(pd,0,0);return true;
}


// とびだす：ぬった ところ・せんで かこまれた ところを ふくらませて 立体に する
function pop(){if(puff){flat();return;}const gx=lay==='t'?120:160,gy=lay==='t'?160:120,c=mkc();c.width=gx;c.height=gy;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(paint,0,0,gx,gy);x.drawImage(lines,0,0,gx,gy);const d=x.getImageData(0,0,gx,gy).data,n=gx*gy,on=new Uint8Array(n).fill(1),q=[];const df=(a,b)=>{a*=4;b*=4;const A=d[a+3],B=d[b+3];if(A<50&&B<50)return true;return Math.abs(A-B)<70&&Math.abs(d[a]-d[b])+Math.abs(d[a+1]-d[b+1])+Math.abs(d[a+2]-d[b+2])<46;},push=(k,f)=>{if(on[k]===1&&(f===undefined||df(k,f))){on[k]=0;q.push(k);}};/* はしから つながる おなじ いろは せなか（たいら）に する */for(let i=0;i<gx;i++){push(i);push((gy-1)*gx+i);}for(let j=0;j<gy;j++){push(j*gx);push(j*gx+gx-1);}while(q.length){const k=q.pop(),i=k%gx;if(i)push(k-1,k);if(i<gx-1)push(k+1,k);if(k>=gx)push(k-gx,k);if(k<n-gx)push(k+gx,k);}
  let cnt=0;const D=new Float32Array(n);for(let i=0;i<n;i++){if(on[i]){cnt++;D[i]=1e3;}}if(cnt<n*.004){toast('さきに えを かいてね');return;}for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const k=j*gx+i;if(!D[k])continue;D[k]=Math.min(D[k],i?D[k-1]+1:1,j?D[k-gx]+1:1,i&&j?D[k-gx-1]+1.4:1,j&&i<gx-1?D[k-gx+1]+1.4:1);}for(let j=gy-1;j>=0;j--)for(let i=gx-1;i>=0;i--){const k=j*gx+i;if(!D[k])continue;D[k]=Math.min(D[k],i<gx-1?D[k+1]+1:1,j<gy-1?D[k+gx]+1:1,i<gx-1&&j<gy-1?D[k+gx+1]+1.4:1,j<gy-1&&i?D[k+gx-1]+1.4:1);}
  let h=D.map(v=>v?Math.sqrt(1-Math.pow(1-Math.min(1,v/15),2))*.85+Math.min(v,40)*.012:0);for(let p=0;p<3;p++){const o=h.slice();for(let j=1;j<gy-1;j++)for(let i=1;i<gx-1;i++){const k=j*gx+i;h[k]=(o[k]*2+o[k-1]+o[k+1]+o[k-gx]+o[k+gx])/6;}}
  compose();const g=new T.PlaneGeometry(PW,PH,gx-1,gy-1),P=g.attributes.position;const sn=mkc();sn.width=W;sn.height=H;sn.getContext('2d').drawImage(view,0,0);const tx=new T.CanvasTexture(sn);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(g,new T.MeshPhysicalMaterial({map:tx,roughness:.35,clearcoat:.6}));m.castShadow=m.receiveShadow=true;puff=new T.Group();puff.add(m);const bk=new T.Mesh(rbox(PW+.12,.14,PH+.12,.06),new T.MeshStandardMaterial({color:'#ffffff'}));bk.rotation.x=Math.PI/2;bk.position.z=-.08;bk.castShadow=true;puff.add(bk);sc.add(puff);paper.visible=false;const F=k=>{for(let i=0;i<n;i++)P.setZ(i,h[i]*k);P.needsUpdate=true;};S.tw(.9,k=>F(back(k)),()=>{F(1);g.computeVertexNormals();},.15);let c2=0;S.tw(1,()=>{if(++c2%4===0)g.computeVertexNormals();});S.tw(.01,()=>{},()=>g.computeVertexNormals(),1.2);puff.userData.t0=S.t;K.yay();U.say('とびだした！');for(let i=0;i<3;i++)S.tw(.01,()=>{},()=>S.burst(rnd(-3,3),1.4,rnd(-2,2),24,COLORS.slice(0,8).map(c=>c[1]),6,.12),.2+i*.2);$('b3').textContent='もどる';ui();}
function flat(){if(!puff)return;sc.remove(puff);puff=null;paper.visible=true;K.blip();$('b3').textContent='とびだす！';ui();}
// ボタン
document.head.insertAdjacentHTML('beforeend','<style>#hud .ctl{width:auto;height:44px;padding:0 13px;font-size:15px}#tb,#cb{position:fixed;z-index:3;background:rgba(20,28,64,.62);border-radius:22px;padding:7px;display:flex;gap:6px;box-sizing:border-box}#tb button{border:0;border-radius:15px;background:#fff;color:var(--navy);font:900 11px/1.1 inherit;font-family:inherit;padding:4px 2px 5px;min-width:0;flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;white-space:nowrap}#tb svg{width:30px;height:30px}#tb .on,#cb .on{box-shadow:0 0 0 4px var(--accent)}#cb{flex-wrap:wrap;justify-content:center}#cb button{border:3px solid #fff;border-radius:50%;width:36px;height:36px;padding:0}#cb .sz{background:#fff;display:grid;place-items:center;border-radius:12px}#cb .sz i{border-radius:50%;background:var(--navy);display:block}#cb .sm{border-radius:12px;background:#fff}#cb canvas{width:28px;height:28px;display:block;margin:auto}body.tall #tb{left:8px;right:8px;bottom:calc(var(--ib) + 142px)}body.tall #tip{bottom:calc(var(--ib) + 224px)!important}body.tall #cb{left:8px;right:8px;bottom:var(--ib);height:136px;align-content:center;gap:6px 8px}body:not(.tall) #tb{left:var(--il);top:calc(var(--it) + 58px);bottom:var(--ib);width:74px;flex-direction:column}body:not(.tall) #tb button{justify-content:center;flex:1 1 0;overflow:hidden}body:not(.tall) #cb{right:var(--ir);top:calc(var(--it) + 58px);bottom:var(--ib);width:146px;align-content:center;gap:6px}.tp{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:720px}.tp button{border:0;border-radius:18px;background:#fff;color:var(--navy);font:900 15px inherit;font-family:inherit;padding:7px}.tp canvas,.tp img{width:clamp(110px,24vmin,190px);display:block;border-radius:12px}@media(max-height:430px){#tb svg{width:22px;height:22px}#tb button{font-size:9px;padding:1px}#cb button{width:29px;height:29px}#cb canvas{width:22px;height:22px}body:not(.tall) #cb{gap:4px;width:150px}}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="tb">${TOOLS.map(([k,n])=>`<button type="button" data-t="${k}">${IC[k]}${n}</button>`).join('')}</div><div id="cb">${COLORS.map(([n,c])=>`<button type="button" data-c="${c}" style="background:${c}" aria-label="${n}"></button>`).join('')}${SIZES.map((_,i)=>`<button type="button" class="sz" data-s="${i}" aria-label="${['ほそい','ふつう','ふとい'][i]}"><i style="width:${7+i*7}px;height:${7+i*7}px"></i></button>`).join('')}${STAMPS.map(([k,n])=>`<button type="button" class="sm" data-m="${k}" aria-label="${n}"></button>`).join('')}</div>`);
document.querySelectorAll('.sm').forEach(b=>{const c=mkc();c.width=c.height=56;drawStamp(c.getContext('2d'),b.dataset.m,28,28,44,'#F7931E',0);b.appendChild(c);});
U.hud('<button type="button" class="ctl" id="b1">ぬりえ</button><button type="button" class="ctl" id="b2">もどす</button><button type="button" class="ctl" id="b4">けす</button><span class="sp"></span><button type="button" class="ctl" id="b5">かざる</button><button type="button" class="ctl" id="b6">みる</button><button type="button" class="ctl red" id="b3">とびだす！</button>');
function ui(){document.querySelectorAll('#tb button').forEach(b=>b.classList.toggle('on',b.dataset.t===st.tool));document.querySelectorAll('#cb [data-c]').forEach(b=>b.classList.toggle('on',b.dataset.c===st.color));document.querySelectorAll('#cb .sz').forEach(b=>b.classList.toggle('on',+b.dataset.s===st.size));document.querySelectorAll('.sm').forEach(b=>{b.classList.toggle('on',st.tool==='stamp'&&b.dataset.m===st.stamp);b.style.display=st.tool==='stamp'?'':'none';});nibM.color.set(st.tool==='eraser'?'#ffb3c6':st.color);for(const i of ['tb','cb'])$(i).style.visibility=puff?'hidden':'';}
$('tb').onclick=$('cb').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t)st.tool=d.t;if(d.c){st.color=d.c;if(st.tool==='eraser')st.tool='pen';}if(d.s)st.size=+d.s;if(d.m){st.stamp=d.m;st.tool='stamp';}blip(660);ui();};
$('b1').onclick=()=>{flat();const e=U.menu({title:'なにを ぬる？',html:'<div class="tp"></div>',choices:[{t:'とじる',on:()=>{}}]}),B=e.querySelector('.tp');Object.entries(TPL).forEach(([k,[n]])=>{const b=document.createElement('button'),c=mkc();b.type='button';c.width=320;c.height=240;drawTpl(c.getContext('2d'),k,320,240,9);b.append(c,n);b.onclick=()=>{snap();st.tpl=k;pctx.clearRect(0,0,W,H);drawTpl(lctx,k,W,H,9);st.tool=k==='blank'?'pen':'bucket';dirty=true;e.hidden=true;ui();blip(700);};B.appendChild(b);});};
$('b2').onclick=()=>{flat();doUndo();};$('b3').onclick=pop;$('b4').onclick=()=>{flat();U.menu({title:'ぜんぶ けす？',choices:[{t:'けす',on(){snap();pctx.clearRect(0,0,W,H);dirty=true;blip(250,.2,'triangle');}},{t:'やめる',on:()=>{}}]});};addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='z'){e.preventDefault();doUndo();}});
const KEY='papatto-oekaki-gallery',gal=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return[];}};
$('b5').onclick=()=>{compose();const c=mkc();c.width=W*.6;c.height=H*.6;c.getContext('2d').drawImage(view,0,0,c.width,c.height);const g=gal();g.unshift(c.toDataURL('image/jpeg',.82));while(g.length){try{localStorage.setItem(KEY,JSON.stringify(g.slice(0,12)));toast('ギャラリーに かざったよ');K.yay(false);return;}catch(e){g.pop();}}toast('このブラウザでは ほぞん できないみたい');};
$('b6').onclick=()=>{flat();const g=gal(),e=U.menu({title:'ギャラリー',sub:g.length?'えを おすと、つづきから かけるよ':'まだ なにも ないよ。えが できたら「かざる」を おしてね',html:'<div class="tp"></div>',choices:[{t:'とじる',on:()=>{}}]}),B=e.querySelector('.tp');g.forEach(s=>{const b=document.createElement('button'),m=new Image();b.type='button';b.setAttribute('aria-label','この えの つづきを かく');m.src=s;b.appendChild(m);b.onclick=()=>{snap();st.tpl=null;drawTpl(lctx,null,W,H);pctx.clearRect(0,0,W,H);const k=Math.min(W/m.width,H/m.height);pctx.drawImage(m,(W-m.width*k)/2,(H-m.height*k)/2,m.width*k,m.height*k);dirty=true;e.hidden=true;toast('つづきから かけるよ');};B.appendChild(b);});};
S.run((dt,t)=>{if(lay!==(S.tall?'t':'l')){flat();sizeTo(S.tall);}if(dirty)compose();pen.visible=!U.open&&!puff&&st.tool!=='bucket'&&st.tool!=='stamp';pen.position.set(mix(pen.position.x,px,.5),mix(pen.position.y,down?.03:.55,.35),mix(pen.position.z,pz,.5));const x=PW/2+.35,z=PH/2+.35,lo=S.h<430,I=S.tall?[110,4,215,4]:[lo?56:62,166,12,96];
  if(puff){const q=t-puff.userData.t0;puff.position.set(0,PH/2*Math.min(1,back(cl(q,0,1)))+.2,0);puff.rotation.set(mix(-Math.PI/2,-.12,back(cl(q,0,1))),Math.sin(q*1.1)*.5*cl(q-.6,0,1),0);S.set(S.frame([[-x,0,1],[x,0,1],[-x,PH+.9,0],[x,PH+.9,0]],.12,0,{inset:[S.tall?120:66,20,20,20]}),.1);}else S.set(S.frame([[-x,0,-z],[x,0,-z],[-x,0,z],[x,0,z]],1.22,0,{inset:I}),.12);});
sizeTo(S.tall);ui();U.tip('いろを えらんで えの なかを タッチ！',4000);U.ready();window.__g={S,st,ui,pop,get PW(){return PW;},get PH(){return PH;},get puff(){return puff;}};
