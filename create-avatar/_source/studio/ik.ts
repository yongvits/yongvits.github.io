import * as T from 'three';
export const ikTargets=['LeftHand','RightHand','LeftFoot','RightFoot','Hips'] as const;
export type IKTarget=typeof ikTargets[number];
export type Vec3=[number,number,number];
export type IKConfig={offsets:Partial<Record<IKTarget,Vec3>>,swivel:Partial<Record<IKTarget,number>>};
export const emptyIK=():IKConfig=>({offsets:{},swivel:{}});
const fin=(v:unknown,limit:number)=>typeof v==='number'&&Number.isFinite(v)?T.MathUtils.clamp(v,-limit,limit):0;
export function cleanIK(raw:any):IKConfig{const out=emptyIK();for(const key of ikTargets){const a=raw?.offsets?.[key];if(Array.isArray(a)&&a.length===3)out.offsets[key]=a.map(x=>fin(x,1)) as Vec3;const s=raw?.swivel?.[key];if(key!=='Hips'&&typeof s==='number'&&Number.isFinite(s))out.swivel[key]=fin(s,180)}return out}
export function solveTwoBone(a:T.Vector3,b:T.Vector3,c:T.Vector3,target:T.Vector3,fallback:T.Vector3,swivel=0,maxBend=150){
 const len1=a.distanceTo(b),len2=b.distanceTo(c);if(len1<1e-5||len2<1e-5)return {joint:b.clone(),end:c.clone()};
 const base=c.clone().sub(a).normalize();let direction=target.clone().sub(a);if(direction.lengthSq()<1e-10)direction.copy(base);direction.normalize();
 const min=Math.sqrt(len1*len1+len2*len2+2*len1*len2*Math.cos(maxBend*Math.PI/180));const max=(len1+len2)*.9997;const d=T.MathUtils.clamp(target.distanceTo(a),Math.min(min,max),max);
 // Use the current bend plane, rotated into the new direction. Straight limbs have an anatomical fallback.
 let pole=b.clone().sub(a).addScaledVector(base,-b.clone().sub(a).dot(base));
 if(pole.lengthSq()<1e-6){pole=fallback.clone().addScaledVector(base,-fallback.dot(base));if(pole.lengthSq()<1e-8)pole=new T.Vector3(0,1,0).addScaledVector(base,-base.y)}
 pole.normalize().applyQuaternion(new T.Quaternion().setFromUnitVectors(base,direction));pole.addScaledVector(direction,-pole.dot(direction));
 if(pole.lengthSq()<1e-8)pole=new T.Vector3(1,0,0).addScaledVector(direction,-direction.x);
 pole.normalize().applyAxisAngle(direction,swivel*Math.PI/180);
 const along=(len1*len1+d*d-len2*len2)/(2*d),height=Math.sqrt(Math.max(0,len1*len1-along*along));
 return{joint:a.clone().addScaledVector(direction,along).addScaledVector(pole,height),end:a.clone().addScaledVector(direction,d)};
}
