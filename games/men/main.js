import {T as TH3,stage,shell,figure,$,cl,back,ez,mix,rnd,noise,sph,cyl,cone,tor,rbox,box,canvasTex} from '../../shared/kit3d.js';
import {pic,put,thing} from '../../shared/things3d.js';
const T=TH3,K=window.Kids,Kids=K,U=shell(),S=stage(U.cv,{fov:32,shadow:6,map:2048,sky:['#ffb35c','#fff3dc'],parts:280}),{sc}=S;$('ov').hidden=true;
const NOODLES=[
 {id:'ramen',name:'ラーメン',dish:'bowl',rim:'#C8342A',col:'#F2CF63',w:.012,n:46,wave:'kink'},
 {id:'udon',name:'うどん',dish:'bowl',rim:'#3B3B4F',col:'#FBF4E2',w:.032,n:20,wave:'soft'},
 {id:'spa',name:'スパゲティ',dish:'plate',rim:'#2C7FB8',col:'#F1C25B',w:.012,n:40,wave:'nest'},
 {id:'soba',name:'そば',dish:'bowl',rim:'#5A3A22',col:'#9C8571',w:.013,n:40,wave:'soft'},
 {id:'yaki',name:'やきそば',dish:'plate',rim:'#3A8F4F',col:'#B97A3A',w:.013,n:44,wave:'kink'},
 {id:'hiyashi',name:'ひやしちゅうか',dish:'plate',rim:'#4FA3D9',col:'#F2D06B',w:.011,n:44,wave:'kink'}
];
// スープ・ソース（それぞれの めんに あうもの）
const SOUPS={
 ramen:[['shoyu','しょうゆ','#8B5A2B'],['miso','みそ','#C08A3E'],['shio','しお','#F1DFAE'],['tonkotsu','とんこつ','#F4EDE1']],
 udon:[['kake','かけ','#E3B66B'],['curry','カレー','#C9861E'],['kitsune','きつね','#D9A55B']],
 spa:[['tomato','トマト','#D9412B'],['cream','クリーム','#F6EBD3'],['meat','ミート','#A8402A'],['genove','バジル','#6E9E3A']],
 soba:[['atatakai','あったかい','#7A4E2A'],['zaru','ざる',null]],
 yaki:[['sauce','ソース',null],['shioyaki','しお',null]],
 hiyashi:[['gomadare','ごまだれ','#D9B27A'],['amazu','あまず','#E7C58A']]
};
// トッピング：cat=なかま, col=いろ, e=えもじ または d=じぶんで かく
const TOP=[
 {id:'chashu',name:'チャーシュー',e:'🍖',cat:'meat',col:'brown'},
 {id:'meat',name:'おにく',e:'🥩',cat:'meat',col:'red'},
 {id:'bacon',name:'ベーコン',e:'🥓',cat:'meat',col:'pink'},
 {id:'egg',name:'ゆでたまご',d:'egg',cat:'egg',col:'yellow'},
 {id:'medama',name:'めだまやき',e:'🍳',cat:'egg',col:'yellow'},
 {id:'nori',name:'のり',d:'nori',cat:'sea',col:'dark'},
 {id:'naruto',name:'なると',d:'naruto',cat:'sea',col:'pink'},
 {id:'ebiten',name:'えびてん',e:'🍤',cat:'sea',col:'orange'},
 {id:'ebi',name:'えび',e:'🦐',cat:'sea',col:'orange'},
 {id:'ika',name:'いか',e:'🦑',cat:'sea',col:'white'},
 {id:'tako',name:'たこ',e:'🐙',cat:'sea',col:'red'},
 {id:'negi',name:'ねぎ',d:'negi',cat:'veg',col:'green'},
 {id:'menma',name:'メンマ',d:'menma',cat:'veg',col:'brown'},
 {id:'corn',name:'コーン',e:'🌽',cat:'veg',col:'yellow'},
 {id:'tomato',name:'トマト',e:'🍅',cat:'veg',col:'red'},
 {id:'broccoli',name:'ブロッコリー',e:'🥦',cat:'veg',col:'green'},
 {id:'kinoko',name:'きのこ',e:'🍄',cat:'veg',col:'brown'},
 {id:'carrot',name:'にんじん',e:'🥕',cat:'veg',col:'orange'},
 {id:'cabbage',name:'キャベツ',e:'🥬',cat:'veg',col:'green'},
 {id:'piman',name:'ピーマン',e:'🫑',cat:'veg',col:'green'},
 {id:'basil',name:'バジル',e:'🌿',cat:'veg',col:'green'},
 {id:'cucumber',name:'きゅうり',e:'🥒',cat:'veg',col:'green'},
 {id:'lemon',name:'レモン',e:'🍋',cat:'veg',col:'yellow'},
 {id:'aburaage',name:'あぶらあげ',d:'age',cat:'veg',col:'orange'},
 {id:'cheese',name:'チーズ',e:'🧀',cat:'milk',col:'yellow'},
 {id:'butter',name:'バター',e:'🧈',cat:'milk',col:'yellow'},
 {id:'garlic',name:'にんにく',e:'🧄',cat:'spice',col:'white'},
 {id:'chili',name:'とうがらし',e:'🌶️',cat:'spice',col:'red'},
 {id:'ichigo',name:'いちご',e:'🍓',cat:'sweet',col:'red'},
 {id:'choco',name:'チョコ',e:'🍫',cat:'sweet',col:'brown'},
 {id:'candy',name:'キャンディ',e:'🍬',cat:'sweet',col:'pink'},
 {id:'pudding',name:'プリン',e:'🍮',cat:'sweet',col:'yellow'}
];
const TT=Object.fromEntries(TOP.map(t=>[t.id,t]));
// あいしょうの いい くみあわせ
const GOOD={
 ramen:['chashu','egg','nori','negi','naruto','menma','corn','butter','garlic'],
 udon:['ebiten','negi','egg','naruto','aburaage','meat','kinoko','nori'],
 spa:['tomato','basil','cheese','bacon','kinoko','ebi','garlic','broccoli','chili','ika','tako'],
 soba:['ebiten','negi','nori','egg','kinoko','aburaage','naruto'],
 yaki:['meat','cabbage','carrot','nori','medama','ebi','ika','piman','bacon','tako'],
 hiyashi:['cucumber','egg','tomato','chashu','ebi','nori','corn','lemon']
};
const SOUPGOOD={miso:['corn','butter'],shoyu:['naruto','menma'],shio:['lemon','negi'],tonkotsu:['garlic','negi'],kake:['negi','naruto'],curry:['meat','negi'],kitsune:['aburaage','negi'],
 tomato:['basil','cheese'],cream:['bacon','kinoko','egg'],meat:['cheese','basil'],genove:['garlic','ebi'],atatakai:['ebiten','negi'],zaru:['nori','negi'],sauce:['medama','nori'],shioyaki:['lemon','ika'],gomadare:['cucumber','chashu'],amazu:['tomato','cucumber']};
