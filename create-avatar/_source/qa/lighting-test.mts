import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';
import {base} from '../studio/profiles';import {applyClay,ClaySoftware,cameraBounds} from '../studio/clay';import {RefinedPreview} from '../studio/refine';import {lightingPresets,lightDirection,renderSurface,cleanLighting} from '../studio/lighting';
let frame:Uint8ClampedArray;
(globalThis as any).document={createElement:()=>{let image:any;return {width:0,height:0,getContext:()=>({drawImage:(img:any)=>{image=img},getImageData:()=>({data:image.data}),createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(d:any)=>{frame=d.data}})}}};
const tex=(s:string)=>{let t=new THREE.Texture({width:512,height:512,data:new Uint8ClampedArray(fs.readFileSync('qa/'+s+'-lighting.rgba'))});t.flipY=false;return t};
const skin=tex('skin'),normal=tex('normal'),rough=tex('rough');
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const av=new HumanAvatar(pkg),preview=new RefinedPreview();av.normalMaps=false;av.textureSize='1k';
const scene=new THREE.Scene();scene.add(av.group);const render=new ClaySoftware();render.setSize(384,432);const cam=new THREE.PerspectiveCamera(27,384/432,.01,40);
function diff(a:Uint8ClampedArray,b:Uint8ClampedArray){let sum=0,k=0;for(let i=0;i<a.length;i+=4)if(a[i+3]&&b[i+3]){sum+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);k+=3}return sum/k}
for(const gender of ['female','male'] as const){
 await av.setConfig(base(gender));applyClay(av);const body=av.group.children.find(x=>x.name==='body') as THREE.SkinnedMesh,mat=body.material as THREE.MeshStandardMaterial;
 mat.map=skin;mat.normalMap=normal;mat.normalScale.setScalar(.28);mat.roughnessMap=rough;mat.roughness=.64;body.geometry.getAttribute('color').array.fill(1);preview.refresh(av.group);
 const f=cameraBounds(av,'face',cam.aspect);cam.position.copy(f.position);cam.lookAt(f.center);
 for(const high of [false,true]){
 const pic=(id:number,unlit:boolean)=>{render.lighting={...lightingPresets[id].settings};const fn=()=>renderSurface(av.group,unlit,()=>render.render(scene,cam));if(high)preview.render(fn);else fn();return Uint8ClampedArray.from(frame!)};
 const lit1=pic(0,false),lit2=pic(1,false),off1=pic(0,true),off2=pic(1,true);assert(diff(lit1,lit2)>12);assert(diff(lit2,off2)>25);assert.deepEqual(off1,off2);
 mat.normalScale.setScalar(0);const n0=pic(1,false);mat.normalScale.setScalar(1.5);const n1=pic(1,false);assert(diff(n0,n1)>.25);mat.normalScale.setScalar(.28);
 console.log(gender,high?'High':'Standard',{litVsLight:diff(lit1,lit2),litVsUnlit:diff(lit2,off2),unlitVsLight:diff(off1,off2),normalVsNoNormal:diff(n0,n1)});
 if(gender==='female'&&high)for(const [name,bytes] of [['side',lit2],['unlit',off2],['studio',lit1]] as const)fs.writeFileSync('qa/lighting-'+name+'.rgba',Buffer.from(bytes));
 }
}
for(const p of lightingPresets)assert(Math.abs(lightDirection(cleanLighting(p.settings)).length()-1)<1e-6);
