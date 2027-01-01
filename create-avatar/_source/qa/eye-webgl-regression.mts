import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import * as THREE from 'three';
import {WebGLMorphtargets} from '../node_modules/three/src/renderers/webgl/WebGLMorphtargets.js';
import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';import {base} from '../studio/profiles';import {refineGeometry,RefinedPreview} from '../studio/refine';import {applyClay} from '../studio/clay';
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const av=new HumanAvatar(pkg);av.normalMaps=false;av.textureSize='1k';const preview=new RefinedPreview();
const updater=WebGLMorphtargets({}, {maxTextureSize:8192}, {}),program={getUniforms:()=>({setValue:()=>{}})};
const shouldUpdate=(g:THREE.BufferGeometry)=>g.morphAttributes.position!==undefined||g.morphAttributes.normal!==undefined||g.morphAttributes.color!==undefined;
let reproduced=false;let checks=0;
for(const gender of ['female','male'] as const){await av.setConfig(base(gender));applyClay(av);const eyes=av.group.children.find(x=>x.name.startsWith('eyes-')) as THREE.SkinnedMesh;assert.equal(eyes.morphTargetInfluences,undefined);assert(!shouldUpdate(eyes.geometry));
 const broken=refineGeometry(eyes.geometry);broken.morphAttributes.position=[];assert(shouldUpdate(broken));try{updater.update(eyes,broken,program)}catch(e){assert(String(e).includes('length'));reproduced=true;console.log('Reproduced old WebGL morph updater error:',String(e))}broken.dispose();
 for(let i=0;i<4;i++){preview.refresh(av.group);preview.render(()=>{for(const o of av.group.children.filter(o=>(o as THREE.Mesh).isMesh) as THREE.SkinnedMesh[]){const g=o.geometry;if(o.name.startsWith('eyes-')){assert(!shouldUpdate(g));assert(g.index!.count>0);assert.equal(o.morphTargetInfluences,undefined)}else if(shouldUpdate(g)){assert(g.morphAttributes.position!.length>0);assert.equal(g.morphAttributes.position!.length,o.morphTargetInfluences?.length);if(i===0)updater.update(o,g,program)}checks++}});if(i%2===1)preview.dispose()}
}
assert(reproduced);console.log('Fixed high/standard eye morph-contract checks:',checks);
