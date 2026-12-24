// おと：エンジン・こうかおん・BGM（曲は このゲームのために 組んだもの）
let ac=null,master,mus,sfx,eng=null,seq=null,on=true;
const F=n=>440*Math.pow(2,(n-69)/12);
export function wake(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();const cp=ac.createDynamicsCompressor();cp.connect(ac.destination);master=ac.createGain();master.gain.value=on?.9:0;master.connect(cp);mus=ac.createGain();mus.gain.value=.5;mus.connect(master);sfx=ac.createGain();sfx.gain.value=.9;sfx.connect(master);}if(ac.state==='suspended')ac.resume();}catch(e){ac=null;}}
export function setOn(v){on=v;if(ac)master.gain.setTargetAtTime(v?.9:0,ac.currentTime,.03);}
export const isOn=()=>on;
function note(f,t,d,type,v,out,sl=1,a=.005){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl!==1)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*sl),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02);}
let nb=null;function hiss(t,d,v,f,out,type='highpass'){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;q.type=type;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(q).connect(g).connect(out);s.start(t,Math.random()*.5,d+.05);}
export const fx=(name,p=0)=>{if(!ac||!on)return;const t=ac.currentTime,n=(...a)=>note(a[0],t+a[1],a[2],a[3],a[4],sfx,a[5]);
  ({star:()=>{n(988+p*40,0,.08,'triangle',.14);n(1480+p*40,.05,.16,'triangle',.12);},
    box:()=>{[660,880,1100,1320].forEach((f,i)=>n(f,i*.045,.1,'square',.05));},roll:()=>n(700+Math.random()*500,0,.05,'square',.035),get:()=>{n(784,0,.1,'triangle',.16);n(1175,.09,.22,'triangle',.16);},
    boost:()=>{hiss(t,.6,.24,900,sfx,'bandpass');n(180,0,.5,'sawtooth',.09,3.4);},hop:()=>n(260,0,.1,'sine',.14,1.8),charge:()=>{n(520+p*220,0,.09,'square',.05,1.4);},
    hit:()=>{hiss(t,.3,.3,500,sfx,'lowpass');n(420,0,.45,'square',.09,.25);},bump:()=>n(130,0,.12,'square',.09,.6),shield:()=>{n(500,0,.3,'sine',.14,2.4);},mochi:()=>n(300,0,.25,'sine',.2,.4),nut:()=>n(300,0,.2,'triangle',.15,2.5),
    wind:()=>{hiss(t,1.2,.25,1400,sfx,'bandpass');},lap:()=>{[784,988,1175,1568].forEach((f,i)=>n(f,i*.09,.2,'triangle',.15));},count:()=>n(523,0,.22,'square',.1),go:()=>{n(1047,0,.6,'square',.12);n(1319,0,.6,'triangle',.12);},
    fin:()=>{[523,659,784,1047,784,1047,1319].forEach((f,i)=>n(f,i*.11,.26,'triangle',.17));},ui:()=>n(740,0,.06,'triangle',.12,1.4),ok:()=>{n(660,0,.08,'triangle',.14);n(990,.06,.16,'triangle',.14);},land:()=>hiss(t,.15,.16,400,sfx,'lowpass'),warn:()=>{n(880,0,.07,'square',.06);n(880,.12,.07,'square',.06);}
  }[name]||(()=>{}))();};
export function engine(spd,drift,active){if(!ac)return;if(!eng){const a=ac.createOscillator(),b=ac.createOscillator(),q=ac.createBiquadFilter(),g=ac.createGain();a.type='sawtooth';b.type='square';q.type='lowpass';q.frequency.value=500;g.gain.value=0;a.connect(q);b.connect(q);q.connect(g).connect(sfx);a.start();b.start();eng={a,b,q,g};}
  const t=ac.currentTime,f=52+spd*4.6+(drift?14:0);eng.a.frequency.setTargetAtTime(f,t,.06);eng.b.frequency.setTargetAtTime(f*.503,t,.06);eng.q.frequency.setTargetAtTime(280+spd*22,t,.08);eng.g.gain.setTargetAtTime(active?.05:0,t,.08);}
