import * as T from 'three';
const tau=2*Math.PI;
const normalMaps=new Map(),shadowMaps=new Map(),patterns=new Map();
const w=512,h=256;
export const hairFinishes77={classic:"Classic",matte:"Matte clay",satin:"Satin sculpt",gloss:"Glossy vinyl"};
// Same channeled height field as v80.6, with independent pigment control.
function pattern(profile){
 if(patterns.has(profile))return patterns.get(profile);
 const channels=profile==='lock'?4:14,sub=profile==='lock'?15:43;
 const cut=new Float32Array(w*h),ridge=new Float32Array(w*h),fine=new Float32Array(w*h),fiber=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,p=tau*(u+.006*Math.sin(tau*v)+.0025*Math.sin(2*tau*v+tau*u*3));
  const main=p*channels+.30*Math.sin(p*(profile==='lock'?2:5))+.18*Math.sin(tau*v*2+p*3);
  const line=.5+.5*Math.cos(main),i=y*w+x;
  cut[i]=Math.pow(line,5.1);ridge[i]=Math.pow(.5-.5*Math.cos(main),1.6);
  fine[i]=.5+.5*Math.cos(p*sub+.36*Math.sin(p*7)+.20*Math.sin(tau*v));
  fiber[i]=Math.cos(p*(profile==='lock'?31:79)+.30*Math.sin(p*9)+.21*Math.sin(tau*v*2));
 }
 const p={cut,ridge,fine,fiber};patterns.set(profile,p);return p;
}
function tex(bytes){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
export function hairMaps752(carved=false,profile='crown',shadow=30){
 const level=typeof carved==='number'?T.MathUtils.clamp(Math.round(carved),0,4):carved?3:2;
 const key=profile+'/'+level,p=pattern(profile);
 if(!normalMaps.has(key)){
  const height=new Float32Array(w*h),n=new Uint8Array(w*h*4),power=level/4;
  for(let i=0;i<height.length;i++)height[i]=(.15+.68*power)*(.38*p.ridge[i]-.75*p.cut[i])-(.045+.045*power)*p.fine[i]+.024*p.fiber[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,k=i*4,l=y*w+(x+w-1)%w,r=y*w+(x+1)%w,b=((y+h-1)%h)*w+x,t=((y+1)%h)*w+x;
   const dx=(height[l]-height[r])*4.8,dy=(height[b]-height[t])*4.8,inv=1/Math.hypot(dx,dy,1);
   n[k]=Math.round(127.5*(1+dx*inv));n[k+1]=Math.round(127.5*(1+dy*inv));n[k+2]=Math.round(127.5*(1+inv));n[k+3]=255;
  }
  normalMaps.set(key,tex(n));
 }
 // mappable pigment, with no change to the normal map when shadow is edited.
 // Cache only recently used 5% settings; retain a small mobile GPU footprint.
 const amount=T.MathUtils.clamp(Math.round(shadow/5)*5,0,100)/100,shadowKey=profile+'/'+amount;
 if(!shadowMaps.has(shadowKey)){
  const a=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++){
   const shade=T.MathUtils.clamp(Math.round(255-amount*(16+72*p.cut[i]+9*p.fine[i]-8*p.ridge[i])),0,255);
   a[i*4]=a[i*4+1]=a[i*4+2]=shade;a[i*4+3]=255;
  }
  const albedo=tex(a);albedo.colorSpace=T.SRGBColorSpace;
  if(shadowMaps.size>=8){const oldest=shadowMaps.keys().next().value;shadowMaps.get(oldest).dispose();shadowMaps.delete(oldest)}
  shadowMaps.set(shadowKey,albedo);
 }
 return {normal:normalMaps.get(key),albedo:shadowMaps.get(shadowKey)};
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
 const {normal,albedo}=hairMaps752(Math.round(groove*4),mat.userData.hairGrooveProfile805||'crown',state.hairShadow807??30);
 mat.normalMap=normal;mat.map=albedo;
 mat.normalScale.setScalar(Math.min(1.8,(.48+.40*detail)*(.32+1.55*groove)));
 mat.roughness={classic:.58,matte:.84,satin:.43,gloss:.28}[finish];mat.userData.hair74=true;mat.needsUpdate=true;
}
