import * as THREE from 'three';
import type {HumanAvatar} from '../src/human/runtime';
import {applyClay} from './clay';
import {correctedEyelids} from './eyelids';
import {PBRSettings,DEFAULT_PBR,cleanPBR,applyPBR} from './pbr';
import {applyIrisDetail,DEFAULT_IRIS,cleanIris,type IrisSettings} from './iris-detail';
export type Appearance={mode:'clay'|'skin',tone:string|null,resolution:'standard'|'high',pbr:PBRSettings,iris?:IrisSettings};
export const DEFAULT_APPEARANCE:Appearance={mode:'skin',tone:null,resolution:'high',pbr:{...DEFAULT_PBR},iris:{...DEFAULT_IRIS}};
export const tones=[
 {name:'Porcelain',hex:'#efcbb4'},{name:'Fair',hex:'#e5b797'},{name:'Warm beige',hex:'#d2a07f'},{name:'Olive',hex:'#b58865'},
 {name:'Golden tan',hex:'#a76e4c'},{name:'Brown',hex:'#825136'},{name:'Deep brown',hex:'#5b3729'},{name:'Rich deep',hex:'#3d281f'}
];
export function cleanAppearance(a?:Partial<Appearance>):Appearance{
 return {mode:a?.mode==='clay'?'clay':'skin',tone:typeof a?.tone==='string'&&/^#[0-9a-f]{6}$/i.test(a.tone)?a.tone.toLowerCase():null,resolution:a?.resolution==='standard'?'standard':'high',pbr:cleanPBR(a?.pbr),iris:cleanIris(a?.iris)};
}
const tintCache=new Map<string,THREE.CanvasTexture>();
function tintedTexture(source:THREE.Texture,hex:string):THREE.CanvasTexture{
 const key=source.uuid+':'+hex;const old=tintCache.get(key);if(old){tintCache.delete(key);tintCache.set(key,old);return old;}
 const img=source.image as HTMLImageElement,c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const ctx=c.getContext('2d',{willReadFrequently:true})!;ctx.drawImage(img,0,0);
 const data=ctx.getImageData(0,0,c.width,c.height),pix=data.data;
 // Estimate base color from upper torso patch, then retain local texture
 // variation (freckles, pores, lips and shading) around the selected skin tone.
 const sample=[0,0,0];let count=0;
 for(let y=Math.floor(c.height*.18);y<c.height*.25;y+=8)for(let x=Math.floor(c.width*.27);x<c.width*.34;x+=8){const o=(y*c.width+x)*4;sample[0]+=pix[o];sample[1]+=pix[o+1];sample[2]+=pix[o+2];count++}
 const target=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));const gain=sample.map((v,i)=>target[i]/Math.max(20,v/Math.max(1,count)));
 for(let i=0;i<pix.length;i+=4)for(let k=0;k<3;k++)pix[i+k]=Math.max(0,Math.min(255,Math.round(pix[i+k]*gain[k])));
 ctx.putImageData(data,0,0);const tex=new THREE.CanvasTexture(c);tex.flipY=source.flipY;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=source.anisotropy;tex.needsUpdate=true;
 // Keep only two recent custom tint textures total to bound mobile memory.
 if(tintCache.size>=2){const k=tintCache.keys().next().value!;tintCache.get(k)?.dispose();tintCache.delete(k)}tintCache.set(key,tex);return tex;
}
export async function applyAppearance(av:HumanAvatar,a:Appearance){
 const body=av.group.children.find(o=>o.name==='body') as THREE.SkinnedMesh;
 const mat=body.material as THREE.MeshStandardMaterial,source=mat.map;
 av.group.userData.unlitSkin=a.mode==='skin'&&!a.pbr.enabled;
 applyClay(av);
 applyIrisDetail(av,cleanIris(a.iris));
 if(a.mode==='skin'&&source){
  let map=correctedEyelids(source);
  if(a.tone)map=tintedTexture(map,a.tone);
  mat.map=map;mat.roughness=.72;mat.needsUpdate=true;
  const c=body.geometry.getAttribute('color');c.array.fill(1);c.needsUpdate=true;
  await applyPBR(mat,a.pbr);
 }
}
export function makeSkinAtlas(texture:THREE.Texture|null,eye?:THREE.Texture|null){
 const c=document.createElement('canvas');c.width=2048;c.height=3072;
 const ctx=c.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);
 if(texture)ctx.drawImage(texture.image,0,0,2048,2048);
 if(eye)ctx.drawImage(eye.image,0,2048,1024,1024);
 const atlas=new THREE.CanvasTexture(c);atlas.flipY=false;atlas.colorSpace=THREE.SRGBColorSpace;atlas.needsUpdate=true;return atlas;
}