const CATN={meat:'おにく',egg:'たまご',sea:'うみの もの',veg:'やさい',milk:'ミルク',spice:'ピリッ',sweet:'あまいもの'};


let noodle=null,soup=null,items=[],step=0,sel=null,best=+(localStorage.getItem('men-best')||0);
function score(){
  const ids=[...new Set(items.map(i=>i.id))],good=GOOD[noodle.id],sg=SOUPGOOD[soup[0]]||[];
  const sweets=ids.filter(i=>TT[i].cat==='sweet');
  const aisho=Math.max(0,Math.min(40,ids.filter(i=>good.includes(i)).length*8+ids.filter(i=>sg.includes(i)).length*6+(ids.length?4:0))-sweets.length*9);
  const cols=new Set(ids.map(i=>TT[i].col)),cats=new Set(ids.map(i=>TT[i].cat).filter(c=>c!=='sweet'));
  const irodori=Math.min(25,cols.size*5),balance=Math.min(20,cats.size*5);
  const n=items.length,mori=n>=4&&n<=10?15:(n>=2&&n<=14?9:4);
  // ちらばり（かたよって いないか）
  const spread=n>1?Math.min(1,items.reduce((a,i)=>a+Math.hypot(i.x-.5,i.y-.5),0)/n/.18):0;const mori2=Math.round(mori*(.6+.4*spread));
  return{aisho,irodori,balance,mori:mori2,total:aisho+irodori+balance+mori2,sweets:sweets.length,ids};}
function main(){const cnt={};items.forEach(i=>cnt[i.id]=(cnt[i.id]||0)+1);let m=null;Object.entries(cnt).forEach(([k,v])=>{if(!m||v>m[1])m=[k,v];});return m;}
function dishName(){if(!items.length||!soup)return noodle.name;const [id,n]=main(),t=TT[id];
  const pre=items.some(i=>TT[i.id].cat==='sweet')?'ふしぎな ':'';const amt=n>=4?'ドーンと ':n>=3?'たっぷり ':n===2?'ダブル ':'';
  const sp=noodle.id==='yaki'||noodle.id==='hiyashi'||soup[0]==='zaru'?soup[1]:soup[1];return `${pre}${amt}${t.name} ${sp}${noodle.name}`;}
function rankOf(p){return p>=90?['でんせつの シェフ','★★★★★']:p>=75?['プロの シェフ','★★★★']:p>=58?['にんきの シェフ','★★★']:p>=40?['みならい シェフ','★★']:['あたらしい あじ','★'];}
function comment(s){if(s.sweets)return s.sweets>=2?'あまくて しょっぱい…！ だれも しらない あじだね！':'えっ、それ いれちゃう!? ゆうきの ある りょうりだね';
  if(s.aisho>=36)return noodle.name+'に ぴったりの ぐざいばかり！ おみせで だせるよ';
  if(s.irodori>=25)return 'いろが いっぱいで、みた だけで げんきが でるね';
  if(s.balance>=20)return 'おにくも やさいも ぜんぶ はいって、えいよう まんてん！';
  if(s.mori<8)return items.length>10?'ちょっと のせすぎかな？ めんが みえないよ':'もうすこし のせると、もっと おいしそう';
  return 'やさしい あじが しそうな '+noodle.name+'だね';}

