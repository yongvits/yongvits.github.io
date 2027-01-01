import fs from 'node:fs';import path from 'node:path';import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';
import {base} from '../studio/profiles';
import {agePresets,mixPresets,withAge,withMix} from '../studio/identity';
import {applyClay,ClaySoftware,cameraBounds} from '../studio/clay';
let frame:Uint8ClampedArray; (globalThis as any).document={createElement:()=>({width:0,height:0,getContext:()=>({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:(img:any)=>{frame=img.data}})})};
const root=path.resolve('studio-public/human'); const pkg=await loadHumanPackage(root,{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength) as ArrayBuffer},loadTexture: async (_u,s)=>new THREE.Texture({width:s,height:s})});
const av=new HumanAvatar(pkg);av.textureSize='1k';av.normalMaps=false;const scene=new THREE.Scene();scene.add(av.group);const renderer=new ClaySoftware();renderer.setSize(560,640);const camera=new THREE.PerspectiveCamera(27,560/640,.01,40);
for(const gender of ['female','male'] as const){
 const c=base(gender);
 for(const p of [...agePresets.map(a=>({id:'age-'+a,config:withAge(c,a)})),...mixPresets.map(m=>({id:'mix-'+m.id,config:withMix(withAge(c,25),m.mix)}))]){
 await av.setConfig(p.config);applyClay(av);const f=cameraBounds(av,'face',camera.aspect);camera.position.copy(f.position);camera.lookAt(f.center);renderer.render(scene,camera);fs.writeFileSync('qa/identity-'+gender+'-'+p.id+'.rgba',Buffer.from(frame!));
 }
}
