import * as THREE from 'three';
// MakeHuman's open-eye albedo includes dark photographic eye pixels on the
// moving upper lid. The UVs are shared by all core skin textures. Remove the
// baked-in darkness specifically from the moving skin, preserving the narrow
// rim and natural shading. A single corrected map works for all morph weights
// and is also used by the GLB exporter (no shader-only texture trick).
const smooth=(a:number,b:number,value:number)=>{const t=Math.max(0,Math.min(1,(value-a)/(b-a)));return t*t*(3-2*t)};
export function correctLidPixels(pix:Uint8ClampedArray,w:number,h:number){
 const original=Uint8ClampedArray.from(pix);
 for(const center of [.48266,.55092]){
  for(let y=Math.max(0,Math.floor((center-.024)*h));y<Math.min(h,Math.ceil((center+.024)*h));y++){
   const v=(y+.5)/h,edge=1-smooth(.012,.024,Math.abs(v-center));
   // The UV axis runs sideways across the eyelid. Sample intact upper-lid skin
   // from immediately above the crease, at the same vertical eye coordinate.
   const sample=[0,0,0];let count=0;
   for(let sy=Math.max(0,y-Math.ceil(h*.002));sy<=Math.min(h-1,y+Math.ceil(h*.002));sy+=2)
    for(let x=Math.floor(w*.809);x<=Math.floor(w*.819);x+=2){const o=(sy*w+x)*4;for(let k=0;k<3;k++)sample[k]+=original[o+k];count++}
   for(let k=0;k<3;k++)sample[k]/=Math.max(1,count);
   for(let x=Math.floor(w*.818);x<Math.ceil(w*.851);x++){
    const u=(x+.5)/w,o=(y*w+x)*4;
    const mask=edge*smooth(.818,.826,u)*(1-smooth(.840,.851,u));
    const light=original[o]*.2126+original[o+1]*.7152+original[o+2]*.0722,skin=sample[0]*.2126+sample[1]*.7152+sample[2]*.0722;
    // Target only the baked dark pigment; retain lighter details and a
    // subtle natural crease rather than painting a flat color over the eye.
    const a=mask*smooth(5,42,skin-light)*.78;
    for(let k=0;k<3;k++)pix[o+k]=Math.round(original[o+k]*(1-a)+sample[k]*.94*a);
   }
  }
 }
}
const cache=new Map<string,THREE.CanvasTexture>();
export function correctedEyelids(source:THREE.Texture):THREE.Texture {
 const old=cache.get(source.uuid);if(old){cache.delete(source.uuid);cache.set(source.uuid,old);return old;}
 const img=source.image,c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const ctx=c.getContext('2d',{willReadFrequently:true})!;ctx.drawImage(img,0,0);
 const d=ctx.getImageData(0,0,c.width,c.height);correctLidPixels(d.data,c.width,c.height);ctx.putImageData(d,0,0);
 const t=new THREE.CanvasTexture(c);t.flipY=source.flipY;t.colorSpace=source.colorSpace;t.anisotropy=source.anisotropy;t.needsUpdate=true;
 if(cache.size>=2){const k=cache.keys().next().value!;cache.get(k)?.dispose();cache.delete(k)}cache.set(source.uuid,t);return t;
}