// ぐざいの 3D（おおよそ 1の おおきさ、うえむき）
const GZ={
 chashu:b=>{b.add(cyl(1,1,1,28),'#c98a68',[0,.08,0],[.48,.14,.44]);b.add(tor(.46,.05,8,28),'#7a3f22',[0,.09,0],[1,.94,1],[Math.PI/2,0,0]);b.add(tor(.24,.05,8,22,4.6),'#f3d3bd',[.02,.15,0],[1,.9,.5],[Math.PI/2,0,0]);b.add(sph(12),'#e8b79a',[.12,.14,.1],[.12,.04,.1]);},
 meat:b=>{for(let i=0;i<4;i++)b.add(sph(14),i%2?'#a65238':'#8f4028',[(i-1.5)*.2,.1+(i%2)*.07,(i%2-.5)*.2],[.26,.09,.3],[.2,i,.2]);},
 bacon:b=>{for(let k=0;k<2;k++)for(let i=0;i<9;i++){const x=(i-4)*.12,y=.12+Math.sin(i*1.4+k)*.06;b.add(rbox(.14,.05,.3,.02),'#d8543f',[x,y,(k-.5)*.4],1,[0,.2,Math.cos(i*1.4+k)*.4]);b.add(rbox(.14,.054,.09,.02),'#ffe3d3',[x,y+.004,(k-.5)*.4],1,[0,.2,Math.cos(i*1.4+k)*.4]);}},
 egg:b=>{b.add(sph(26),'#ffffff',[0,.06,0],[.42,.24,.5]);b.add(sph(20),'#f5a623',[0,.2,.03],[.25,.12,.26]);b.add(sph(12),'#ffd166',[-.06,.29,-.02],[.11,.04,.1]);},
 medama:b=>{for(let i=0;i<7;i++){const a=i*.9;b.add(sph(16),'#ffffff',[Math.cos(a)*.26,.05,Math.sin(a)*.24],[.3,.06,.28]);}b.add(sph(20),'#ffb31f',[0,.12,0],[.24,.16,.24]);},
 nori:b=>{b.add(rbox(.72,.05,1,.02),'#1e3325',[0,.12,0],1,[.12,0,0]);for(let i=0;i<5;i++)b.add(rbox(.7,.012,.03,.005),'#35563f',[0,.148-(i-2)*.021,(i-2)*.18],1,[.12,0,0]);},
 naruto:b=>{b.add(cyl(1,1,1,12),'#ffffff',[0,.08,0],[.44,.13,.44]);for(let i=0;i<12;i++)b.add(sph(8),'#ffffff',[Math.cos(i*.524)*.42,.08,Math.sin(i*.524)*.42],[.09,.065,.09]);for(let i=0;i<34;i++){const a=i*.36,r=.03+i*.0085;b.add(sph(6),'#f0608f',[Math.cos(a)*r,.148,Math.sin(a)*r],[.045,.02,.045]);}},
 ebiten:b=>{b.add(sph(18),'#e6a23c',[0,.18,0],[.24,.2,.5]);for(let i=0;i<34;i++){const y=1-i/33*2,r=Math.sqrt(1-y*y),a=i*2.4;b.add(sph(6),i%2?'#f2c066':'#d98f2b',[Math.cos(a)*r*.24,.18+Math.sin(a)*r*.2,y*.5],.075);}for(const k of [-1,1])b.add(cone(4),'#f0533c',[k*.1,.2,-.62],[.1,.3,.05],[-1.5,0,k*.4]);},
 ebi:b=>{for(let i=0;i<8;i++){const a=.3+i*.42;b.add(sph(12),i%2?'#ff9a72':'#ffc1a3',[Math.cos(a)*.3,.14,Math.sin(a)*.3-.05],[.17-i*.011,.15-i*.009,.17-i*.011]);}for(const k of [-1,1])b.add(cone(4),'#f0533c',[-.36,.14,-.2+k*.06],[.08,.24,.04],[-1.5,0,.6+k*.4]);},
 ika:b=>{for(let i=0;i<3;i++)b.add(tor(.2,.075,10,24),'#fff6f2',[Math.cos(i*2.1)*.22,.09+i*.05,Math.sin(i*2.1)*.22],1,[Math.PI/2+.15*(i-1),0,0]);},
 tako:b=>{for(let i=0;i<9;i++){const a=i*.62,r=.36-i*.024;b.add(sph(12),'#d8574a',[Math.cos(a)*r,.13,Math.sin(a)*r],.16-i*.011);b.add(sph(8),'#ffd3c8',[Math.cos(a)*(r+.02),.25-i*.011,Math.sin(a)*(r+.02)],[.055,.03,.055]);}},
 negi:b=>{for(let i=0;i<11;i++){const a=i*2.4,r=.1+Math.sqrt(i)*.1;b.add(tor(.075,.03,6,14),i%2?'#6dbb4c':'#b8e08e',[Math.cos(a)*r,.07+(i%3)*.03,Math.sin(a)*r],1,[1.3+(i%3)*.2,i,0]);}},
 menma:b=>{for(let i=0;i<4;i++)b.add(rbox(.16,.1,.8,.04),['#c9924f','#b07a3c','#d9a766','#bf8846'][i],[(i-1.5)*.17,.09+(i%2)*.06,0],1,[0,(i-1.5)*.22,0]);},
 corn:b=>{for(let i=0;i<22;i++){const a=i*2.4,r=Math.sqrt(i)*.088;b.add(sph(8),i%3?'#ffd23f':'#ffc21a',[Math.cos(a)*r,.08+(i%4)*.035,Math.sin(a)*r],[.075,.065,.065],[0,a,0]);}},
 tomato:b=>{for(let i=0;i<3;i++){const a=i*2.1;b.add(sph(18),'#e8342e',[Math.cos(a)*.22,.14,Math.sin(a)*.22],[.24,.2,.17],[0,a,.3]);b.add(sph(12),'#ff8a78',[Math.cos(a)*.22,.2,Math.sin(a)*.22],[.17,.16,.11],[0,a,.3]);}},
 broccoli:b=>{b.add(cyl(.8,1,1,10),'#a4d06f',[0,.1,0],[.13,.26,.13]);for(let i=0;i<14;i++){const a=i*2.4,r=Math.sqrt(i)*.085;b.add(sph(10),i%2?'#3f9a45':'#54b356',[Math.cos(a)*r,.4-r*.45,Math.sin(a)*r],.14);}},
 kinoko:b=>{for(let i=0;i<3;i++){const a=i*2.1,x=Math.cos(a)*.2,z=Math.sin(a)*.2;b.add(cyl(.8,1,1,10),'#f5e6cf',[x,.12,z],[.08,.24,.08]);b.add(sph(16),i?'#a8683a':'#8a522c',[x,.26,z],[.2,.13,.2]);}},
 carrot:b=>{for(let i=0;i<3;i++){const a=i*2.1,x=Math.cos(a)*.24,z=Math.sin(a)*.24;for(let k=0;k<5;k++)b.add(sph(10),'#ff8a1e',[x+Math.cos(k*1.257)*.11,.08+i*.04,z+Math.sin(k*1.257)*.11],[.1,.06,.1]);b.add(sph(10),'#ffb35c',[x,.12+i*.04,z],[.08,.04,.08]);}},
 cabbage:b=>{for(let i=0;i<5;i++)b.add(sph(14),i%2?'#a9db78':'#cdeca2',[Math.cos(i*1.26)*.2,.1+i*.03,Math.sin(i*1.26)*.2],[.3,.05,.24],[.3*(i%2?1:-1),i,.25]);},
 piman:b=>{for(let i=0;i<4;i++)b.add(tor(.17,.05,8,16),i%2?'#2e9e4f':'#45b863',[Math.cos(i*1.57)*.22,.09+i*.03,Math.sin(i*1.57)*.22],[1,1.15,1],[1.35,i,0]);},
 basil:b=>{for(let i=0;i<4;i++){const a=i*1.57+.3;b.add(sph(14),i%2?'#2f8f3f':'#43ab50',[Math.cos(a)*.24,.1,Math.sin(a)*.24],[.28,.05,.16],[0,-a,.25]);}},
 cucumber:b=>{for(let i=0;i<4;i++){const x=(i-1.5)*.22;b.add(cyl(1,1,1,22),'#3f9a45',[x,.12,0],[.28,.07,.28],[0,0,.5]);b.add(cyl(1,1,1,20),'#d8f0b0',[x-.012,.135,0],[.24,.075,.24],[0,0,.5]);}},
 lemon:b=>{b.add(cyl(1,1,1,28),'#ffd02a',[0,.08,0],[.42,.1,.42]);b.add(cyl(1,1,1,26),'#fff8d0',[0,.085,0],[.37,.105,.37]);for(let i=0;i<8;i++){const a=i*.785;b.add(sph(10),'#ffe25c',[Math.cos(a)*.2,.135,Math.sin(a)*.2],[.14,.02,.07],[0,-a,0]);}},
 aburaage:b=>{b.add(rbox(.95,.16,.72,.07),'#d9963f',[0,.1,0]);for(let i=0;i<8;i++)b.add(sph(8),'#eebb6c',[-.33+(i%4)*.22,.18,-.17+Math.floor(i/4)*.34],[.08,.025,.09]);},
 cheese:b=>{b.add(cyl(1,1,1,3),'#ffd23f',[0,.14,0],[.5,.24,.5]);for(const [x,z] of [[.1,.1],[-.14,.05],[0,-.2]])b.add(sph(10),'#eeb21c',[x,.26,z],[.08,.02,.08]);},
 butter:b=>{b.add(rbox(.6,.26,.5,.06),'#ffe680',[0,.16,0]);b.add(sph(14),'#fff0a8',[0,.02,0],[.5,.04,.44]);},
 garlic:b=>{for(let i=0;i<6;i++)b.add(sph(12),i%2?'#fffaf0':'#f3e6d6',[Math.cos(i*1.05)*.2,.09+(i%2)*.05,Math.sin(i*1.05)*.2],[.17,.06,.11],[0,i,.2]);},
 chili:b=>{for(let i=0;i<7;i++){const a=i*2.4,r=.06+i*.05;b.add(tor(.075,.032,6,14),'#e02b20',[Math.cos(a)*r,.08+(i%3)*.03,Math.sin(a)*r],1,[1.3,i,0]);}}};
