import {BufferAttribute,BufferGeometry,CatmullRomCurve3,Group,Matrix4,Mesh,Quaternion,SphereGeometry,Vector3} from 'three';

export const gestureNames={Open_Palm:'Open palm',Closed_Fist:'Fist',Victory:'Peace sign',Thumb_Up:'Thumbs up'};
const keys=Object.keys(gestureNames);
const hands=['R','L']; // Match mirrored face/arm tracking: physical left is displayed on screen left.
const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>-.03&&p.x<1.03&&p.y>-.03&&p.y<1.03;
export function readGestures(result,poseWrist=null){
 const matches=[null,null],scores=[-1,-1];
 for(const [i,list] of (result?.gestures||[]).entries()){
  const wrist=result.landmarks?.[i]?.[0],hit=list.find(g=>Object.hasOwn(gestureNames,g.categoryName)&&g.score>=.66);
  if(!hit||!valid(wrist))continue;
  const hand=(result.handedness?.[i]??result.handednesses?.[i])?.[0];
  const side=hand?.categoryName||hand?.displayName;
  const distances=(poseWrist||[]).map(w=>valid(w)?Math.hypot(w.x-wrist.x,w.y-wrist.y):Infinity);
  const a=distances[0]??Infinity,b=distances[1]??Infinity;
  // When the pose model also sees a wrist, prefer that correspondence; crossing hands won't swap sides.
  const expected=Math.min(a,b)<.12&&Math.abs(a-b)>.035?(a<b?0:1):
   side==='Left'?0:side==='Right'?1:wrist.x>.5?0:1;
  if(hit.score>scores[expected]){scores[expected]=hit.score;matches[expected]=hit.categoryName}
 }
 return matches;
}
export function gestureHold(){
 const slots=hands.map(()=>({key:null,next:null,count:0,seen:-Infinity}));
 return {
  ingest(keys,now){for(let i=0;i<2;i++){
   const s=slots[i],k=keys[i];
   if(!k){s.next=null;s.count=0;continue}
   if(k===s.key){s.seen=now;s.next=null;s.count=0;continue}
   if(s.next===k)s.count++;else{s.next=k;s.count=1}
   if(s.count>=2){s.key=k;s.seen=now;s.next=null;s.count=0}
  }},
  read(now){return slots.map(s=>now-s.seen<460?s.key:null)},
  clear(){for(const s of slots)Object.assign(s,{key:null,next:null,count:0,seen:-Infinity})}
 };
}

