import * as THREE from 'three';
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export const canonical=(s:string)=>s.replace(/^.*mixamorig\d*[:_]?/i,'').replace(/^.*[:|]/,'');
const v=(m:THREE.Matrix4)=>new THREE.Vector3().setFromMatrixPosition(m);
const q=(m:THREE.Matrix4)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m)).normalize();
export type MotionFrame={world:Record<string,THREE.Quaternion>,lift:number};
export type MotionData={name:string,duration:number,frames:MotionFrame[],rest:Map<string,{pos:THREE.Vector3,rot:THREE.Quaternion}>,height:number};
const footNames=['LeftFoot','RightFoot','LeftToeBase','RightToeBase'];
const core=['Hips','Spine','Head','LeftShoulder','RightShoulder','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase'];
export function sampleMotion(root:THREE.Object3D,clip:THREE.AnimationClip,name:string):MotionData{
 if(!clip||clip.duration<=0||clip.duration>60)throw Error('Choose a motion clip from 1 frame to 60 seconds.');
 root.updateMatrixWorld(true);let skin:THREE.SkinnedMesh|undefined;root.traverse(o=>{if((o as THREE.SkinnedMesh).isSkinnedMesh&&(!skin||(o as THREE.SkinnedMesh).skeleton.bones.length>skin.skeleton.bones.length))skin=o as THREE.SkinnedMesh});
 const bones=new Map<string,THREE.Bone>(),mat=new Map<string,THREE.Matrix4>();
 if(skin){skin.skeleton.bones.forEach((b,i)=>{const n=canonical(b.name);bones.set(n,b);mat.set(n,skin!.skeleton.boneInverses[i].clone().invert())})}
 else root.traverse(o=>{if((o as THREE.Bone).isBone){const n=canonical(o.name);bones.set(n,o as THREE.Bone);mat.set(n,o.matrixWorld.clone())}});
 if(core.some(n=>!bones.has(n)))throw Error('A compatible humanoid skeleton is required (FBX with or without skin).');
 const heading=v(mat.get('LeftToeBase')!).sub(v(mat.get('LeftFoot')!));heading.y=0;if(heading.length()<.0001)throw Error('Cannot identify the forward direction of the rig.');
 const align=new THREE.Quaternion().setFromUnitVectors(heading.normalize(),new THREE.Vector3(0,0,1));
 const rest=new Map([...mat].map(([n,m])=>[n,{pos:v(m).applyQuaternion(align),rot:align.clone().multiply(q(m))}]));
 const floor=Math.min(...footNames.map(n=>rest.get(n)!.pos.y)),height=rest.get('Hips')!.pos.y-floor;if(!Number.isFinite(height)||height<.05)throw Error('Invalid rig scale.');
 const mixer=new THREE.AnimationMixer(root),act=mixer.clipAction(clip);act.setLoop(THREE.LoopOnce,1);act.clampWhenFinished=true;act.play();
 const count=Math.max(2,Math.ceil(clip.duration*30)+1),frames:MotionFrame[]=[];let min=Infinity;
 for(let i=0;i<count;i++){mixer.setTime(i/(count-1)*clip.duration);root.updateMatrixWorld(true);const world:Record<string,THREE.Quaternion>={};for(const [n,b] of bones)world[n]=align.clone().multiply(b.getWorldQuaternion(new THREE.Quaternion())).normalize();const lift=Math.min(...footNames.map(n=>bones.get(n)!.getWorldPosition(new THREE.Vector3()).applyQuaternion(align).y));min=Math.min(min,lift);frames.push({world,lift})}
 mixer.stopAllAction();mixer.uncacheRoot(root);for(const f of frames)f.lift=Math.max(0,(f.lift-min)/height);return{name,duration:clip.duration,frames,rest,height};
}
export async function importMotion(file:File){if(file.size>40*1024*1024)throw Error('Choose an FBX or GLB smaller than 40 MB.');const b=await file.arrayBuffer();const manager=new THREE.LoadingManager();manager.setURLModifier(url=>/^(blob:|data:)/i.test(url)?url:'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=');let root:THREE.Object3D,clips:THREE.AnimationClip[];if(/\.fbx$/i.test(file.name)){root=new FBXLoader(manager).parse(b,'');clips=root.animations}else if(/\.glb$/i.test(file.name)){const gltf=await new GLTFLoader(manager).parseAsync(b,'');root=gltf.scene;clips=gltf.animations}else throw Error('Choose a .fbx or .glb animation.');try{return sampleMotion(root,clips.find(c=>c.duration>0&&c.tracks.length>0)!,file.name.replace(/\.(fbx|glb)$/i,''))}finally{root.traverse(o=>{const m=o as THREE.Mesh;if(m.isMesh){m.geometry.dispose();for(const mat of Array.isArray(m.material)?m.material:[m.material])mat.dispose()}})}}

export function decodePackedMotion(data:any):MotionData{
 if(!data||!Array.isArray(data.names)||!Array.isArray(data.frames)||!Array.isArray(data.rest)||!Number.isFinite(data.duration)||data.duration<=0||data.duration>60)throw Error('Invalid motion data');
 const names:string[]=data.names,rest=new Map<string,{pos:THREE.Vector3,rot:THREE.Quaternion}>();
 names.forEach((n,i)=>{const x=data.rest[i];if(!Array.isArray(x)||x.length!==7||!x.every(Number.isFinite))throw Error('Invalid rest transform');rest.set(n,{pos:new THREE.Vector3().fromArray(x),rot:new THREE.Quaternion().fromArray(x,3).normalize()})});
 const frames:MotionFrame[]=data.frames.map((f:any)=>{if(!Array.isArray(f.q)||f.q.length!==names.length*4||!f.q.every(Number.isFinite))throw Error('Invalid motion frame');return {lift:Number(f.lift)||0,world:Object.fromEntries(names.map((n,i)=>[n,new THREE.Quaternion().fromArray(f.q,i*4).normalize()]))}});
 if(frames.length<2)throw Error('Motion needs two frames');
 return {name:String(data.name),duration:data.duration,frames,rest,height:Number(data.height)};
}
export async function loadPackedMotion(id:string){if(!/^mixamo-[a-z-]+$/.test(id))throw Error('Invalid motion id');const r=await fetch('./motions/'+id+'.json');if(!r.ok)throw Error('Motion unavailable');return decodePackedMotion(await r.json())}