const TG={ichigo:'strawberry',candy:'candy',pudding:'pudding'};function top3(id){const g=new T.Group();if(TG[id]){const m=thing(TG[id],.82);m.position.y=.4;g.add(m);}else if(id==='choco')g.add(S.mesh(b=>{b.add(rbox(.8,.14,.62,.04),'#6b3f26',[0,.1,0]);for(let i=0;i<6;i++)b.add(rbox(.21,.07,.24,.03),'#8a5535',[(i%3-1)*.25,.18,(Math.floor(i/3)-.5)*.28]);}));else g.add(S.mesh(GZ[id]));return g;}
const icon={},ic=id=>icon[id]||(icon[id]=pic(top3(id),{yaw:.3,pitch:.75}));
// ばめん
S.floor(70,70,{map:canvasTex(256,256,c=>{c.fillStyle='#d99a5c';c.fillRect(0,0,256,256);for(let i=0;i<4;i++){c.fillStyle=i%2?'#d29050':'#dfa468';c.fillRect(0,i*64,256,61);}},true)},-.9).material.map.repeat.set(8,8);
S.add(b=>{b.add(rbox(8.6,.16,6.6,.07),'#b8433a',[0,-.86,0]);b.add(rbox(8,.03,6,.01),'#d65a4c',[0,-.77,0]);for(const k of [0,1])b.add(cyl(.6,1,1,10),'#8a3a22',[4.7+k*.32,-.62,.2],[.09,5.4,.09],[Math.PI/2,0,0]);b.add(rbox(1,.24,.4,.1),'#fff0d8',[4.86,-.76,-1.9]);for(const [n,x,z,s] of [['cup',-5.4,-2.6,1.8],['tomato',-5.7,.4,1.2],['corn',-5.6,2,1.2],['carrot',6.4,-2.6,1.4],['mushroom',6.6,2.2,1.1]])put(b,n,x,-.9+s*.46,z,s);});
const me=figure('kuma',{s:1.9});me.root.position.set(0,-.9,-5.2);sc.add(me.root);me.head.add(S.mesh(b=>{b.add(cyl(1,1,1,20),'#ffffff',[0,.72,0],[.36,.3,.36]);for(let i=0;i<6;i++)b.add(sph(12),'#ffffff',[Math.cos(i*1.05)*.24,.98,Math.sin(i*1.05)*.24],.24);}));
let dish=null,nood=null,liq=null,TP=[];const R3=()=>noodle&&noodle.dish==='bowl'?2.35:2.45,HY=()=>noodle&&noodle.dish==='bowl'?.42:.22;
const lathe=(pts,c,seg=56)=>{const m=new T.Mesh(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg),new T.MeshStandardMaterial({color:c,roughness:.3,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m;};
function vessel(){if(dish)sc.remove(dish);dish=new T.Group();sc.add(dish);const N=noodle;if(!N||N.dish==='plate'){dish.add(lathe([[0,-.7],[1.7,-.7],[1.9,-.62],[2.9,-.25],[3.05,-.14],[2.95,-.12],[1.9,-.48],[0,-.52]],'#ffffff'));dish.add(S.mesh(b=>b.add(tor(2.82,.05,8,64),N?N.rim:'#c9d4f2',[0,-.18,0],1,[Math.PI/2,0,0])));}else{dish.add(lathe([[.95,-.85],[1.05,-.6],[1.9,-.35],[2.6,.25],[2.85,.95],[2.95,1]],N.rim));dish.add(lathe([[0,-.42],[1.7,-.25],[2.45,.3],[2.7,.95],[2.95,1]],'#fffaf0'));dish.add(S.mesh(b=>{b.add(tor(2.9,.07,8,64),'#ffffff',[0,1,0],1,[Math.PI/2,0,0]);for(let i=0;i<20;i++){const a=i/20*Math.PI*2;b.add(sph(8),'#ffffff',[Math.cos(a)*2.76,.55,Math.sin(a)*2.76],[.09,.12,.09]);}}));}
  S.tw(.4,k=>dish.scale.setScalar(.6+.4*back(k)));}
function noodles(){if(nood)sc.remove(nood);nood=null;if(!noodle)return;const N=noodle,b0=soup&&soup[0],col=new T.Color(b0==='sauce'?'#8A4E22':b0==='shioyaki'?'#D9B05E':N.col),r=Math.max(.05,N.w*3.6),R=R3()-.35,H=HY();nood=new T.Group();const n=Math.round(N.n*(N.id==='udon'?1.4:1.25)),ms=[0,1,2].map(i=>new T.MeshStandardMaterial({color:col.clone().offsetHSL(0,0,(i-1)*.045),roughness:.55}));
  for(let i=0;i<n;i++){const p=[],lay=i/n;if(N.wave==='nest'){const r0=.25+Math.random()*(R-.5),a0=rnd(0,7),L=rnd(2,5);for(let k=0;k<=16;k++){const a=a0+k/16*L,q=r0+Math.sin(k*.9+i)*.12;p.push(new T.Vector3(Math.cos(a)*q,H-.25+lay*.34+(1-r0/R)*.28+Math.sin(k*1.3+i)*.05,Math.sin(a)*q));}}
   else{const z0=rnd(-R,R)*.92,an=rnd(-.5,.5)+(i%3-1)*.5,hw=Math.sqrt(Math.max(.05,R*R-z0*z0)),fr=N.wave==='kink'?5.5:2,am=N.wave==='kink'?.075:.13,ph2=rnd(0,7),st=N.wave==='kink'?26:14;for(let k=0;k<=st;k++){const x=-hw+k/st*hw*2,z=z0+Math.sin(x*fr+ph2)*am;const y=H-.2+lay*.3+(1-(x*x+z*z)/(R*R))*(N.dish==='plate'?.42:.12)+Math.sin(x*fr*.7+ph2)*.04;p.push(new T.Vector3(x*Math.cos(an)-z*Math.sin(an),y,x*Math.sin(an)+z*Math.cos(an)));}}
   const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),p.length*2,r,6),ms[i%3]);m.castShadow=m.receiveShadow=true;nood.add(m);}sc.add(nood);}
