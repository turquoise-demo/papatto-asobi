// かたちを組み立てる道具：いろつきの部品を1つにまとめて、描く回数を減らす
import * as T from '../../shared/vendor/three.module.min.js';
const cache={};
const memo=(k,f)=>cache[k]||(cache[k]=f());
export const sph=(d=16)=>memo('s'+d,()=>new T.SphereGeometry(1,d,Math.round(d*.7)));
export const cyl=(a=1,b=1,h=1,d=14)=>memo(`c${a},${b},${h},${d}`,()=>new T.CylinderGeometry(a,b,h,d));
export const cone=(d=12)=>memo('k'+d,()=>new T.ConeGeometry(1,1,d));
export const tor=(r=1,t=.3,a=8,b=20,arc=Math.PI*2)=>memo(`t${r},${t},${a},${b},${arc}`,()=>new T.TorusGeometry(r,t,a,b,arc));
export const box=()=>memo('b',()=>new T.BoxGeometry(1,1,1));
export const rbox=(w,h,d,r=.08)=>memo(`r${w},${h},${d},${r}`,()=>{
  const b=Math.min(r,w/2-.001,h/2-.001,d/2-.001),x=w/2-b,y=h/2-b,s=new T.Shape();
  s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:2});g.translate(0,0,-(d-2*b)/2);return g;});
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),C=new T.Color(),V=new T.Vector3(),S=new T.Vector3();
export class Builder{
  constructor(){this.solid=[];this.glow=[];this.off=[0,0,0];}
  add(geo,color,p=[0,0,0],s=1,r=[0,0,0],glow=false){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    if(typeof s==='number')s=[s,s,s];
    M.compose(V.set(p[0]+this.off[0],p[1]+this.off[1],p[2]+this.off[2]),Q.setFromEuler(E.set(...r)),S.set(...s));g.applyMatrix4(M);
    const n=g.attributes.position.count,a=new Float32Array(n*3);C.set(color);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b;}
    g.setAttribute('color',new T.BufferAttribute(a,3));(glow?this.glow:this.solid).push(g);return this;}
  static merge(list){if(!list.length)return null;const g=new T.BufferGeometry();
    for(const k of ['position','normal','color']){let n=0;list.forEach(x=>n+=x.attributes[k].array.length);const a=new Float32Array(n);let o=0;list.forEach(x=>{a.set(x.attributes[k].array,o);o+=x.attributes[k].array.length;});g.setAttribute(k,new T.BufferAttribute(a,3));}
    list.forEach(x=>x.dispose());return g;}
  geos(){return{solid:Builder.merge(this.solid),glow:Builder.merge(this.glow)};}
  mesh(mat=solidMat){const g=this.geos(),o=new T.Group();if(g.solid){const m=new T.Mesh(g.solid,mat);m.castShadow=true;o.add(m);}if(g.glow)o.add(new T.Mesh(g.glow,glowMat));return o;}
}
export const solidMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0});
export const paintMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.12});
export const glowMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
export function canvasTex(w,h,draw,rep=false){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t;}
export function rng(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
