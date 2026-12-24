// どうぶつレーサーと カート（すべて このサイトの オリジナル）
import * as T from '../../shared/vendor/three.module.min.js';
import {Builder,sph,cyl,cone,tor,rbox,paintMat,solidMat} from './geo.js';
const INK='#1c2238';
const eyes=(b,x=.17,y=.05,z=.42,s=.085)=>{for(const k of [-1,1]){b.add(sph(12),INK,[k*x,y,z],[s*.8,s*1.25,s*.6]);b.add(sph(8),'#ffffff',[k*x+.025,y+.045,z+s*.45],s*.32);}};
const cheeks=(b,c='#ff9bb0',x=.29,y=-.09,z=.36)=>{for(const k of [-1,1])b.add(sph(10),c,[k*x,y,z],[.075,.05,.04]);};
// head: あたまの まんなかが (0,0,0)・まえが +z
export const CHARS=[
 {id:'mochi',name:'もっちー',col:'#ffcf33',acc:'#ff7a3d',body:'#ffe88a',say:'バランスが いい',st:[3,3,3],
  head:b=>{b.add(sph(22),'#ffe88a',[0,-.03,0],[.54,.45,.48]);eyes(b,.18,.02,.42);cheeks(b);b.add(sph(10),INK,[0,-.09,.455],[.05,.025,.02]);b.add(cyl(.02,.03,.2,6),'#5aa83c',[0,.48,0]);b.add(sph(10),'#7ccb4d',[.11,.6,0],[.13,.05,.08],[0,0,.4]);b.add(sph(10),'#7ccb4d',[-.11,.6,0],[.13,.05,.08],[0,0,-.4]);}},
 {id:'pyon',name:'ぴょん',col:'#ff6f9c',acc:'#ffffff',body:'#ffffff',say:'まがるのが とくい',st:[2,3,4],
  head:b=>{b.add(sph(22),'#ffffff',[0,0,0],[.47,.45,.45]);for(const k of [-1,1]){b.add(sph(12),'#ffffff',[k*.19,.66,-.05],[.12,.42,.08],[-.12,0,-k*.16]);b.add(sph(12),'#ffb3c7',[k*.19,.66,.02],[.06,.32,.05],[-.12,0,-k*.16]);}eyes(b);cheeks(b);b.add(sph(8),'#ff7a9c',[0,-.05,.45],[.05,.035,.03]);b.add(tor(.3,.09,8,18),'#ff4f7d',[0,-.44,0],1,[Math.PI/2,0,0]);}},
 {id:'penta',name:'ペンタ',col:'#2f6fe4',acc:'#ffd23f',body:'#24345e',say:'さいこうそくが はやい',st:[4,2,3],
  head:b=>{b.add(sph(22),'#24345e',[0,0,0],[.48,.47,.46]);b.add(sph(16),'#ffffff',[0,-.05,.13],[.36,.34,.36]);eyes(b,.15,.05,.45);b.add(cone(8),'#ffa21f',[0,-.06,.52],[.1,.2,.07],[Math.PI/2,0,0]);b.add(tor(.3,.09,8,18),'#e8342e',[0,-.44,0],1,[Math.PI/2,0,0]);b.add(sph(8),'#24345e',[0,.5,0],[.06,.12,.06]);}},
 {id:'robo',name:'ロボ ゼロごう',col:'#14b8b0',acc:'#dfe8f5',body:'#c9d4e6',say:'スピードじまん',st:[5,2,2],
  head:b=>{b.add(rbox(.86,.7,.72,.16),'#dfe8f5',[0,0,0]);b.add(rbox(.66,.34,.1,.05),'#182038',[0,.03,.34]);for(const k of [-1,1]){b.add(sph(10),'#4ff3ff',[k*.16,.04,.4],[.07,.09,.03],[0,0,0],true);b.add(cyl(.12,.12,.1,12),'#ff9f1a',[k*.47,0,0],1,[0,0,Math.PI/2]);}b.add(cyl(.025,.025,.26,6),'#8493ad',[0,.45,0]);b.add(sph(10),'#ff4f4f',[0,.6,0],.08,[0,0,0],true);}},
 {id:'kon',name:'コンタ',col:'#ff8a1f',acc:'#ffffff',body:'#ff9b3d',say:'すばやく かそく',st:[3,4,2],
  head:b=>{b.add(sph(20),'#ff9b3d',[0,0,0],[.49,.43,.45]);b.add(sph(14),'#ffffff',[0,-.14,.17],[.36,.25,.32]);b.add(sph(12),'#ffffff',[0,-.1,.4],[.14,.1,.17]);b.add(sph(8),INK,[0,-.06,.57],.045);for(const k of [-1,1]){b.add(cone(8),'#ff9b3d',[k*.29,.47,-.02],[.18,.42,.1],[0,0,-k*.22]);b.add(cone(8),'#5a3018',[k*.3,.58,-.01],[.09,.2,.09],[0,0,-k*.22]);}eyes(b,.19,.06,.41);}},
 {id:'kuma',name:'くまの ゴロ',col:'#8a5a34',acc:'#ffcf33',body:'#a56f43',say:'おもくて つよい',st:[4,2,2],
  head:b=>{b.add(sph(22),'#a56f43',[0,0,0],[.52,.47,.47]);for(const k of [-1,1]){b.add(sph(12),'#a56f43',[k*.36,.36,0],[.17,.17,.1]);b.add(sph(10),'#f3cfa3',[k*.36,.36,.06],[.1,.1,.07]);}b.add(sph(14),'#f3cfa3',[0,-.12,.36],[.2,.16,.17]);b.add(sph(8),INK,[0,-.05,.52],[.07,.05,.04]);eyes(b,.2,.07,.42);}},
 {id:'kero',name:'ケロすけ',col:'#47b53c',acc:'#fff27a',body:'#6fd35c',say:'みぎ ひだりへ すいすい',st:[2,4,4],
  head:b=>{b.add(sph(22),'#6fd35c',[0,-.04,0],[.55,.4,.47]);for(const k of [-1,1]){b.add(sph(14),'#6fd35c',[k*.26,.3,.1],.19);b.add(sph(14),'#ffffff',[k*.26,.32,.19],.135);b.add(sph(10),INK,[k*.25,.32,.3],[.065,.08,.04]);}b.add(tor(.24,.018,6,18,Math.PI),INK,[0,-.04,.43],[1,.6,1],[.1,0,Math.PI]);cheeks(b,'#ff9bb0',.37,-.08,.33);}},
 {id:'mike',name:'ミケ',col:'#9b5de5',acc:'#ffb3d1',body:'#fff4e3',say:'なんでも できる',st:[3,3,3],
  head:b=>{b.add(sph(22),'#fff4e3',[0,0,0],[.5,.44,.45]);b.add(sph(14),'#f29a3c',[.22,.17,.05],[.27,.27,.36]);b.add(sph(14),'#54433b',[-.27,.18,.0],[.22,.24,.34]);b.add(cone(4),'#54433b',[-.29,.45,0],[.19,.32,.13],[0,.8,.2]);b.add(cone(4),'#f29a3c',[.29,.45,0],[.19,.32,.13],[0,.8,-.2]);eyes(b,.18,.02,.44);b.add(sph(8),'#ff7a9c',[0,-.08,.455],[.045,.03,.03]);for(const k of [-1,1])for(const j of [0,1])b.add(cyl(.008,.008,.3,4),'#8c7a6b',[k*.42,-.08-j*.07,.32],1,[0,k*.4,Math.PI/2+k*(j?-.15:.1)]);}}
];
export const KARTS=[
 {id:'std',name:'まるまる号',say:'どんな コースも とくい',st:[0,0,0]},
 {id:'jet',name:'ながれ号',say:'さいこうそく アップ',st:[1,-1,0]},
 {id:'bug',name:'がんがん号',say:'かそくと しばふに つよい',st:[-1,1,0]}
];
function wheelGeo(r,w){const b=new Builder();const R=[0,0,Math.PI/2];b.add(cyl(1,1,1,20),'#20253a',[0,0,0],[r,w,r],R);b.add(tor(r*.86,r*.17,8,20),'#20253a',[w*.42,0,0],1,[0,Math.PI/2,0]);b.add(tor(r*.86,r*.17,8,20),'#20253a',[-w*.42,0,0],1,[0,Math.PI/2,0]);b.add(cyl(1,1,1,16),'#f4f6fb',[0,0,0],[r*.56,w*1.08,r*.56],R);b.add(cyl(1,1,1,5),'#ffc83d',[0,0,0],[r*.32,w*1.2,r*.32],R);return b.geos().solid;}
const wcache={};
export function makeKart(ch,kt=KARTS[0],opt={}){
  const c=ch.col,a=ch.acc,b=new Builder(),kind=kt.id,big=kind==='bug';
  b.add(rbox(1.1,.26,2.1,.1),c,[0,.42,0]);
  if(kind==='jet'){b.add(sph(18),c,[0,.45,1.15],[.36,.2,.85]);b.add(rbox(1.5,.08,.34,.03),a,[0,.3,1.72]);for(const k of [-1,1])b.add(rbox(.08,.24,.4,.03),c,[k*.75,.36,1.72]);b.add(rbox(1.5,.08,.42,.03),a,[0,1.42,-1.2]);for(const k of [-1,1]){b.add(rbox(.07,.62,.32,.02),c,[k*.55,1.12,-1.16]);b.add(rbox(.07,.3,.5,.02),c,[k*.77,1.44,-1.2]);}}
  else if(big){b.add(sph(16),c,[0,.62,1.0],[.56,.3,.55]);b.add(tor(.5,.055,8,16,Math.PI),'#e9edf6',[0,.95,-.62],[1.15,1.6,1]);b.add(cyl(.05,.05,1.35,8),'#e9edf6',[0,.5,1.52],1,[0,0,Math.PI/2]);for(const k of [-1,1]){b.add(sph(10),'#fff6c9',[k*.3,.74,1.42],.12,[0,0,0],true);b.add(rbox(.44,.08,.75,.03),a,[k*.78,.92,.86]);b.add(rbox(.44,.08,.75,.03),a,[k*.78,.92,-.92]);}}
  else{b.add(sph(18),c,[0,.5,1.02],[.58,.27,.6]);b.add(sph(14),a,[0,.62,1.0],[.17,.18,.56]);b.add(tor(.62,.075,8,18,Math.PI),'#e9edf6',[0,.36,1.22],[1,.62,1],[Math.PI/2,0,0]);for(const k of [-1,1])b.add(sph(10),'#fff6c9',[k*.36,.6,1.4],.1,[0,0,0],true);}
  for(const k of [-1,1]){b.add(rbox(.32,.32,1.02,.12),a,[k*.64,.46,0]);b.add(rbox(.1,.2,.98,.04),c,[k*.79,.48,0]);b.add(cyl(.085,.115,.5,12),'#cfd6e4',[k*.27,.72,-1.24],1,[-Math.PI/2+.2,0,0]);b.add(cyl(.07,.07,.02,12),INK,[k*.27,.77,-1.49],1,[-Math.PI/2+.2,0,0]);}
  b.add(rbox(.72,.74,.2,.09),INK,[0,.88,-.5],1,[-.14,0,0]);b.add(rbox(.86,.36,.42,.08),'#5c6785',[0,.66,-.92]);b.add(rbox(.5,.1,.3,.04),a,[0,.89,-.92]);
  b.add(tor(.21,.035,8,18),INK,[0,.96,.47],1,[-.55,0,0]);b.add(cyl(.03,.03,.4,6),'#8a94ad',[0,.83,.6],1,[-1,0,0]);
  const root=new T.Group(),tilt=new T.Group();root.add(tilt);
  const mat=opt.mat||paintMat;const bg=b.geos();const body=new T.Mesh(bg.solid,mat);body.castShadow=!opt.mat;tilt.add(body);if(bg.glow&&!opt.mat)tilt.add(new T.Mesh(bg.glow,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
  // うんてんしゅ
  const d=new Builder();d.add(sph(18),ch.body,[0,.98,-.14],[.36,.4,.32]);d.add(sph(14),a,[0,.95,.02],[.24,.28,.22]);
  for(const k of [-1,1]){d.add(cyl(.085,.085,.5,10),ch.body,[k*.3,1.02,.17],1,[1.15,0,k*.35]);d.add(sph(12),'#ffffff',[k*.21,.98,.44],.11);d.add(sph(12),ch.body,[k*.2,.68,.3],[.13,.12,.28]);}
  if(ch.id==='kon'){d.add(sph(12),'#ff9b3d',[.32,1.05,-.72],[.17,.38,.17],[.4,0,-.3]);d.add(sph(10),'#ffffff',[.42,1.36,-.84],[.12,.17,.12],[.4,0,-.3]);}
  const dg=d.geos(),dm=new T.Mesh(dg.solid,opt.mat||solidMat);dm.castShadow=!opt.mat;tilt.add(dm);
  const hb=new Builder();ch.head(hb);let head;if(opt.mat){head=new T.Group();head.add(new T.Mesh(hb.geos().solid,opt.mat));}else head=hb.mesh();head.position.set(0,1.62,-.1);head.scale.setScalar(1.08);tilt.add(head);
  const rF=big?.4:.33,rB=big?.46:.38,wk=rF+'_'+rB;const gs=wcache[wk]||(wcache[wk]=[wheelGeo(rF,.3),wheelGeo(rB,.4)]);const wheels=[];
  [[-.76,.84,0],[.76,.84,0],[-.78,-.84,1],[.78,-.84,1]].forEach(([x,z,i])=>{const piv=new T.Group(),m=new T.Mesh(gs[i],opt.mat||solidMat);m.castShadow=!opt.mat;piv.position.set(x,i?rB:rF,z);piv.add(m);root.add(piv);wheels.push({piv,m,front:!i,r:i?rB:rF});});
  // バリア
  const bub=new T.Mesh(new T.SphereGeometry(1.75,24,16),new T.MeshStandardMaterial({color:'#9fe8ff',transparent:true,opacity:.28,roughness:.05,metalness:.2,depthWrite:false}));bub.position.y=.95;bub.visible=false;root.add(bub);
  return{root,tilt,head,wheels,bub};
}