function sauce(){if(liq)sc.remove(liq);liq=null;if(!soup)return;const c=soup[2];liq=new T.Group();sc.add(liq);if(soup[0]==='zaru'){liq.add(S.mesh(b=>{for(let i=0;i<26;i++){const x=(i-12.5)*.19,l=Math.sqrt(Math.max(.1,6.2-x*x));b.add(cyl(1,1,1,8),i%2?'#d9b877':'#c7a363',[x,-.05,0],[.09,l*2,.09],[Math.PI/2,0,0]);}}));}
  else if(c&&noodle.dish==='bowl'){const m=new T.Mesh(new T.CircleGeometry(2.55,56),new T.MeshPhysicalMaterial({color:c,roughness:.12,clearcoat:1,transparent:true,opacity:.94}));m.rotation.x=-Math.PI/2;m.position.y=HY()+.0;liq.add(m);liq.add(S.mesh(b=>{for(let i=0;i<16;i++){const a=i*2.4,q=1.2+(i*37%50)/42;b.add(sph(10),'#ffe9a0',[Math.cos(a)*q,HY()+.01,Math.sin(a)*q],[.06+(i%3)*.03,.008,.06+(i%3)*.03]);}}));S.tw(.7,k=>m.position.y=mix(-.3,HY(),ez(k)));}
  else if(c){liq.add(S.mesh(b=>{for(let i=0;i<11;i++){const a=i*2.4,q=Math.sqrt(i)*.36;b.add(sph(18),c,[Math.cos(a)*q,HY()+.42-q*.16,Math.sin(a)*q],[.62,.14,.55]);}if(soup[0]==='meat')for(let i=0;i<22;i++){const a=i*2.4,q=Math.sqrt(i)*.27;b.add(sph(8),i%2?'#7d2c1c':'#8f3a26',[Math.cos(a)*q,HY()+.56-q*.16,Math.sin(a)*q],.11);}}));S.tw(.6,k=>liq.position.y=(1-k)*(1-k)*4);}}
