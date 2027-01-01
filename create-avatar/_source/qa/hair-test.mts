import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import * as THREE from 'three';import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';import {base,withOutline} from '../studio/profiles';import {applyClay,ClaySoftware,cameraBounds} from '../studio/clay';import {RefinedPreview} from '../studio/refine';import {hairPresets} from '../studio/hair';
let frame:Uint8ClampedArray;(globalThis as any).document={createElement:()=>{let image:any;return{width:0,height:0,getContext:()=>({drawImage:(img:any)=>{image=img},getImageData:()=>({data:image.data}),createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(d:any)=>{frame=d.data}})}}};
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(u,s)=>{const path='/tmp/'+u.split('/').pop()!.replace('.webp','.rgba');return new THREE.Texture({width:s,height:s,data:fs.existsSync(path)?new Uint8ClampedArray(fs.readFileSync(path)):null})}});
const av=new HumanAvatar(pkg),refined=new RefinedPreview(),scene=new THREE.Scene();scene.add(av.group);const r=new ClaySoftware();r.setSize(480,480);const cam=new THREE.PerspectiveCamera(27,1,.01,40);av.normalMaps=false;
for(const gender of ['female','male'] as const){
 for(const preset of hairPresets){
 const config={...base(gender),hair:preset.id,hairColor:'#624431'};
 await av.setConfig(config);applyClay(av);const mesh=av.group.children.find(m=>m.name==='hair-'+preset.id) as THREE.SkinnedMesh;
 assert(mesh?.isSkinnedMesh);const g=mesh.geometry,mat=mesh.material as THREE.MeshStandardMaterial;
 assert(mat.map?.image.data&&mat.alphaTest>0&&mat.side===THREE.DoubleSide);const pixels=mat.map!.image.data as Uint8ClampedArray;let transparent=0,opaque=0;for(let i=3;i<pixels.length;i+=4){if(pixels[i]<30)transparent++;if(pixels[i]>200)opaque++}assert(transparent>1000&&opaque>1000);
 assert(g.getAttribute('skinIndex').count===g.getAttribute('position').count);const b=cameraBounds(av,'face',cam.aspect);cam.position.copy(b.position);cam.lookAt(b.center);refined.refresh(av.group);refined.render(()=>r.render(scene,cam));fs.writeFileSync('/tmp/hair-'+gender+'-'+preset.id+'.frame',Buffer.from(frame!));
 console.log(gender,preset.id,g.index!.count/3,transparent,opaque);
 }
}
await av.setConfig({...base('female'),hair:null});assert(!av.group.children.some(x=>x.name.startsWith('hair-')));console.log('All hair types + no hair verified');
