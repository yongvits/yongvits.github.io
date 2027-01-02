import * as THREE from 'three';
import type {HumanAvatar} from '../src/human/runtime';
const axisY=new THREE.Vector3(0,1,0),digits=['Index','Middle','Ring','Pinky','Thumb'] as const;
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x));
const smooth=(x:number)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
/** Fit phalanx centers from weighted skin cross-sections and distal cap.
 * Keep the Mixamo hierarchy and original rest surface; redistribute only
 * finger-local weights around the corrected hinge planes. */
export function centerFingerRig(av:HumanAvatar){
 const mesh=av.group.children.find(o=>o.name==='body') as THREE.SkinnedMesh|undefined;if(!mesh)return;
 const g=mesh.geometry,p=g.getAttribute('position'),ji=g.getAttribute('skinIndex'),sw=g.getAttribute('skinWeight'),idx=g.index;if(!idx||!ji||!sw)return;
 if(!g.userData.fingerBind){g.userData.fingerBind={indices:ji.array.slice(),weights:sw.array.slice()};}
 const original=g.userData.fingerBind;ji.array.set(original.indices);sw.array.set(original.weights);
 av.group.updateMatrixWorld(true);
 const names=new Map(av.bones.map((b,i)=>[b.name.replace('mixamorig:',''),i])),pos=av.bones.map(b=>b.getWorldPosition(new THREE.Vector3())),rots=av.bones.map(b=>b.getWorldQuaternion(new THREE.Quaternion())),desired=pos.map(v=>v.clone()),changed=new Set<number>();
 const weight=(vertex:number,ids:number[])=>{let w=0;for(let k=0;k<4;k++)if(ids.includes(original.indices[vertex*4+k]))w+=original.weights[vertex*4+k];return w};
 const vertex=(i:number)=>new THREE.Vector3().fromBufferAttribute(p,i);
 const used=[...new Set<number>(idx.array as ArrayLike<number>)];
 for(const side of ['Left','Right'] as const){
  const hand=names.get(side+'Hand')!,scale=pos[hand].distanceTo(pos[names.get(side+'HandMiddle1')!])/.086;
  for(const digit of digits){
   const ids=[1,2,3].map(j=>names.get(side+'Hand'+digit+j)!);const end=names.get(side+'Hand'+digit+'4');if(end===undefined)continue;
   const chain=[...ids,end],samples=used.filter(i=>weight(i,ids)>.45),faces:number[]=[];
   for(let t=0;t<idx.count;t+=3){const a=idx.getX(t),b=idx.getX(t+1),c=idx.getX(t+2);if((weight(a,ids)+weight(b,ids)+weight(c,ids))/3>.30)faces.push(a,b,c)}
   const distalDir=pos[end].clone().sub(pos[ids[2]]).normalize();
   const tips=samples.filter(i=>weight(i,[ids[2]])>.52).map(i=>({p:vertex(i),s:vertex(i).sub(pos[ids[2]]).dot(distalDir)})).sort((a,b)=>b.s-a.s);
   // Use the actual fingertip cap rather than extrapolating a terminal bone.
   if(tips.length>=5){const cap=tips.slice(0,Math.max(4,Math.floor(tips.length*.08))),tip=cap.reduce((a,b)=>a.add(b.p),new THREE.Vector3()).divideScalar(cap.length);tip.addScaledVector(distalDir,.001*scale);if(tip.distanceTo(pos[ids[2]])>.008*scale&&tip.distanceTo(pos[end])<.016*scale)desired[end].copy(tip)}
   const lens=[pos[ids[0]].distanceTo(pos[ids[1]]),pos[ids[1]].distanceTo(pos[ids[2]]),pos[ids[2]].distanceTo(desired[end])],length=lens.reduce((a,b)=>a+b,0);
   // Place finger hinges along the existing digit curve, using anatomically
   // proportioned phalanges (proximal/middle/distal) and bounded shifts.
   const poly=[pos[ids[0]],pos[ids[1]],pos[ids[2]],desired[end]];
   const at=(dist:number)=>{let k=0;while(k<2&&dist>lens[k]){dist-=lens[k];k++}return poly[k].clone().lerp(poly[k+1],clamp(dist/Math.max(1e-6,lens[k]),0,1))};
   const fractions=digit==='Thumb'?[0,.36,.73]:[0,.43,.74];
   for(let j=0;j<3;j++){
    if(digit==='Thumb'&&j===0)continue;
    const id=ids[j],anchor=pos[id],center=j===0?anchor.clone():at(length*fractions[j]);
    if(j>0){const off=center.clone().sub(anchor);if(off.length()>.006*scale)off.setLength(.006*scale);center.copy(anchor).addScaledVector(off,.82);}
    const dir=(j===2?desired[end].clone().sub(center):pos[ids[j+1]].clone().sub(center)).normalize();
    if(j===1)dir.add(center.clone().sub(pos[ids[0]]).normalize()).normalize();
    const ref=Math.abs(dir.y)<.85?axisY:new THREE.Vector3(1,0,0),u=dir.clone().cross(ref).normalize(),v=dir.clone().cross(u).normalize(),points:THREE.Vector2[]=[];
    for(let t=0;t<faces.length;t+=3){
      const tri=faces.slice(t,t+3).map(i=>vertex(i).sub(center));
      for(let e=0;e<3;e++){const a=tri[e],b=tri[(e+1)%3],da=a.dot(dir),db=b.dot(dir);if(da*db>0||Math.abs(da-db)<1e-8)continue;const hit=a.clone().lerp(b,da/(da-db));if(hit.length()<.027*scale)points.push(new THREE.Vector2(hit.dot(u),hit.dot(v)))}
    }
    if(points.length>=6){const xs=points.map(q=>q.x).sort((a,b)=>a-b),ys=points.map(q=>q.y).sort((a,b)=>a-b),a=Math.floor(points.length*.06),b=points.length-1-a;
      const offset=u.clone().multiplyScalar((xs[a]+xs[b])*.5).addScaledVector(v,(ys[a]+ys[b])*.5),max=Math.min(.009*scale,lens[Math.min(2,j)]*.40);
      if(offset.length()>max)offset.setLength(max);center.addScaledVector(offset,.92);
    }
    const change=center.clone().sub(anchor);if(change.length()>.010*scale)change.setLength(.010*scale);
    desired[id].copy(anchor).add(change);changed.add(id)
   }
   // Reorient local +Y along each corrected bone and place the tip helper.
   for(let j=0;j<chain.length;j++){
    const id=chain[j],bone=av.bones[id],worldQ=rots[id].clone();
    if(j<3){const old=pos[chain[j+1]].clone().sub(pos[id]).normalize(),next=desired[chain[j+1]].clone().sub(desired[id]).normalize();if(old.lengthSq()>.1&&next.lengthSq()>.1)worldQ.premultiply(new THREE.Quaternion().setFromUnitVectors(old,next));}
    else worldQ.copy(av.bones[ids[2]].getWorldQuaternion(new THREE.Quaternion()));
    const world=new THREE.Matrix4().compose(desired[id],worldQ,new THREE.Vector3(1,1,1)),local=bone.parent!.matrixWorld.clone().invert().multiply(world);local.decompose(bone.position,bone.quaternion,bone.scale);bone.updateWorldMatrix(false,true);
   }
   // Smooth the finger's own weight transition around corrected PIP/DIP,
   // leaving wrist/palm/adjacent-digit influences intact.
   const seg=chain.slice(0,3).map((id,j)=>({a:desired[id],d:desired[chain[j+1]].clone().sub(desired[id])})),ls=seg.map(x=>x.d.length()),L=[0,ls[0],ls[0]+ls[1]];
   for(const i of samples){
    const own=weight(i,ids);if(own<.45)continue;
    const q=vertex(i);let best=Infinity,arc=0;
    for(let j=0;j<3;j++){const {a,d}=seg[j],t=clamp(q.clone().sub(a).dot(d)/Math.max(1e-12,d.lengthSq()),0,1),dist=q.distanceToSquared(a.clone().addScaledVector(d,t));if(dist<best){best=dist;arc=L[j]+ls[j]*t}}
    const w1=Math.max(.003,Math.min(ls[0],ls[1])*.27),w2=Math.max(.003,Math.min(ls[1],ls[2])*.29);
    const a=smooth((arc-L[1]+w1)/(2*w1)),b=smooth((arc-L[2]+w2)/(2*w2));
    const values=new Map<number,number>();for(let k=0;k<4;k++){const id=original.indices[i*4+k],v=original.weights[i*4+k];if(!ids.includes(id)&&v>0)values.set(id,(values.get(id)||0)+v)}
    const blend=.50*smooth((own-.45)/.45);[1-a,a*(1-b),b].forEach((v,k)=>{const previous=weight(i,[ids[k]]),w=previous*(1-blend)+v*own*blend;if(w>1e-6)values.set(ids[k],w)});
    const pairs=[...values].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=pairs.reduce((s,x)=>s+x[1],0);
    for(let k=0;k<4;k++){ji.array[i*4+k]=pairs[k]?.[0]??0;sw.array[i*4+k]=(pairs[k]?.[1]??0)/Math.max(sum,1e-9)}
   }
  }
 }
 ji.needsUpdate=true;sw.needsUpdate=true;av.group.updateMatrixWorld(true);mesh.bind(mesh.skeleton);return changed.size;
}
