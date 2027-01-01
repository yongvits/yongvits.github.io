import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';import {base,shapeProfiles,withOutline} from '../studio/profiles';import {refineGeometry,RefinedPreview} from '../studio/refine';import {combinedGLB} from '../studio/export';import {applyClay} from '../studio/clay';
(globalThis as any).FileReader=class {result:any;onloadend:any;readAsArrayBuffer(b:Blob){b.arrayBuffer().then(x=>{this.result=x;this.onloadend?.()})}};
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
for(const gender of ['female','male'] as const){
 const av=new HumanAvatar(pkg),preview=new RefinedPreview();av.normalMaps=false;av.textureSize='1k';let c=base(gender);for(const q of [c,withOutline(c,shapeProfiles.filter(p=>p.gender===gender)[1].detail),{...c,age:.85,detail:{...c.detail,noseWidth:.35,mouthWidth:-.35,eyeSize:.35}}]){
 await av.setConfig(q);applyClay(av);preview.refresh(av.group);
 let low=0,high=0,n=0;
 for(const m of av.group.children.filter(x=>(x as THREE.Mesh).isMesh) as THREE.SkinnedMesh[]){
  const src=m.geometry,g=refineGeometry(src),ids=[...new Set<number>(src.index!.array as ArrayLike<number>)].sort((a,b)=>a-b);
  assert.equal(g.index!.count,src.index!.count*4);assert(g.getAttribute('position').array.every(Number.isFinite));
  const p=g.getAttribute('position'),s=src.getAttribute('position');for(let i=0;i<ids.length;i++){assert.equal(p.getX(i),s.getX(ids[i]));assert.equal(p.getY(i),s.getY(ids[i]));assert.equal(p.getZ(i),s.getZ(ids[i]))}
  const w=g.getAttribute('skinWeight');for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-4);
  assert.equal(g.morphAttributes.position?.length||0,src.morphAttributes.position?.length||0);low+=src.index!.count/3;high+=g.index!.count/3;n+=p.count;g.dispose();
 }
 assert.equal(high,low*4);preview.render(()=>assert(av.group.children.some(o=>(o as THREE.Mesh).isMesh&&(o as THREE.Mesh).geometry.index!.count>50000)));console.log(gender,{low,high,n})
 }
 av.setExpression('eyeBlinkLeft',.6);av.setExpression('eyeBlinkRight',.6);for(const rig of [false,true]){const b=await combinedGLB(av,rig,true);fs.writeFileSync('qa/'+gender+'-high-clay-'+rig+'.glb',Buffer.from(b));}preview.dispose();
}