const xs=[-.199,-.066,.074,.208],lengths=[.52,.60,.55,.43];
const pathFor=(finger,pose,four=false)=>{
 if(finger===4){
  if(pose==='Thumb_Up')return [[-.234,-.05,0],[-.350,.13,.08],[-.370,.34,.10],[-.358,.53,.08]];
  if(pose==='Closed_Fist')return [[-.221,-.12,0],[-.322,-.015,.14],[-.275,.123,.27],[-.131,.19,.276]];
  if(pose==='Victory')return [[-.225,-.12,0],[-.323,-.005,.13],[-.241,.115,.26],[-.101,.135,.28]];
  return [[-.226,-.095,0],[-.345,.005,.032],[-.438,.119,.046],[-.474,.237,.048]];
 }
 const x=four?[-.152,0,.152][finger]:xs[finger],length=lengths[finger],base=.166+(finger===1?.024:0)-(finger===3?.035:0);
 if(pose==='Open_Palm'||pose==='Victory'&&finger<2){
  const spread=pose==='Victory'?(finger===0?-.146:.127):x*.30;
  return [[x,base,0],[x+spread*.46,base+length*.39,.009],[x+spread*.81,base+length*.76,.010],[x+spread,base+length,.014]];
 }
 const bump=pose==='Thumb_Up'?.043:0,flex=(finger===3?-.041:0);
 return [[x,base,0],[x,base+.145+flex,.085+bump],[x,base+.114+flex,.244+bump],[x*.94,base-.005+flex,.249+bump]];
};
export function fingerGeometry(finger,mirror=false,four=false){
 const g=new BufferGeometry(),n=15,sides=9,index=[];
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){
  const q=(j+1)%sides,a=i*sides+j,b=i*sides+q,c=(i+1)*sides+j,d=(i+1)*sides+q;
  index.push(a,b,d,a,d,c);
 }
 if(mirror)for(let i=0;i<index.length;i+=3){const tmp=index[i+1];index[i+1]=index[i+2];index[i+2]=tmp}
 const profiles=keys.map(key=>{
  const curve=new CatmullRomCurve3(pathFor(finger,key,four).map(p=>new Vector3(...p)));
  const frames=curve.computeFrenetFrames(n,false),pos=[];
  for(let i=0;i<=n;i++){
   const u=i/n,p=curve.getPointAt(u);
   // For most of the finger keep the full radius; round the tip instead of flattening it.
   const cap=u<=.89?1:Math.max(.008,Math.sqrt(Math.max(0,1-((u-.89)/.11)**2)));
   const r=(finger===4?.097:finger===3?.063:.074)*(1-.16*u)*cap;
   for(let j=0;j<sides;j++){
    const theta=j/sides*Math.PI*2;
    const v=p.clone().addScaledVector(frames.normals[i],Math.cos(theta)*r).addScaledVector(frames.binormals[i],Math.sin(theta)*r);
    pos.push(mirror?-v.x:v.x,v.y,v.z);
   }
  }
  const attr=new BufferAttribute(new Float32Array(pos),3);attr.name=key;return attr;
 });
 g.setIndex(index);g.setAttribute('position',profiles[0].clone());g.computeVertexNormals();g.morphAttributes.position=profiles;
 g.computeBoundingSphere();return g;
}
const slotsByRig=new WeakMap();
function makeHand(rig,id){
 const bone=rig.skeleton.getBoneByName('Hand_'+id),root=rig.skeleton.getBoneByName('Hips')?.parent;
 const original=root?.getObjectByName('Hand.'+id);
 if(!bone||!original?.geometry)return null;
 original.geometry.computeBoundingBox();
 const dim=original.geometry.boundingBox.getSize(new Vector3());
 const factor=Math.max(.15,Math.min(.38,(dim.x+dim.y+dim.z)/3*1.58));
 const side=id==='R'?-1:1;
 const four=['four','glove'].includes(root.userData.handStyle802);
 const mitts=[original,...root.children.filter(m=>{
  if(m.name==='Hand detail.'+id)return true;
  if(m.name!=='Thumb'||!m.geometry)return false;
  m.geometry.computeBoundingBox();return Math.sign(m.geometry.boundingBox.getCenter(new Vector3()).x)===side;
 })];
 const glove=new Group();glove.name='Gesture preview '+id;
 const baseY=bone.position.clone().normalize();
 const baseZ=new Vector3(0,0,1).addScaledVector(baseY,-baseY.z).normalize();
 const baseX=new Vector3().crossVectors(baseY,baseZ);
 glove.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(baseX,baseY,baseZ));
 glove.scale.setScalar(factor);
 const palm=new Mesh(new SphereGeometry(1,18,12),original.material);
 palm.position.set(0,-.012,0);palm.scale.set(.300,.350,.242);glove.add(palm);
 const fingers=(four?[0,1,2,4]:[0,1,2,3,4]).map(i=>new Mesh(fingerGeometry(i,id==='L',four),original.material));
 glove.add(...fingers);glove.visible=false;for(const m of glove.children)m.visible=false;bone.add(glove);
 return {bone,mitts,glove,fingers,weights:[1,0,0,0],active:false};
}
export function drawGestureHands(rig,gestures,dt){
 if(rig.fingers802?.length){
  const mapping={Open_Palm:'Open',Closed_Fist:'Fist',Victory:'Peace',Thumb_Up:'Thumb'};
  const restore=[];
  for(let i=0;i<2;i++){
   const pose=mapping[gestures?.[i]];if(!pose)continue;
   const side=hands[i];
   for(const f of rig.fingers802)if(f.side===side)for(const b of f.bones)restore.push([b,b.quaternion.clone()]);
   rig.liveFingerPose802(side,pose,1);
  }
  return ()=>{for(const [bone,q] of restore)bone.quaternion.copy(q)};
 }
 if(!gestures?.some(k=>keys.includes(k))){
  for(const h of slotsByRig.get(rig)||[])if(h)h.active=false;
  return ()=>{};
 }
 if(!slotsByRig.has(rig))slotsByRig.set(rig,hands.map(id=>makeHand(rig,id)));
 const collection=slotsByRig.get(rig),shown=[];
 for(let i=0;i<2;i++){
  const h=collection[i],index=keys.indexOf(gestures[i]);if(!h)continue;
  if(index<0){h.active=false;continue}
  const k=h.active?1-Math.exp(-Math.max(.012,dt)*24):1;
  h.active=true;h.weights=h.weights.map((v,j)=>v+((index===j?1:0)-v)*k);
  for(const mesh of h.fingers)for(let j=0;j<keys.length;j++)mesh.morphTargetInfluences[j]=h.weights[j];
  shown.push([h,h.mitts.map(m=>m.visible)]);
  for(const m of h.mitts)m.visible=false;
  h.glove.visible=true;for(const m of h.glove.children)m.visible=true;
 }
 return ()=>{for(const [h,visible] of shown){h.glove.visible=false;for(const m of h.glove.children)m.visible=false;h.mitts.forEach((m,i)=>m.visible=visible[i])}};
}

const arm=(dir)=>({dir:new Vector3(...dir).normalize(),weight:1});
export const demoGestureBody=[{id:'R'},{id:'L',upper:arm([.97,-.27,.22]),fore:arm([.18,.92,.28]),hand:arm([.06,.99,.09])}];
