import * as THREE from 'three';
import type {HumanAvatar} from '../src/human/runtime';
const axisY=new THREE.Vector3(0,1,0),digits=['Index','Middle','Ring','Pinky','Thumb'] as const;
/** Center each phalanx hinge in a cross-section of the actual reshaped skin.
 * Original MakeHuman helper positions are used as axial anchors; only the
 * transverse offset is adjusted. The rest mesh is never moved. */
export function centerFingerRig(av:HumanAvatar){
 const mesh=av.group.children.find(o=>o.name==='body') as THREE.SkinnedMesh|undefined;if(!mesh)return;const g=mesh.geometry,p=g.getAttribute('position'),ji=g.getAttribute('skinIndex'),sw=g.getAttribute('skinWeight'),idx=g.index;if(!idx||!ji||!sw)return;
 av.group.updateMatrixWorld(true);const names=new Map(av.bones.map((b,i)=>[b.name.replace('mixamorig:',''),i])),pos=av.bones.map(b=>b.getWorldPosition(new THREE.Vector3())),rots=av.bones.map(b=>b.getWorldQuaternion(new THREE.Quaternion()));const desired=pos.map(v=>v.clone()),changed=new Set<number>();
 for(const side of ['Left','Right'] as const){const hand=names.get(side+'Hand')!,scale=pos[hand].distanceTo(pos[names.get(side+'HandMiddle1')!])/.086;
  for(const digit of digits){const ids=[1,2,3].map(j=>names.get(side+'Hand'+digit+j)!);const weight=(i:number)=>{let w=0;for(let k=0;k<4;k++)if(ids.includes(ji.array[i*4+k]))w+=sw.array[i*4+k];return w};
   // Work only on faces attached to this digit; this excludes adjacent fingers or palm cross-sections.
   const faces:number[]=[];for(let t=0;t<idx.count;t+=3){const a=idx.getX(t),b=idx.getX(t+1),c=idx.getX(t+2);if((weight(a)+weight(b)+weight(c))/3>.23)faces.push(a,b,c)}
   for(let j=0;j<3;j++){if(digit==='Thumb'&&j===0)continue;const n=ids[j],center=pos[n],dir=j===2?center.clone().sub(pos[ids[1]]):pos[ids[j+1]].clone().sub(center);if(j===1)dir.normalize().add(center.clone().sub(pos[ids[0]]).normalize());dir.normalize();const reference=Math.abs(dir.y)<.85?axisY:new THREE.Vector3(1,0,0),u=dir.clone().cross(reference).normalize(),v=dir.clone().cross(u).normalize(),points:THREE.Vector2[]=[];
    for(let t=0;t<faces.length;t+=3){const tri=faces.slice(t,t+3).map(i=>new THREE.Vector3().fromBufferAttribute(p,i).sub(center));for(let e=0;e<3;e++){const a=tri[e],b=tri[(e+1)%3],da=a.dot(dir),db=b.dot(dir);if(da*db>0||Math.abs(da-db)<1e-8)continue;const hit=a.clone().lerp(b,da/(da-db));if(hit.length()<.025*scale)points.push(new THREE.Vector2(hit.dot(u),hit.dot(v)))}}
    if(points.length<8)continue;const minX=Math.min(...points.map(q=>q.x)),maxX=Math.max(...points.map(q=>q.x)),minY=Math.min(...points.map(q=>q.y)),maxY=Math.max(...points.map(q=>q.y));if(maxX-minX<.003*scale||maxY-minY<.003*scale)continue;const offset=u.clone().multiplyScalar((minX+maxX)*.5).addScaledVector(v,(minY+maxY)*.5);const length=j===2?center.distanceTo(pos[ids[1]]):center.distanceTo(pos[ids[j+1]]),max=Math.min((digit==='Thumb'&&j===1?.003:.008)*scale,length*.33);if(offset.length()>max)offset.setLength(max);desired[n].addScaledVector(offset,.88);changed.add(n);
   }
   for(let j=0;j<3;j++){const n=ids[j],bone=av.bones[n],worldQ=rots[n].clone();if(j<2){const old=pos[ids[j+1]].clone().sub(pos[n]).normalize(),next=desired[ids[j+1]].clone().sub(desired[n]).normalize();worldQ.premultiply(new THREE.Quaternion().setFromUnitVectors(old,next));}else{const old=pos[n].clone().sub(pos[ids[j-1]]).normalize(),next=desired[n].clone().sub(desired[ids[j-1]]).normalize();worldQ.premultiply(new THREE.Quaternion().setFromUnitVectors(old,next));}const world=new THREE.Matrix4().compose(desired[n],worldQ,new THREE.Vector3(1,1,1)),local=bone.parent!.matrixWorld.clone().invert().multiply(world);local.decompose(bone.position,bone.quaternion,bone.scale);bone.updateWorldMatrix(false,true);}
  }
 }
 av.group.updateMatrixWorld(true);mesh.bind(mesh.skeleton);return changed.size;
}