const PX=it=>[(it.x-.5)*2*2.35*1.12,(it.y-.5)*2*2.35*1.12];
function addTop(it){const m=top3(it.id),[x,z]=PX(it);m.rotation.y=it.rot*2;const y=HY()+(noodle.dish==='plate'?.42-Math.hypot(x,z)*.13:.16)+(soup[2]&&noodle.dish==='plate'?.1:0);sc.add(m);TP.push(m);S.tw(.32,k=>{m.position.set(x,y+(1-k)*(1-k)*4,z);m.scale.setScalar(1.12);},()=>{S.burst(x,y+.2,z,6,soup[2]?[soup[2],'#fff']:['#fff'],2.2,.06);noise(.05,.2,900,1);});}
// そうさ
document.head.insertAdjacentHTML('beforeend','<style>#mp{position:fixed;z-index:3;left:0;right:0;bottom:0;background:rgba(20,28,64,.72);padding:8px 10px var(--ib);border-radius:22px 22px 0 0}#mt{display:flex;gap:7px;margin-bottom:7px}#mt button{flex:1;border:0;border-radius:14px;padding:8px 4px;font:900 15px/1 inherit;font-family:inherit;background:#4c5a96;color:#fff}#mt .on{background:var(--accent)}#mt button:disabled{opacity:.4}#mt #dn{background:linear-gradient(#ff8a7a,#e8342e);flex:1.3}#mo{display:flex;gap:7px;overflow-x:auto;padding:3px 2px 6px;-webkit-overflow-scrolling:touch}#mo button{position:relative;flex:none;width:84px;border:0;border-radius:16px;background:#fff;color:var(--navy);font:900 12px/1.15 inherit;font-family:inherit;padding:3px 3px 7px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px}#mo img{width:58px;height:58px}#mo i{width:46px;height:46px;border-radius:50%;border:4px solid #e3e8f6;margin:4px 0;box-sizing:border-box}#mo .on{box-shadow:0 0 0 4px var(--accent)}#mo em{position:absolute;right:2px;top:2px;background:#e8342e;color:#fff;border-radius:99px;font-style:normal;min-width:20px;padding:3px 0;font-size:12px}#hud .ctl{width:auto;height:44px;padding:0 14px;font-size:15px}#dnm{position:fixed;z-index:3;left:0;right:0;top:calc(var(--it) + 56px);text-align:center;color:#fff;font-weight:900;font-size:clamp(17px,4.4vmin,26px);-webkit-text-stroke:.26em var(--navy);paint-order:stroke fill;pointer-events:none}@media(min-aspect-ratio:1/1){#mp{left:auto;top:0;width:min(44vw,400px);border-radius:22px 0 0 22px;padding:calc(var(--it) + 4px) var(--ir) var(--ib) 10px;display:flex;flex-direction:column;box-sizing:border-box}#mo{flex-wrap:wrap;overflow:hidden auto;align-content:flex-start;justify-content:center}#mo button{width:78px}#mo img{width:50px;height:50px}#hud{right:calc(min(44vw,400px) + 10px)!important}#dnm{right:min(44vw,400px)}#mt button{font-size:14px}}.rs{display:flex;gap:16px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:94vw}.rs>img{width:min(38vmin,300px);border-radius:26px;border:6px solid #fff}.rs .card{text-align:left;max-width:400px}.rs p{margin:2px 0;font-weight:900}.rs .pt{font-size:40px;color:#e8342e;line-height:1.1}.rs .br{display:grid;grid-template-columns:84px 1fr 52px;gap:6px;align-items:center;font-size:13px;font-weight:800}.rs s{height:12px;border-radius:9px;background:#e3e8f6;overflow:hidden}.rs s i{display:block;height:100%;background:var(--accent)}.gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;width:min(720px,92vw)}.gl div{background:#fff;color:var(--navy);border-radius:16px;padding:6px;font-size:12px;font-weight:800;text-align:center}.gl img{width:100%;border-radius:11px;display:block}@media(max-height:430px){.rs>img{width:150px}.rs .pt{font-size:28px}.rs .card{padding:8px 14px}}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="dnm"></div><div id="mp"><div id="mt"><button type="button">めん</button><button type="button">スープ</button><button type="button">のせる</button><button type="button" id="dn">できた！</button></div><div id="mo"></div></div>');const tabs=[...$('mt').children];
function hud(){U.hud(`<button type="button" class="ctl" id="un">もどす</button><button type="button" class="ctl" id="gb">きろく</button><span class="sp"></span><div class="score">ベスト <b>${best}</b></div>`);$('un').onclick=()=>{if(items.length){items.pop();sc.remove(TP.pop());K.blip(400);opts();}};$('gb').onclick=gallery;}
function setStep(n){step=n;opts(1);}
function opts(top){$('dnm').textContent=noodle?dishName():'めんを えらんでね';tabs.forEach((b,i)=>{b.classList.toggle('on',i===n0(i));});tabs[1].disabled=!noodle;tabs[2].disabled=!soup;tabs[3].disabled=!(noodle&&soup&&items.length);const o=$('mo'),sx=o.scrollLeft,sy=o.scrollTop;o.innerHTML='';const add=(h,on,f)=>{const b=document.createElement('button');b.type='button';b.innerHTML=h;b.className=on?'on':'';b.onclick=f;o.appendChild(b);};
  if(step===0)NOODLES.forEach(n=>add(`<img src="${nic(n)}" alt="">${n.name}`,noodle===n,()=>{noodle=n;soup=null;clearTop();vessel();sauce();noodles();if(nood)S.tw(.45,k=>nood.position.y=(1-k)*(1-k)*5);K.blip(700);K.say(n.name);setStep(1);}));
  if(step===1)SOUPS[noodle.id].forEach(s=>add(`<i style="background:${s[2]||(s[0]==='sauce'?'#8A4E22':s[0]==='shioyaki'?'#D9B05E':'#E3C78F')}"></i>${s[1]}`,soup===s,()=>{soup=s;sauce();noodles();K.blip(800);K.say(s[1]);const keep=items;clearTop();items=keep;items.forEach(addTop);setStep(2);}));
  if(step===2)TOP.forEach(t=>{const n=items.filter(i=>i.id===t.id).length;add(`<img src="${ic(t.id)}" alt="">${t.name}${n?`<em>${n}</em>`:''}`,sel===t.id,()=>{sel=t.id;auto(t.id);});});if(!top){o.scrollLeft=sx;o.scrollTop=sy;}else o.scrollLeft=o.scrollTop=0;}