// 曲：コード進行・ベース・メロディ（数字は 音の高さ、0は休み）8分音符きざみ
const SONGS={
 menu:{bpm:118,ch:[[60,64,67],[57,60,64],[65,69,72],[67,71,74]],mel:[76,0,79,0,84,83,79,0, 76,0,72,0,74,76,72,0, 77,0,81,0,84,0,81,77, 79,0,83,0,86,0,83,0],lead:'triangle'},
 hill:{bpm:152,ch:[[62,66,69],[67,71,74],[59,62,66],[69,73,76],[67,71,74],[69,73,76],[66,69,73],[62,66,69]],mel:[74,0,78,81,0,78,81,0, 83,0,81,79,0,78,79,0, 78,0,74,71,0,74,78,0, 76,78,79,76,81,0,0,0, 83,0,83,86,0,83,79,0, 81,0,81,85,0,81,76,0, 78,79,81,78,73,0,76,0, 74,0,69,74,0,0,0,0],lead:'square'},
 beach:{bpm:138,ch:[[65,69,72],[70,74,77],[60,64,67],[65,69,72],[62,65,69],[67,70,74],[60,64,67],[65,69,72]],mel:[77,0,0,76,77,0,72,0, 74,0,0,77,82,0,81,79, 79,0,76,0,72,0,76,79, 81,0,0,79,77,0,0,0, 81,0,81,79,77,0,74,0, 79,0,79,77,74,0,70,0, 72,74,76,79,0,76,0,72, 77,0,0,0,65,72,77,0],lead:'triangle'},
 snow:{bpm:146,ch:[[64,67,71],[60,64,67],[62,66,69],[67,71,74],[60,64,67],[62,66,69],[59,62,66],[64,67,71]],mel:[83,0,79,0,76,0,79,83, 84,0,79,0,76,0,72,0, 81,0,78,0,74,0,78,81, 83,0,0,81,79,0,0,0, 79,81,83,84,0,83,79,0, 78,79,81,83,0,81,78,0, 78,0,75,0,71,0,75,78, 76,0,0,0,88,0,83,0],lead:'triangle'},
 fes:{bpm:158,ch:[[57,60,64],[57,60,64],[62,65,69],[64,67,71],[65,69,72],[67,71,74],[57,60,64],[64,68,71]],mel:[81,0,79,76,0,74,76,0, 81,81,79,76,0,69,0,0, 74,0,76,79,0,76,74,0, 76,0,71,74,76,0,0,0, 77,0,77,81,0,79,77,0, 79,0,79,83,0,81,79,0, 81,84,81,79,76,79,76,74, 76,0,80,0,83,0,80,0],lead:'square'}
};
export function music(name,rate=1){if(seq){clearInterval(seq.id);seq=null;}if(!ac||!name)return;const s=SONGS[name],e=()=>60/s.bpm/2/rate;let k=0,t=ac.currentTime+.08;const drum=name!=='menu';
  const id=setInterval(()=>{if(document.hidden||!ac)return;if(t<ac.currentTime-.3)t=ac.currentTime+.05;while(t<ac.currentTime+.18){const d=e(),bar=Math.floor(k/8)%s.ch.length,b=k%8,c=s.ch[bar],m=s.mel[k%s.mel.length];
      if(m)note(F(m),t,d*1.7,s.lead,s.lead==='square'?.055:.13,mus,1,.01);if(m&&drum&&Math.floor(k/s.mel.length)%2)note(F(m-12),t,d*1.4,'triangle',.07,mus);
      if([0,3,6].includes(b)||(b===5&&drum))note(F(c[0]-24),t,d*1.3,'triangle',.2,mus);
      note(F(c[k%3]+ (b>3?12:0)),t,d*.8,'sine',.045,mus);if(b%2)c.forEach(x=>note(F(x),t,d*.5,'triangle',.028,mus));
      if(drum){if(b%4===0)note(140,t,.12,'sine',.32,mus,.35);if(b%4===2)hiss(t,.11,.13,1500,mus);hiss(t,.035,b%2?.03:.05,7000,mus);}else if(b%4===2)hiss(t,.03,.03,6000,mus);
      t+=d;k++;}},50);seq={id};}
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume();}});
