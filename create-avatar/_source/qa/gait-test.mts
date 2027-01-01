import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import * as THREE from 'three';import {HumanAvatar,loadHumanPackage} from '../src/human/runtime';import {base} from '../studio/profiles';import {PoseRig,DEFAULT_POSE} from '../studio/pose';
const pkg=await loadHumanPackage(path.resolve('studio-public/human'),{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)},loadTexture:async(_u,s)=>new THREE.Texture({width:s,height:s})});
const av=new HumanAvatar(pkg),rig=new PoseRig(av);const pos=(n:string)=>av.bones.find(b=>b.name.replace('mixamorig:','')===n)!.getWorldPosition(new THREE.Vector3());
for(const gender of ['female','male'] as const){await av.setConfig(base(gender));rig.capture();const forward=Math.sign(pos('LeftToeBase').z-pos('LeftFoot').z);assert.equal(forward,1,'avatar faces +Z');
for(const action of ['walk','run']){const frames=[];for(let i=0;i<=32;i++){rig.apply({...DEFAULT_POSE,mode:'action',action,phase:i/32});frames.push({l:pos('LeftFoot'),r:pos('RightFoot'),lt:pos('LeftToeBase'),rt:pos('RightToeBase')});}
console.log(gender,action,'phase left ankle(y,z), right ankle(y,z)');for(let i=0;i<=32;i+=4)console.log(i,frames[i].l.y.toFixed(3),frames[i].l.z.toFixed(3),frames[i].r.y.toFixed(3),frames[i].r.z.toFixed(3));
let stance=0,swing=0,n=0;for(let i=0;i<32;i++){const a=frames[i],b=frames[i+1];for(const [own,other] of [['l','r'],['r','l']] as const){const dz=(b[own].z-a[own].z)*forward;if(a[own].y<=a[other].y){stance+=dz;n++}else swing+=dz;}}
console.log({stance,swing,samples:n});if(process.argv.includes('--assert')){assert(stance<-.2,'grounded foot travels backwards relative to forward-facing body');assert(swing>.2,'raised foot recovers forwards');}}
}
