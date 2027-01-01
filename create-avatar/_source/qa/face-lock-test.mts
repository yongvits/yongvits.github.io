import assert from 'node:assert/strict';
import fs from 'node:fs';import path from 'node:path';import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage,evaluateShape} from '../src/human/runtime';
import {headOutlineMask} from '../src/human/face-lock';import {DETAIL_SLIDERS} from '../src/human/sliders';
import {base,profiles,shapeProfiles,withOutline,headDetail} from '../studio/profiles';
import {applyClay} from '../studio/clay';import {combinedGLB} from '../studio/export';
(globalThis as any).FileReader=class {result:any;onloadend:any;readAsArrayBuffer(b:Blob){b.arrayBuffer().then(x=>{this.result=x;this.onloadend?.()})}};
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const mask=headOutlineMask(pkg),core=[...mask.keys()].filter(i=>mask[i]===0&&pkg.base[i*3+1]>1.45&&pkg.base[i*3+2]>.05);assert(core.length>500);
const features=(av:HumanAvatar)=>Object.fromEntries(av.group.children.filter(o=>/^(eyes|teeth|tongue)-/.test(o.name)).map(o=>[o.name,Array.from((o as THREE.Mesh).geometry.getAttribute('position').array)]));
const same=(a:Record<string,number[]>,b:Record<string,number[]>)=>{for(const k of Object.keys(a)){assert.equal(a[k].length,b[k].length);let max=0;for(let i=0;i<a[k].length;i++)max=Math.max(max,Math.abs(a[k][i]-b[k][i]));assert(max<=1e-7,k+' moved '+max)}};
let count=0,maxChange=0,maxCore=0;
for(const gender of ['female','male'] as const){
 const c=base(gender),av=new HumanAvatar(pkg);av.normalMaps=false;av.textureSize='1k';
 // First edit features to ensure the lock follows user edits, not only defaults.
 c.detail={...c.detail,eyeSize:.24,eyeSpacing:.18,eyeOpening:.21,noseLength:.18,noseWidth:.36,mouthWidth:.25,upperLip:.42};
 const start=evaluateShape(pkg,c);await av.setConfig(c);const ref=features(av);
 const cases=[...DETAIL_SLIDERS.filter(s=>s.group==='head').flatMap(s=>(s.neg.length?[-.78,.78]:[.78]).map(v=>({...c,detail:{...c.detail,[s.id]:v}}))),...shapeProfiles.filter(p=>p.gender===gender).map(p=>withOutline(c,p.detail))];
 for(const q of cases){let shape=evaluateShape(pkg,q),delta=0;for(const i of core){for(let k=0;k<3;k++)maxCore=Math.max(maxCore,Math.abs(start[i*3+k]-shape[i*3+k]));}assert(maxCore<1e-6,'core changed '+maxCore);
  for(let i=0;i<mask.length;i++)if(mask[i]>.95)for(let k=0;k<3;k++)delta=Math.max(delta,Math.abs(start[i*3+k]-shape[i*3+k]));
  maxChange=Math.max(maxChange,delta);assert(shape.every(Number.isFinite));await av.setConfig(q);same(ref,features(av));count++;
 }
 // Direct feature edits after selecting an outline MUST still alter geometry.
 const q=withOutline(c,shapeProfiles.filter(p=>p.gender===gender)[1].detail),x=evaluateShape(pkg,q);
 for(const id of ['eyeSize','noseWidth','mouthWidth']){const y=evaluateShape(pkg,{...q,detail:{...q.detail,[id]:-.35}});
  assert(core.some(i=>Math.hypot(x[i*3]-y[i*3],x[i*3+1]-y[i*3+1],x[i*3+2]-y[i*3+2])>.0005),id+' does not move');
 }
 await av.setConfig(q);applyClay(av);av.setExpression('eyeBlinkLeft',.5);av.setExpression('eyeBlinkRight',.5);
 for(const rig of [false,true]){const bytes=await combinedGLB(av,rig);fs.writeFileSync('qa/'+gender+'-locked-'+rig+'.glb',Buffer.from(bytes));}
}
console.log(JSON.stringify({protectedCore:core.length,outlineCases:count,maximumLockedDifference:maxCore,maxOutlineChangeMeters:maxChange,proxyExact:true,editFeatures:true,exports:4}));
