import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage,evaluateShape} from '../src/human/runtime';import {headOutlineMask} from '../src/human/face-lock';import {createHumanEditor} from '../src/human/editor';
import {base,shapeProfiles,withOutline} from '../studio/profiles';import {agePresets,mixPresets,mixKeys,normalizedMix,mixPercentages,yearsOf,withAge,withMix,withMixShare,resetIdentity} from '../studio/identity';import {combinedGLB} from '../studio/export';import {applyClay} from '../studio/clay';
(globalThis as any).FileReader=class {result:any;onloadend:any;readAsArrayBuffer(b:Blob){b.arrayBuffer().then(x=>{this.result=x;this.onloadend?.()})}};
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const mask=headOutlineMask(pkg),core=[...mask.keys()].filter(i=>mask[i]===0&&pkg.base[i*3+1]>1.45&&pkg.base[i*3+2]>.05);
let combos=0,slideSteps=0;
for(const gender of ['female','male'] as const){
 const c=base(gender),editor=createHumanEditor(pkg,{gender,sections:['body','face','eyes','nose','mouth','ears'],featureSliders:false,exclude:['body.age'],defaults:c});assert(!editor.sections.find(s=>s.id==='body')?.controls.some(x=>['age','asian','african','caucasian'].includes(x.id)));
 let custom={...c,detail:{...c.detail,noseWidth:.35,eyeSize:.28,mouthWidth:-.19,waist:.2}};
 for(const a of agePresets)for(const m of mixPresets){
  const q=withMix(withAge(custom,a),m.mix);assert.equal(yearsOf(q),a);assert.deepEqual(q.detail,custom.detail);assert.deepEqual(q.faceShapeReference,custom.faceShapeReference);
  const p=evaluateShape(pkg,q),s=evaluateShape(pkg,withOutline(q,shapeProfiles.filter(p=>p.gender===gender)[1].detail));
  assert(p.every(Number.isFinite)&&s.every(Number.isFinite));for(const i of core)for(let k=0;k<3;k++)assert(Math.abs(p[i*3+k]-s[i*3+k])<1e-6);
  assert.equal(Object.values(mixPercentages(q)).reduce((x,y)=>x+y,0),100);combos++;
 }
 for(const k of mixKeys)for(let pct=0;pct<=100;pct++){const q=withMixShare(custom,k,pct/100);assert(Math.abs(q[k]-pct/100)<1e-9);assert.equal(Object.values(mixPercentages(q)).reduce((x,y)=>x+y,0),100);assert.deepEqual(q.detail,custom.detail);slideSteps++;}
 const q=withMix(withAge(custom,80),mixPresets[2].mix);const reset=resetIdentity(q,c);assert.deepEqual(reset.detail,custom.detail);assert.equal(reset.age,c.age);assert.deepEqual(normalizedMix(reset),normalizedMix(c));
 const av=new HumanAvatar(pkg);av.textureSize='1k';av.normalMaps=false;await av.setConfig(q);applyClay(av);const bytes=await combinedGLB(av,true);fs.writeFileSync('qa/identity-'+gender+'-locked-true.glb',Buffer.from(bytes));
}
console.log({combos,slideSteps,faceLock:core.length,exported:2});