const n0=i=>i===step?i:-1,clearTop=()=>{TP.forEach(m=>sc.remove(m));TP=[];items=[];};tabs.slice(0,3).forEach((b,i)=>b.onclick=()=>{K.blip();setStep(i);});
const ncache={},nic=n=>ncache[n.id]||(ncache[n.id]=(()=>{const c=document.createElement('canvas');c.width=c.height=116;const x=c.getContext('2d');x.fillStyle=n.rim;x.beginPath();x.arc(58,58,54,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(58,58,47,0,7);x.fill();x.save();x.beginPath();x.arc(58,58,41,0,7);x.clip();x.fillStyle=n.col;x.fillRect(0,0,116,116);x.lineWidth=n.id==='udon'?8:4;for(let i=0;i<14;i++){x.strokeStyle=i%2?'rgba(120,70,20,.28)':'rgba(255,255,255,.5)';x.beginPath();for(let k=0;k<=24;k++)x.lineTo(10+k*4,8+i*(n.id==='udon'?10:7.4)+Math.sin(k*(n.wave==='kink'?1.3:.5)+i)*3.4);x.stroke();}x.restore();return c.toDataURL();})());
function place(id,x,y){if(items.length>=24){K.oops();U.tip('もう いっぱい！',1500);return;}const it={id,x,y,rot:rnd(-.8,.8)};items.push(it);addTop(it);K.pop();opts();}
function auto(id){let b=null,bd=-1;for(let k=0;k<40;k++){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*.3,x=.5+Math.cos(a)*r,y=.5+Math.sin(a)*r;let d=1;items.forEach(i=>{d=Math.min(d,Math.hypot(i.x-x,i.y-y));});if(d>bd){bd=d;b=[x,y];}}place(id,...b);}
U.cv.addEventListener('pointerdown',e=>{if(!noodle||!soup||U.open)return;const p=S.at(e,HY()+.2);if(!p)return;const x=p.x/5.264+.5,y=p.z/5.264+.5;if(Math.hypot(x-.5,y-.5)>.42)return;for(let i=items.length-1;i>=0;i--)if(Math.hypot(items[i].x-x,items[i].y-y)<.05){items.splice(i,1);sc.remove(TP.splice(i,1)[0]);K.blip(380);opts();return;}if(sel)place(sel,x,y);else U.tip('のせたい ものを えらんでね',1800);});
function photo(){const q=document.createElement('canvas');q.width=q.height=360;const cam=new T.PerspectiveCamera(30,1,.1,60);cam.position.set(0,9.6,6.2);cam.lookAt(0,.1,0);const g=S.gl,w=S.w,h=S.h,pr=g.getPixelRatio();g.setPixelRatio(1);g.setSize(360,360,false);g.render(sc,cam);q.getContext('2d').drawImage(g.domElement,0,0,360,360);g.setPixelRatio(pr);g.setSize(w,h,false);return q.toDataURL('image/jpeg',.82);}
const gal=()=>{try{return JSON.parse(localStorage.getItem('men-gallery')||'[]');}catch(_){return[];}};
$('dn').onclick=()=>{if(!items.length)return;const s=score(),[rk,st]=rankOf(s.total),img=photo(),nm=dishName(),nb=s.total>best;if(nb){best=s.total;try{localStorage.setItem('men-best',best);}catch(_){}}K.yay(s.total>=75);K.say(nm+'。'+s.total+'てん！');me.happy(3);const br=(l,v,m)=>`<div class="br"><span>${l}</span><s><i style="width:${v/m*100}%"></i></s><span>${v}/${m}</span></div>`;hud();$('mp').hidden=true;$('mp').style.display='none';$('dnm').textContent='';const back2=()=>{$('mp').style.display='';$('mp').hidden=false;opts();};
  U.menu({title:rk,html:`<div class="rs"><img src="${img}" alt=""><div class="card"><p>${nm}</p><p class="pt">${s.total}<small style="font-size:18px;color:#ffb020"> てん ${st}</small></p>${nb?'<p style="color:#e8342e">じこベスト！</p>':''}${br('あいしょう',s.aisho,40)}${br('いろどり',s.irodori,25)}${br('バランス',s.balance,20)}${br('もりつけ',s.mori,15)}<p style="font-size:14px;margin-top:6px">${comment(s)}</p></div></div>`,choices:[{t:'かざる',keep:true,on(){const g=gal();g.unshift({i:img,n:nm,p:s.total});try{localStorage.setItem('men-gallery',JSON.stringify(g.slice(0,12)));}catch(_){}const b=[...document.querySelectorAll('#ov .choices button')][0];b.disabled=true;b.textContent='かざったよ';}},{t:'つぎを つくる',on(){noodle=soup=sel=null;clearTop();vessel();sauce();noodles();back2();setStep(0);}},{t:'なおす',on:back2}]});};
function gallery(){const g=gal();U.menu({title:'きろく',sub:g.length?'':'「かざる」を おすと ここに ならぶよ',html:g.length?`<div class="gl">${g.map(x=>`<div><img src="${x.i}" alt="">${x.n}<br>${x.p}てん</div>`).join('')}</div>`:'',choices:[{t:'とじる',on:()=>{}}]});}
S.run((dt,t)=>{me.tick(dt);if(noodle&&soup&&soup[2]&&noodle.dish==='bowl'&&noodle.id!=='hiyashi'&&Math.random()<dt*5)S.burst(rnd(-1.6,1.6),1,rnd(-1.4,1.4),1,['#ffffff'],.5,.12,-1.6);const m=document.getElementById('mp').getBoundingClientRect(),tl=S.tall;S.set(S.frame([[-3.1,.2,-3],[3.1,.2,-3],[-3.1,0,3.1],[3.1,0,3.1],[0,1.6,-4.6]],.92,0,{inset:[tl?96:S.h<430?60:86,tl?4:m.width?S.w-m.left:0,tl?(m.height||120):10,4]}),.12);});
hud();vessel();setStep(0);U.ready();window.__g={S,auto,get items(){return items;},get n(){return noodle;},score,ic,TOP};
