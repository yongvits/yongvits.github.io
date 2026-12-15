// Upper-body retargeting. Camera measurements are directions, never character scales.
import {Quaternion,Vector3} from 'three';

const segments=['upper','fore','hand'];
const sides=['R','L']; // Mirrored preview: user's left drives the screen-left (rig R) side.
const indexes=[[11,13,15,17,19,21],[12,14,16,18,20,22]];
const seen=(s,i)=>{
 const v=s?.[i];
 return v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&(v.visibility??1)>.49&&
  (v.presence??1)>.49&&v.x>-.025&&v.x<1.025&&v.y>-.025&&v.y<1.025;
};
function point(landmarks,i){
 const p=landmarks?.[i];
 return p&&[p.x,p.y,p.z].every(Number.isFinite)?new Vector3(-p.x,-p.y,-p.z):null;
}
function direction(from,to,min=.022){
 if(!from||!to)return null;
 const out=to.clone().sub(from);
 return out.lengthSq()>min*min?out.normalize():null;
}
export function upperMeasurements(result){
 const screen=result?.landmarks?.[0],world=result?.worldLandmarks?.[0];
 if(!screen||!world)return [{},{ }];
 return indexes.map(([shoulder,elbow,wrist,...tips])=>{
  const at=i=>seen(screen,i)?point(world,i):null;
  const a=at(shoulder),b=at(elbow),c=at(wrist);
  const fingers=tips.slice(0,2).map(at).filter(Boolean);
  if(!fingers.length){const thumb=at(tips[2]);if(thumb)fingers.push(thumb)}
  const palm=fingers.length?fingers.reduce((sum,p)=>sum.add(p),new Vector3()).divideScalar(fingers.length):null;
  return {upper:direction(a,b),fore:direction(b,c),hand:direction(c,palm,.025)};
 });
}
export function upperSmoother(){
 const body=sides.map(id=>({id,...Object.fromEntries(segments.map(k=>[k,{weight:0,dir:new Vector3(),target:null,seen:-Infinity}]))}));
 return {
  body,
  ingest(results,now){for(let i=0;i<body.length;i++)for(const k of segments){
   const value=results[i]?.[k],slot=body[i][k];if(!value)continue;
   slot.target=value;slot.seen=now;
  }},
  step(now,dt,enabled){
   for(const side of body)for(const k of segments){
    const s=side[k],has=enabled(k)&&s.target&&now-s.seen<250;
    s.weight+=((has?1:0)-s.weight)*(1-Math.exp(-dt*(has?13:10)));
    if(has){
     if(!s.dir.lengthSq()||s.dir.dot(s.target)<-.93)s.dir.copy(s.target);
     else s.dir.lerp(s.target,1-Math.exp(-dt*(k==='hand'?14:16))).normalize();
    }
   }
  },
  clear(){for(const side of body)for(const k of segments){side[k].target=null;side[k].seen=-Infinity;}}
 };
}
const rigs=new WeakMap();
function bindings(rig){
 if(!rigs.has(rig))rigs.set(rig,sides.map(id=>{
  const get=k=>rig.skeleton.getBoneByName(k+'_'+id);
  const upper=get('UpperArm'),fore=get('Forearm'),hand=get('Hand');
  return {upper,fore,hand,upperAxis:fore?.position.clone().normalize(),
   foreAxis:hand?.position.clone().normalize(),handAxis:hand?.position.clone().normalize(),
   saved:[new Quaternion(),new Quaternion(),new Quaternion()]};
 }));
 return rigs.get(rig);
}
const source=new Vector3(),target=new Vector3(),local=new Quaternion(),delta=new Quaternion(),wanted=new Quaternion();
function aim(bone,axis,slot,limit){
 if(!bone||!axis||!slot||slot.weight<.002||!slot.dir.lengthSq())return false;
 bone.parent.getWorldQuaternion(local).invert();
 target.copy(slot.dir).applyQuaternion(local).normalize();
 source.copy(axis).applyQuaternion(bone.quaternion);
 delta.setFromUnitVectors(source,target);
 wanted.copy(delta).multiply(bone.quaternion);
 const angle=bone.quaternion.angleTo(wanted);
 bone.quaternion.slerp(wanted,slot.weight*Math.min(1,limit/Math.max(angle,.00001)));
 bone.updateWorldMatrix(false,false);
 return true;
}
export function applyUpperBody(rig,body,{arms,hands}){
 if(!body||!arms&&!hands)return ()=>{};
 const matches=bindings(rig),changed=[];
 for(let i=0;i<2;i++){
  const set=matches[i],s=body[i];
  if(!s||!set.upper||!set.fore||!set.hand)continue;
  for(const [j,k] of segments.entries()){
   if(k==='hand'?!hands:!arms)continue;
   const bone=set[k],previous=set.saved[j];previous.copy(bone.quaternion);
   if(aim(bone,set[k+'Axis'],s[k],k==='hand'?1.25:Math.PI))changed.push([bone,previous]);
  }
 }
 return ()=>{for(const [bone,previous] of changed)bone.quaternion.copy(previous)};
}
