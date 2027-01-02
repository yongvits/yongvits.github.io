import * as THREE from 'three';
import {centerFingerRig} from './finger-rig';
import {fixShoulderWeights} from './shoulder-skin';
import {decodePackedMotion,type MotionData} from './motion-import';
import {importedPoseData} from './action-poses';
const importedStatic=new Map(importedPoseData.map(p=>[p.id,decodePackedMotion(p.data)]));
import {mixamoActions} from './mixamo-presets';
import {ikTargets,emptyIK,cleanIK,solveTwoBone,type IKConfig,type IKTarget} from './ik';
import type {HumanAvatar} from '../src/human/runtime';
export const poses=[{id:'a',name:'A-pose'},{id:'t',name:'T-pose'},{id:'relaxed',name:'Relaxed'},{id:'hips',name:'Hands on hips'},...importedPoseData.map(({id,name})=>({id,name}))] as const;
export const actions=mixamoActions;
export const handPoses=[{id:'follow',name:'Follow motion'},{id:'open',name:'Open palm'},{id:'relaxed',name:'Relaxed'},{id:'fist',name:'Fist'},{id:'point',name:'Point'},{id:'peace',name:'Peace'},{id:'thumbs',name:'Thumbs up'},{id:'rock',name:'Rock'}] as const;
export type HandPose=typeof handPoses[number]['id'];
const cleanHand=(v:unknown):HandPose=>handPoses.some(h=>h.id===v)?v as HandPose:'follow';
export type PoseState={mode:'pose'|'action'|'ik',ik?:IKConfig,motionIK?:Record<string,IKConfig>,preset:string,action:string,speed:number,phase:number,leftHand:HandPose,rightHand:HandPose};
export const DEFAULT_POSE:PoseState={mode:'pose',preset:'a',action:'mixamo-walking',speed:1,phase:0,leftHand:'follow',rightHand:'follow'};
export function cleanPose(p?:Partial<PoseState>):PoseState{return{mode:p?.mode==='action'?'action':p?.mode==='ik'?'ik':'pose',ik:cleanIK(p?.ik),motionIK:Object.fromEntries(actions.filter(a=>p?.motionIK?.[a.id]).map(a=>[a.id,cleanIK(p!.motionIK![a.id])])),preset:poses.some(x=>x.id===p?.preset)?p!.preset!:'a',action:actions.some(x=>x.id===p?.action)?p!.action!:'mixamo-walking',speed:Math.max(.25,Math.min(2,Number.isFinite(p?.speed)?p!.speed!:1)),phase:Math.max(0,Math.min(1,Number.isFinite(p?.phase)?p!.phase!:0)),leftHand:cleanHand(p?.leftHand),rightHand:cleanHand(p?.rightHand)}}
type BoneState={position:THREE.Vector3,quaternion:THREE.Quaternion,scale:THREE.Vector3};
const vec=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const deg=Math.PI/180,axisX=vec(1,0,0),axisY=vec(0,1,0),axisZ=vec(0,0,1);
export class PoseRig{
 rest:BoneState[]=[];private motions=new Map<string,MotionData>();private byName=new Map<string,THREE.Bone>();private restWorld=new Map<string,THREE.Quaternion>();private floor=0;private restPos=new Map<string,THREE.Vector3>();private state={...DEFAULT_POSE};
 constructor(private av:HumanAvatar){}
 setMotion(slot:string,m:MotionData){this.motions.set(slot,m)}
 motion(slot:string){return this.motions.get(slot)}
 clearMotion(slot:string){this.motions.delete(slot)}
 duration(slot:string){return this.motions.get(slot)?.duration??actions.find(x=>x.id===slot)?.duration??1}
 capture(){this.av.group.updateMatrixWorld(true);centerFingerRig(this.av);this.rest=this.av.bones.map(b=>({position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}));this.byName=new Map(this.av.bones.map(b=>[b.name.replace('mixamorig:',''),b]));this.restWorld=new Map([...this.byName].map(([n,b])=>[n,b.getWorldQuaternion(new THREE.Quaternion())]));this.restPos=new Map([...this.byName].map(([n,b])=>[n,b.getWorldPosition(new THREE.Vector3())]));this.floor=this.footY();fixShoulderWeights(this.av);this.av.group.userData.poseActive=false;}
 reset(){this.av.bones.forEach((b,i)=>{const r=this.rest[i];if(r){b.position.copy(r.position);b.quaternion.copy(r.quaternion);b.scale.copy(r.scale)}});this.av.group.updateMatrixWorld(true);this.av.group.userData.poseActive=false}
 private bone(n:string){return this.byName.get(n)!}
 private pos(n:string){return this.bone(n).getWorldPosition(new THREE.Vector3())}
 private footY(){return Math.min(...['LeftFoot','RightFoot','LeftToeBase','RightToeBase'].map(n=>this.pos(n).y))}
 private orient(n:string,q:THREE.Quaternion){const b=this.bone(n),parent=b.parent!.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(parent.invert().multiply(q));b.updateWorldMatrix(false,true)}
 private rotate(n:string,x:number,y:number,z:number){const b=this.bone(n),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(x*deg,y*deg,z*deg,'XYZ'));this.orient(n,q.multiply(b.getWorldQuaternion(new THREE.Quaternion())))}
 private aim(n:string,child:string,direction:THREE.Vector3){const b=this.bone(n),cur=this.pos(child).sub(this.pos(n)).normalize(),target=direction.normalize(),q=new THREE.Quaternion().setFromUnitVectors(cur,target);this.orient(n,q.multiply(b.getWorldQuaternion(new THREE.Quaternion())))}
 private arm(side:'Left'|'Right',upper:THREE.Vector3,lower:THREE.Vector3){
  const sign=side==='Left'?1:-1,shoulder=this.bone(side+'Shoulder'),r=this.rest[this.av.bones.indexOf(shoulder)];
  // Reset the collar bone before applying scapular elevation/protraction (even when overriding a pose).
  shoulder.quaternion.copy(r.quaternion);shoulder.updateWorldMatrix(false,true);
  const u=upper.clone().normalize(),v=lower.clone().normalize(),elevation=ease((u.y+.55)/1.50);
  // The shoulder girdle follows the humerus, rather than leaving the arm joint pinned to the chest.
  const lift=3+46*elevation,forward=-sign*7*u.z;
  const scale=this.restPos.get(side+'Arm')!.distanceTo(this.restPos.get(side+'ForeArm')!)/.22;
  shoulder.position.copy(r.position).add(new THREE.Vector3(0,.03*scale*elevation,0).applyQuaternion(shoulder.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()));shoulder.updateWorldMatrix(false,true);
  this.rotate(side+'Shoulder',0,forward,sign*lift);
  this.aim(side+'Arm',side+'ForeArm',u);this.aim(side+'ForeArm',side+'Hand',v);
 }
 private leg(side:'Left'|'Right',thigh:number,knee:number,spread=.06,footAngle=0){const s=side==='Left'?1:-1,a=thigh*deg,k=knee*deg;this.aim(side+'UpLeg',side+'Leg',vec(s*spread,-Math.cos(a),Math.sin(a)));this.aim(side+'Leg',side+'Foot',vec(s*spread*.35,-Math.cos(a-k),Math.sin(a-k)));this.orient(side+'Foot',new THREE.Quaternion().setFromAxisAngle(axisX,footAngle*deg).multiply(this.restWorld.get(side+'Foot')!.clone()))}
 // Two-bone IK: match the real anatomical segment lengths for each edited body.
 private legIK(side:'Left'|'Right',target:THREE.Vector3,pitch:number){
  const hip=this.pos(side+'UpLeg'),knee=this.pos(side+'Leg'),ankle=this.pos(side+'Foot');
  const a=hip.distanceTo(knee),b=knee.distanceTo(ankle),dir=target.clone().sub(hip),d=THREE.MathUtils.clamp(dir.length(),Math.abs(a-b)+1e-5,(a+b)*.9995);dir.normalize();
  // Knee bends toward +Z, orthogonal to the hip-to-ankle axis (never backwards).
  const pole=axisZ.clone().addScaledVector(dir,-axisZ.dot(dir)).normalize();
  const along=(a*a+d*d-b*b)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
  const joint=hip.clone().addScaledVector(dir,along).addScaledVector(pole,height),end=hip.clone().addScaledVector(dir,d);
  this.aim(side+'UpLeg',side+'Leg',joint.clone().sub(hip));this.aim(side+'Leg',side+'Foot',end.sub(joint));
  this.orient(side+'Foot',new THREE.Quaternion().setFromAxisAngle(axisX,pitch*deg).multiply(this.restWorld.get(side+'Foot')!.clone()));
 }
 private gait(run:boolean,phase:number){
  const sides=['Left','Right'] as const,L=this.restPos.get('LeftUpLeg')!.distanceTo(this.restPos.get('LeftLeg')!)+this.restPos.get('LeftLeg')!.distanceTo(this.restPos.get('LeftFoot')!);
  const t=phase*Math.PI*2,s=Math.sin(t),c=Math.cos(t),duty=run?.44:.60,step=L*(run?.35:.25),clear=L*(run?.19:.085);
  const halfPhase=phase%0.5,flight=run&&halfPhase>duty?Math.sin(Math.PI*(halfPhase-duty)/(.5-duty))**2:0,airLift=L*.055*flight;
  const tracks=sides.map((side,i)=>{const p=(phase+i*.5)%1,stance=p<duty,u=stance?p/duty:(p-duty)/(1-duty);const progress=ease(u);const z=stance?mix(step,-step,progress):mix(-step,step,progress);const lift=stance?0:clear*Math.sin(Math.PI*u)**2;
   const pitch=stance?0:(u<.5?16*Math.sin(2*Math.PI*u):-12*Math.sin(2*Math.PI*(u-.5)));
   const ankle=this.restPos.get(side+'Foot')!,hipRest=this.restPos.get(side+'UpLeg')!,toe=this.restPos.get(side+'ToeBase')!.clone().sub(ankle).applyAxisAngle(axisX,pitch*deg),ankleY=this.floor-Math.min(0,toe.y)+lift+airLift;
   return {side,stance,u,z,target:vec(mix(hipRest.x,ankle.x,.48),ankleY,hipRest.z+z),pitch}});
  // Allow the hips to rise over the support leg without locking the knee. No frame-by-frame floor snap.
  const shift=Math.min(...tracks.map(x=>{const h=this.restPos.get(x.side+'UpLeg')!,k=this.restPos.get(x.side+'Leg')!,f=this.restPos.get(x.side+'Foot')!,len=h.distanceTo(k)+k.distanceTo(f),span=Math.hypot(x.target.x-h.x,x.target.z-h.z),reach=len*(run?.965:.986);return x.target.y+Math.sqrt(Math.max(.01,reach*reach-span*span))-h.y}));
  const hip=this.bone('Hips');hip.position.y+=shift-L*.007;hip.position.x+=L*.010*c;this.av.group.updateMatrixWorld(true);
  this.rotate('Hips',0,(run?5:3)*s,1.2*c);this.rotate('Spine',run?11:3,0,0);this.rotate('Spine2',0,-(run?8:5)*s,-1.2*c);this.rotate('Head',run?-6:-2,2*c,0);
  for(const x of tracks){const side=x.side,sign=side==='Left'?1:-1;
   this.legIK(side,x.target,x.pitch);
   const a=-x.z/step*(run?35:22)*deg,bend=(run?78:18)*deg;
   this.arm(side,vec(sign*(run?.23:.22),-Math.cos(a),Math.sin(a)),vec(sign*(run?.10:.13),-Math.cos(a+bend),Math.sin(a+bend)));
  }
 }
 private relaxed(armSwing=0,bend=10){for(const side of ['Left','Right'] as const){const s=side==='Left'?1:-1,a=armSwing*s*deg;this.arm(side,vec(s*.23,-Math.cos(a),Math.sin(a)),vec(s*.15,-Math.cos(a+bend*deg),Math.sin(a+bend*deg)));this.leg(side,0,4,.035)}}
 private ground(lift=0){this.bone('Hips').position.y+=this.floor-this.footY()+lift;this.av.group.updateMatrixWorld(true)}
 private imported(m:MotionData,phase:number){
  const z=Math.max(0,Math.min(1,phase))*(m.frames.length-1),i=Math.floor(z),a=m.frames[i],b=m.frames[Math.min(i+1,m.frames.length-1)],w=z-i;
  // World-space motion deltas on the original source bind pose; align target A-pose bone directions to source rest first.
  const childFor=(n:string,bone:THREE.Bone)=>{if(n==='Hips')return 'Spine';if(n==='Spine2')return 'Neck';if(n.endsWith('Hand'))return n+'Middle1';const children=bone.children.filter(x=>x.isBone);return children.map(x=>x.name.replace('mixamorig:','')).find(x=>m.rest.has(x))};
  const ordered=[...this.byName].sort(([,x],[,y])=>{const depth=(b:THREE.Object3D)=>{let d=0;while(b.parent){d++;b=b.parent}return d};return depth(x)-depth(y)});
  for(const [n,bone] of ordered){const src=m.rest.get(n),target=this.restWorld.get(n),qa=a.world[n],qb=b.world[n];if(!src||!target||!qa||!qb)continue;
   const child=childFor(n,bone);let basis=target.clone();if(child&&this.restPos.has(child)&&m.rest.has(child)){const td=this.restPos.get(child)!.clone().sub(this.restPos.get(n)!).normalize(),sd=m.rest.get(child)!.pos.clone().sub(src.pos).normalize();if(td.lengthSq()>.1&&sd.lengthSq()>.1)basis.premultiply(new THREE.Quaternion().setFromUnitVectors(td,sd));}
   const animated=qa.clone().slerp(qb,w);this.orient(n,animated.multiply(src.rot.clone().invert()).multiply(basis).normalize());
  }
  const h=this.restPos.get('Hips')!.y-this.floor;this.ground(mix(a.lift,b.lift,w)*h);
 }
 ikScale(){return Math.max(.2,(this.restPos.get('Head')?.y??1.6)-this.floor)}
 ikPosition(target:IKTarget){return this.pos(target)}
 ikChain(target:IKTarget){const side=target.startsWith('Left')?'Left':'Right',arm=target.endsWith('Hand');return {root:this.pos(side+(arm?'Arm':'UpLeg')),joint:this.pos(side+(arm?'ForeArm':'Leg')),end:this.pos(target)}}
 private applyIK(cfg:IKConfig|undefined){
  if(!cfg)return;const scale=this.ikScale(),offset=(key:IKTarget)=>new THREE.Vector3(...(cfg.offsets[key]??[0,0,0])).multiplyScalar(scale);
  const rootShift=offset('Hips'),rootChanged=rootShift.lengthSq()>1e-12;
  const chains=ikTargets.filter(k=>k!=='Hips').map(key=>{const side=key.startsWith('Left')?'Left':'Right',arm=key.endsWith('Hand'),a=side+(arm?'Arm':'UpLeg'),b=side+(arm?'ForeArm':'Leg'),c=key;return{key,arm,a,b,c,baseA:this.pos(a),baseB:this.pos(b),baseC:this.pos(c),q:this.bone(c).getWorldQuaternion(new THREE.Quaternion())}});
  if(rootChanged){const hips=this.bone('Hips');hips.position.add(rootShift.clone().applyQuaternion(hips.parent!.getWorldQuaternion(new THREE.Quaternion()).invert()));this.av.group.updateMatrixWorld(true)}
  for(const chain of chains){const {key,arm,a,b,c,baseA,baseB,baseC,q}=chain,delta=offset(key),swivel=cfg.swivel[key]??0;if(!rootChanged&&delta.lengthSq()<1e-12&&!swivel)continue;
    const start=this.pos(a),middle=baseB.clone().add(rootShift),end=baseC.clone().add(rootShift),target=baseC.clone().add(delta);
    // Maintain the foot sole above the rest floor while moving the ankle.
    if(!arm){const toe=this.pos(key.replace('Foot','ToeBase'));const toeOffset=toe.y-end.y;target.y=Math.max(target.y,this.floor-Math.min(toeOffset,0))}
    const solved=solveTwoBone(start,middle,end,target,vec(0,0,1),swivel,arm?150:145);
    this.aim(a,b,solved.joint.clone().sub(start));this.aim(b,c,solved.end.clone().sub(this.pos(b)));this.orient(c,q);
  }
  this.av.group.updateMatrixWorld(true)
 }
 private handPose(side:'Left'|'Right',pose:HandPose){
  if(!pose||pose==='follow')return;const hand=this.bone(side+'Hand'),sign=side==='Left'?1:-1,r=(n:string)=>this.restPos.get(side+n)!;
  const forward=r('HandMiddle1').clone().sub(r('Hand')).normalize(),across=r('HandPinky1').clone().sub(r('HandIndex1'));across.addScaledVector(forward,-across.dot(forward)).normalize();
  const palm=forward.clone().cross(across).normalize().multiplyScalar(-sign);
  const delta=hand.getWorldQuaternion(new THREE.Quaternion()).multiply(this.restWorld.get(side+'Hand')!.clone().invert());palm.applyQuaternion(delta);forward.applyQuaternion(delta);across.applyQuaternion(delta);
  for(const digit of ['Index','Middle','Ring','Pinky','Thumb'])for(let j=1;j<=3;j++){const n=side+'Hand'+digit+j,b=this.bone(n),rest=this.rest[this.av.bones.indexOf(b)];b.quaternion.copy(rest.quaternion);b.updateWorldMatrix(false,true);}
  for(const digit of ['Index','Middle','Ring','Pinky']){
   const extended=pose==='open'||pose==='point'&&digit==='Index'||pose==='peace'&&['Index','Middle'].includes(digit)||pose==='rock'&&['Index','Pinky'].includes(digit);
   const degrees=extended?[0,0,0]:pose==='relaxed'?[13,23,11]:digit==='Pinky'?[65,88,44]:digit==='Ring'?[68,90,47]:[68,90,47];
   const root=side+'Hand'+digit+'1',first=this.pos(side+'Hand'+digit+'2').sub(this.pos(root)).normalize();
   if(!extended&&pose!=='relaxed'){const aligned=first.clone().addScaledVector(across,-first.dot(across)*.88).normalize();this.aim(root,side+'Hand'+digit+'2',aligned);}
   const hinge=(extended||pose==='relaxed'?first:forward).clone().cross(palm).normalize();
   for(let j=1;j<=3;j++){const n=side+'Hand'+digit+j,b=this.bone(n);if(degrees[j-1])this.orient(n,new THREE.Quaternion().setFromAxisAngle(hinge,degrees[j-1]*deg).multiply(b.getWorldQuaternion(new THREE.Quaternion())));}
   if(pose==='peace'&&['Index','Middle'].includes(digit)){const b=this.bone(root),angle=(digit==='Index'?-sign:sign)*8;this.orient(root,new THREE.Quaternion().setFromAxisAngle(palm,angle*deg).multiply(b.getWorldQuaternion(new THREE.Quaternion())))}
  }
  // Opposition at the CMC joint. A closed thumb wraps across the fingers
  // rather than projecting straight out; preserve open/thumbs-up silhouettes.
  if(pose!=='open'&&pose!=='thumbs'){
   const dir=(a:number,b:number,c:number)=>forward.clone().multiplyScalar(a).addScaledVector(across,b).addScaledVector(palm,c).normalize();
   const relaxed=pose==='relaxed';
   this.aim(side+'HandThumb1',side+'HandThumb2',relaxed?dir(.65,-.62,.40):dir(.63,-.25,.74));
   this.aim(side+'HandThumb2',side+'HandThumb3',relaxed?dir(.72,-.25,.32):dir(.50,.64,.58));
   this.aim(side+'HandThumb3',side+'HandThumb4',relaxed?dir(.75,-.08,.27):dir(.12,.95,-.32));
  }
 }
 private hands(p:PoseState){this.handPose('Left',p.leftHand);this.handPose('Right',p.rightHand)}
 apply(p:PoseState){this.state={...p};if(p.mode==='ik'){this.apply({...p,mode:'pose'});this.state={...p};this.applyIK(p.ik);this.hands(p);this.av.group.userData.poseActive=true;return}this.reset();if(!this.rest.length)return;if(p.mode==='pose'&&p.preset==='a'){this.hands(p);this.av.group.userData.poseActive=p.leftHand!=='follow'||p.rightHand!=='follow';return}const t=p.phase*Math.PI*2,s=Math.sin(t),c=Math.cos(t);const imported=p.mode==='action'&&this.motions.get(p.action);if(imported){this.imported(imported,p.phase);this.applyIK(p.motionIK?.[p.action]);this.hands(p);this.av.group.userData.poseActive=true;return}
  if(p.mode==='pose'){
   const supplied=importedStatic.get(p.preset);if(supplied){this.imported(supplied,0);this.hands(p);this.av.group.userData.poseActive=true;return}
   switch(p.preset){
    case 't':this.arm('Left',vec(1,0,0),vec(1,0,0));this.arm('Right',vec(-1,0,0),vec(-1,0,0));this.leg('Left',0,0,.04);this.leg('Right',0,0,.04);break;
    case 'relaxed':this.relaxed();this.rotate('Head',0,6,-3);break;
    case 'hips':this.relaxed();this.arm('Left',vec(.75,-.66,.08),vec(-.70,-.70,.14));this.arm('Right',vec(-.75,-.66,.08),vec(.70,-.70,.14));this.aim('LeftHand','LeftHandMiddle1',vec(.02,-.90,.25));this.aim('RightHand','RightHandMiddle1',vec(-.02,-.90,.25));this.rotate('Spine2',0,-5,3);break;
   }
   this.ground();
  }

  this.hands(p);this.av.group.userData.poseActive=true;
 }
 current(){return this.av.bones.map(b=>({position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}))}
 sample(p:PoseState){const duration=this.duration(p.action)/p.speed,n=Math.max(2,Math.ceil(duration*30)+1),times=Array.from({length:n},(_,i)=>i/(n-1)*duration),frames:BoneState[][]=[];const keep={...this.state};for(let i=0;i<n;i++){this.apply({...p,mode:'action',phase:i/(n-1)});frames.push(this.current())}this.apply(keep);return{times,frames,duration}}
}
export type ExportPose={rest:BoneState[],bakeCurrent?:boolean,current?:BoneState[],animation?:{times:number[],frames:BoneState[][],duration:number},label?:string};
