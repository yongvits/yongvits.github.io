import * as T from 'three';
const tau=2*Math.PI;
const maps=new Map();
export const hairFinishes77={classic:"Classic",matte:"Matte clay",satin:"Satin sculpt",gloss:"Glossy vinyl"};
// One shared mipmapped 512x256 pair, no new geometry/draw calls.
// Layer broad combed sections, offset thin fibers, and finer highlights.
export function hairMaps752(carved=false){
 if(maps.has(carved))return maps.get(carved);
 const w=512,h=256,n=new Uint8Array(w*h*4),a=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,curve=.008*Math.sin(tau*v)+.003*Math.sin(tau*v*2+tau*u*3);
  const p=tau*(u+curve);
  const clump=Math.cos(p*13+.35*Math.sin(p*5));
  const main=Math.cos(p*44+.55*Math.sin(p*7));
  const fine=Math.cos(p*83+.45*Math.sin(p*9)+.20*Math.sin(tau*v*2));
  const soft=Math.cos(p*27+.5*Math.sin(tau*v));
  const broad=carved?.18*Math.sin(p*13+.35*Math.sin(p*5)):0;
  const dx=broad+.23*Math.sin(p*44+.55*Math.sin(p*7))+.12*Math.sin(p*83+.45*Math.sin(p*9))+.10*Math.sin(p*13);
  const dy=.026*Math.cos(tau*v)+.014*Math.sin(p*27+tau*v);
  const inv=1/Math.hypot(dx,dy,1),i=(y*w+x)*4;
  n[i]=Math.round(127.5*(1+dx*inv));n[i+1]=Math.round(127.5*(1+dy*inv));n[i+2]=Math.round(127.5*(1+inv));n[i+3]=255;
  const shade=Math.max(0,Math.min(255,Math.round((carved?222:226)+(carved?22:11)*clump+(carved?12:9)*main+6*fine+5*soft)));
  a[i]=a[i+1]=a[i+2]=shade;a[i+3]=255;
 }
 function tex(bytes){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
 const normal=tex(n),albedo=tex(a);albedo.colorSpace=T.SRGBColorSpace;
 const pair={normal,albedo};maps.set(carved,pair);return pair;
}
// Unwrap azimuth across the rear seam: only duplicate seam vertices,
// never triangles. Retain vertex colors and normals.
export function unwrapHair752(g,makeUV){
 const p=g.attributes.position;
 if(makeUV){const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const [u,v]=makeUV(p.getX(i),p.getY(i),p.getZ(i));uv[2*i]=T.MathUtils.euclideanModulo(u,1);uv[2*i+1]=v;}g.setAttribute('uv',new T.BufferAttribute(uv,2));}
 if(!g.index)return g;
 const uv=g.attributes.uv,idx=Array.from(g.index.array),copies=new Map(),extra=[];
 if(!uv)return g;
 for(let i=0;i<idx.length;i+=3){
  const ids=idx.slice(i,i+3),us=ids.map(k=>uv.getX(k));
  if(Math.max(...us)-Math.min(...us)<.5)continue;
  for(let j=0;j<3;j++)if(us[j]<.5){let k=copies.get(ids[j]);if(k===undefined){k=p.count+extra.length;copies.set(ids[j],k);extra.push(ids[j]);}idx[i+j]=k;}
 }
 if(!extra.length)return g;
 for(const [key,attr] of Object.entries(g.attributes)){
  const out=new attr.array.constructor((p.count+extra.length)*attr.itemSize);out.set(attr.array);
  extra.forEach((id,k)=>{for(let j=0;j<attr.itemSize;j++)out[(p.count+k)*attr.itemSize+j]=attr.array[id*attr.itemSize+j];if(key==='uv')out[(p.count+k)*attr.itemSize]+=1;});
  g.setAttribute(key,new T.BufferAttribute(out,attr.itemSize,attr.normalized));
 }
 g.setIndex(idx);return g;
}
export function applyHairDetail752(mat,detail=1,state={}){
 const finish=hairFinishes77[state.hairFinish77]?state.hairFinish77:'classic';
 const groove=(state.hairGroove77??50)/100;
 const {normal,albedo}=hairMaps752(finish==='satin'||finish==='gloss'||groove>.66);
 mat.normalMap=normal;mat.map=albedo;
 mat.normalScale.setScalar(Math.min(1.25,(.38+.43*detail)*(.45+1.1*groove)));
 mat.roughness={classic:.58,matte:.84,satin:.43,gloss:.28}[finish];mat.userData.hair74=true;mat.needsUpdate=true;
}
