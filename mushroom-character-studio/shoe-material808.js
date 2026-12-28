import * as T from 'three';
// Tiny procedural textile library; no photographic assets and no large image downloads.
const surfaces=new Map();
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const grain=(x,y,kind)=>{
 const h=hash(x,y);
 if(kind==='canvas')return .28*Math.sin(x*1.57)*Math.cos(y*1.57)+.08*h;
 if(kind==='knit')return .36*Math.sin(x*1.05+.6*Math.sin(y*1.57))*Math.cos(y*1.57)+.11*h;
 if(kind==='suede')return .22*h+.14*hash(x>>1,y>>1);
 if(kind==='rubber')return .20*Math.sin(y*1.57)+.05*h;
 if(kind==='patent')return .045*h+.035*hash(x>>1,y>>1);
 return .12*h+.21*hash(x>>1,y>>1)+.09*hash(x>>2,y>>2);
};
export function micro808(x,y,kind){return grain(x,y,kind)}
const size=128;
function create(kind){
 const data=new Uint8Array(size*size*4),normal=new Uint8Array(data.length);
 const val=(x,y)=>grain((x+size)%size,(y+size)%size,kind);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=4*(y*size+x),v=clamp(246+val(x,y)*15,0,255);
  data.set([v,v,v,255],i);
  const dx=(val(x+1,y)-val(x-1,y))*.34,dy=(val(x,y+1)-val(x,y-1))*.34,n=Math.hypot(dx,dy,1);
  normal.set([128-127*dx/n,128-127*dy/n,128+127/n,255],i);
 }
 return {data,normal};
}
export function texture808(data,w,h,normal=false){
 const t=new T.DataTexture(data,w,h);
 if(!normal)t.colorSpace=T.SRGBColorSpace;
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
 t.anisotropy=2;t.needsUpdate=true;return t;
}
export function microSurface808(material,kind='leather',repeatX=3,repeatY=2){
 if(!surfaces.has(kind))surfaces.set(kind,create(kind));
 const {data,normal}=surfaces.get(kind);
 const m=material.clone(),a=texture808(data,size,size),n=texture808(normal,size,size,true);
 for(const tex of [a,n]){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY)}
 m.map=a;m.normalMap=n;m.normalScale.set(.32,.32);
 m.addEventListener('dispose',()=>{a.dispose();n.dispose()});return m;
}
