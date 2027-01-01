import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {HumanAvatar,loadHumanPackage,evaluateShape} from '../src/human/runtime';
import {createHumanEditor} from '../src/human/editor';
import {base} from '../studio/profiles';
import {PoseRig} from '../studio/pose';
import {applyClay} from '../studio/clay';
import {combinedGLB} from '../studio/export';
import {WebIO} from '@gltf-transform/core';
import {KHRMaterialsUnlit} from '@gltf-transform/extensions';
(globalThis as any).FileReader=class { result:any; onloadend:any; readAsArrayBuffer(b:Blob){b.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}};
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const ed=createHumanEditor(pkg,{gender:'female',sections:['body'],defaults:base('female')});
const m=createHumanEditor(pkg,{gender:'male',sections:['body'],defaults:base('male')});
const ids=(e:any)=>e.sections[0].controls.map((c:any)=>c.id);
assert(ids(ed).includes('cupSize')&&ids(ed).includes('firmness'));assert(!ids(m).includes('cupSize')&&!ids(m).includes('firmness'));
const c=ed.normalize(base('female')), a=evaluateShape(pkg,c);
for(const id of ['cupSize','firmness'] as const){
 const ctl=ed.sections[0].controls.find(x=>x.id===id)!;
 assert(ctl.kind==='slider');
 const min=ed.normalize(ctl.apply(c,0)),max=ed.normalize(ctl.apply(c,1));
 assert.equal(min[id],0);assert.equal(max[id],1);
 const lo=evaluateShape(pkg,min),hi=evaluateShape(pkg,max);
 let moved=0,dMax=0,head=0,feet=0;let yMin=Infinity,yMax=-Infinity;
 const bodyEnd=pkg.manifest.bodyVertexRange[1];
 let bottom=Infinity,top=-Infinity;
 for(let v=0;v<=bodyEnd;v++){bottom=Math.min(bottom,a[v*3+1]);top=Math.max(top,a[v*3+1])}
 for(let v=0;v<=bodyEnd;v++){let i=v*3,d=Math.hypot(hi[i]-lo[i],hi[i+1]-lo[i+1],hi[i+2]-lo[i+2]);if(d>1e-6){moved++;dMax=Math.max(dMax,d);let y=a[i+1];yMin=Math.min(yMin,y);yMax=Math.max(yMax,y);if(y>top-(top-bottom)*.15)head++;if(y<bottom+(top-bottom)*.20)feet++;}}
 console.log(id,{moved,maxDeltaMM:dMax*1000,head,feet,yMin,yMax});assert(moved>100&&dMax>.005);assert.equal(head,0);assert.equal(feet,0);
 assert.equal(JSON.stringify(ed.normalize({...max,[id]:c[id]})),JSON.stringify(c));
}
const av=new HumanAvatar(pkg);await av.setConfig({...c,cupSize:.80,firmness:.65,hair:null,eyebrows:null,eyelashes:null,clothes:[]});applyClay(av);const rig=new PoseRig(av);rig.capture();
const b=await combinedGLB(av,true,false,{rest:rig.rest});const doc=await new WebIO().registerExtensions([KHRMaterialsUnlit]).readBinary(new Uint8Array(b));assert.equal(doc.getRoot().listSkins()[0].listJoints().length,52);assert.equal(doc.getRoot().listMeshes()[0].listPrimitives()[0].listTargets().length,36);console.log('Adjusted rigged GLB: 52 joints, 36 facial morphs, bytes',b.byteLength);
