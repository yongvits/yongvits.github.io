import {stallLayout793,collides} from './city68.js?v=79.3';
// Low-LOD skinned townspeople. Reuse the original Character Studio rig and
// real eye morphs, merge by material map, and retire all high-LOD source meshes.
import * as T from 'three';
import {character,defaults} from './character33.js?v=80.0';
import {autoRig} from './rig.js?v=80.2f';
import {hairLOD75} from './lod75.js?v=75.0';
import {globePoint78,globeFrame78} from './thai-globe78.js?v=78.0';
const styles=[
 {skin:'#dfaa83',hair:'ws75_02',hairColor:'#3e3331',outfit:'udon',shirt:'#e8d6ab',pants:'#5a7167',brows:'soft',mouth:'smile'},
 {skin:'#bc8865',hair:'ms75_04',hairColor:'#3a2f2a',outfit:'takoyaki',shirt:'#b87663',pants:'#49585d',mouth:'smile'},
 {skin:'#d8a07e',hair:'ws75_04',hairColor:'#624b39',outfit:'ramen',shirt:'#e1caa4',pants:'#657e78',mouth:'smile'},
 {skin:'#dba27c',hair:'ms75_02',hairColor:'#362d32',outfit:'fieldTee',shirt:'#d8b575',pants:'#536779',mouth:'smile'},
 {skin:'#a77151',hair:'ws75_09',hairColor:'#472f37',outfit:'fieldTee',shirt:'#8eaca7',pants:'#6d566d',mouth:'smile'}
];
const clamp=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep;
function append(batch,g,m){
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,c=g.attributes.color,bi=g.attributes.skinIndex,bw=g.attributes.skinWeight,delta=g.attributes.blinkDelta,base=batch.p.length/3;
 const tint=m.color||new T.Color(1,1,1);
 for(let i=0;i<p.count;i++){
  batch.p.push(p.getX(i),p.getY(i),p.getZ(i));batch.n.push(n.getX(i),n.getY(i),n.getZ(i));
  if(batch.map)batch.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);
  batch.c.push(tint.r*(m.vertexColors&&c?c.getX(i):1),tint.g*(m.vertexColors&&c?c.getY(i):1),tint.b*(m.vertexColors&&c?c.getZ(i):1));
  batch.bi.push(bi.getX(i),bi.getY(i),bi.getZ(i),bi.getW(i));batch.bw.push(bw.getX(i),bw.getY(i),bw.getZ(i),bw.getW(i));
  batch.delta.push(delta?.getX(i)??0,delta?.getY(i)??0,delta?.getZ(i)??0);
 }
 if(delta)batch.hasBlink=true;
 for(const k of g.index.array)batch.idx.push(k+base);
}
function simplifyRigMesh(m,skeleton,quality){
 let g=m.geometry.clone();const p=g.attributes.position;
 const blinkId=m.morphTargetDictionary?.Blink,blink=m.geometry.morphAttributes.position?.[blinkId];
 if(!g.index)g.setIndex(Array.from({length:p.count},(_,i)=>i));
 if(blink){
  const data=new Float32Array(p.count*3),v=new T.Vector3(),a=new T.Vector3(),linear=new T.Matrix3().setFromMatrix4(m.matrixWorld);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(blink,i);if(!g.morphTargetsRelative)v.sub(a.fromBufferAttribute(p,i));v.applyMatrix3(linear).toArray(data,i*3)}
  g.setAttribute('blinkDelta',new T.BufferAttribute(data,3));
 }
 g.morphAttributes={};g.applyMatrix4(m.matrixWorld);if(!g.attributes.normal)g.computeVertexNormals();
 if(!g.attributes.skinIndex||!g.attributes.skinWeight){
  let bone=m.parent;while(bone&&!bone.isBone)bone=bone.parent;
  const id=Math.max(0,skeleton.bones.indexOf(bone||skeleton.bones.find(b=>b.name==='HeadBone')));
  const ix=new Uint16Array(p.count*4),w=new Float32Array(p.count*4);
  for(let i=0;i<p.count;i++){ix[i*4]=id;w[i*4]=1;}
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ix,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));
 }
 for(const k of Object.keys(g.attributes))if(!['position','normal','uv','color','skinIndex','skinWeight','blinkDelta'].includes(k))g.deleteAttribute(k);
 const target=Math.max(24,Math.floor(g.index.count/3*(m.name==='Head'?.24:quality)));
 return hairLOD75(g,target);
}
const vUp=new T.Vector3(0,1,0),shadowNormal=new T.Vector3(0,0,1),basis=new T.Matrix4();
function place(npc,x,z,yaw){
 const f=globeFrame78(x,z);npc.holder.quaternion.setFromRotationMatrix(basis.makeBasis(f.east,f.up,f.north)).multiply(new T.Quaternion().setFromAxisAngle(vUp,yaw));
 npc.holder.position.copy(globePoint78(x,npc.elevation||0,z));
 globePoint78(x,(npc.elevation||0)+.018,z,npc.shadow.position);npc.shadow.quaternion.setFromUnitVectors(shadowNormal,f.up);
 npc.x=x;npc.z=z;
}
function utensil(bone,role){
 if(!bone)return;
 const g=new T.Group();g.name=role==='soy'?'Soy milk cup':role==='grill'?'Grill tongs':'Ladle';
 const metal=new T.MeshStandardMaterial({color:'#aebeba',roughness:.85}),wood=new T.MeshStandardMaterial({color:'#b88a58'});
 function part(geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 if(role==='soy'){part(new T.CylinderGeometry(.105,.085,.23,10),wood,0,-.06,.115);part(new T.CylinderGeometry(.108,.108,.024,10),metal,0,.066,.115);}
 else if(role==='grill'){for(const k of [-1,1])part(new T.BoxGeometry(.022,.025,.38),metal,k*.035,-.025,.17).rotation.y=k*.07;}
 else{part(new T.CylinderGeometry(.017,.017,.39,8),wood,0,-.035,.17).rotation.x=Math.PI/2;const b=part(new T.SphereGeometry(.075,10,7),metal,0,-.04,.39);b.scale.set(1,.28,1.12);}
 bone.add(g);return g;
}
function makeNPC(scene,style,index,role,compact){
 const state={...defaults,...style,previewLite:true,skates60:false,naturalEyes:true,lashStyle:'none',hairSway:0};
 const source=character(state),rig=autoRig(source),batches=new Map(),original=[];
 source.updateMatrixWorld(true);rig.skeleton.update();
 source.traverse(m=>{
  if(!m.isMesh||!m.geometry?.attributes.position||!m.visible||!m.material?.visible||m.material.opacity===0)return;
  original.push(m);
  const g=simplifyRigMesh(m,rig.skeleton,role==='walk'?(compact?.075:.11):(compact?.10:.15)),map=m.material.map||null,key=map?.uuid||'solid';
  if(!batches.has(key))batches.set(key,{map,p:[],n:[],uv:[],c:[],idx:[],bi:[],bw:[],delta:[],hasBlink:false});
  append(batches.get(key),g,m.material);g.dispose();
 });
 // Retain bones and their rest inverses; release source mesh geometries and materials.
 const allOld=[];source.traverse(o=>{if(o.isMesh)allOld.push(o)});
 const oldG=new Set(),oldM=new Set();
 for(const m of allOld){m.removeFromParent();oldG.add(m.geometry);oldM.add(m.material);}
 oldG.forEach(g=>{g.dispose();for(const key of Object.keys(g.attributes))g.deleteAttribute(key);g.setIndex(null);g.morphAttributes={};});oldM.forEach(m=>m.dispose());
 const bounds=new T.Box3(),morphs=[];let tris=0;
 for(const b of batches.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));if(b.map)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(b.bi,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(b.bw,4));g.setIndex(b.idx);
  if(b.hasBlink){g.morphAttributes.position=[new T.Float32BufferAttribute(b.delta,3)];g.morphTargetsRelative=true;}
  g.computeBoundingBox();g.computeBoundingSphere();bounds.union(g.boundingBox);
  const mat=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,map:b.map,roughness:.93,side:T.DoubleSide});
  const m=new T.SkinnedMesh(g,mat);m.name='Town actor mesh';source.add(m);m.bind(rig.skeleton,new T.Matrix4());m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;
  if(b.hasBlink){m.updateMorphTargets();morphs.push(m);}tris+=b.idx.length/3;
 }
 const holder=new T.Group();holder.name=role==='walk'?'Pedestrian '+index:'Working vendor '+index;holder.add(source);scene.add(holder);
 const scale=(role==='walk'?1.26:1.29)/Math.max(.4,bounds.getSize(new T.Vector3()).y);
 source.position.y=-bounds.min.y;holder.scale.setScalar(scale);
 const shadow=new T.Mesh(new T.CircleGeometry(.22,16),new T.MeshBasicMaterial({color:'#283c46',transparent:true,opacity:.24,depthWrite:false}));scene.add(shadow);
 const bones=Object.fromEntries(rig.skeleton.bones.map(b=>[b.name,b]));
 const mixer=new T.AnimationMixer(source),clip=rig.clip(role==='walk'?'Walk':'Idle',{bakeFace:false});
 const action=mixer.clipAction(clip);action.play();action.time=(index*.43)%clip.duration;action.setEffectiveTimeScale(role==='walk'?.72:1);mixer.update(0);
 const tool=role==='walk'?null:utensil(bones.Hand_L,role);
 return {holder,source,rig,bones,mixer,action,shadow,morphs,tris,role,index,tool,x:0,z:0,acc:0,phase:index*.78,blink:0,blinkPeaks:0,lastBlink:0,walkTime:index*2.1};
}
function cook(n,t){
 const a=t*2.15+n.phase,breath=Math.sin(t*2.0+n.phase);
 const {UpperArm_L:al,UpperArm_R:ar,Forearm_L:el,Forearm_R:er,Spine:sp,HeadBone:head}=n.bones;
 if(!al||!ar||!el||!er||!sp||!head)return;
 // Stir, flip or pour in a small deliberate cycle rather than generic waving.
 const stir=Math.sin(a),swing=Math.cos(a);
 if(n.role==='noodle'){
  al.rotation.x=-1.51+.18*stir;al.rotation.y=.12*swing;al.rotation.z=-.45+.13*swing;el.rotation.x=-.88+.18*swing;
  ar.rotation.x=-1.02;er.rotation.x=-.65+.10*stir;sp.rotation.x=.085;
 }else if(n.role==='grill'){
  al.rotation.x=-1.40+.25*stir;al.rotation.z=-.40+.13*swing;el.rotation.x=-.87-.16*stir;
  ar.rotation.x=-.99+.11*swing;er.rotation.x=-.64;sp.rotation.x=.09+.035*stir;
 }else{
  const pour=.5+.5*Math.sin(a*.67);
  al.rotation.x=-1.20-.36*pour;al.rotation.z=-.45+.14*stir;el.rotation.x=-.75-.30*pour;
  ar.rotation.x=-1.04;er.rotation.x=-.75+.12*stir;sp.rotation.x=.055;
 }
 sp.scale.set(1+.012*breath,1+.016*breath,1+.016*breath);head.rotation.x=.06+.06*stir;head.rotation.y=.10*swing;
 if(n.tool)n.tool.rotation.x=(n.role==='soy'?-.28-.54*(.5+.5*Math.sin(a*.67)):.10*stir);
 n.rig.roundJoints();
}
export function makeVendors781(scene,market,{compact=true,software=false}={}){
 const npcs=[],vendors=[],walkers=[],counts=[];
 const roleNames=['noodle','grill','soy'];
 for(const [i,item] of market.entries()){
  const n=makeNPC(scene,styles[i],i,roleNames[i],compact);npcs.push(n);vendors.push(n.holder);counts.push(n.tris);
  const side=item.x>0?1:-1;
  // Work at the end of the cart, where the hands can face its counter and
  // the face remains visible from the street instead of behind the sign.
  const l=stallLayout793(item);n.elevation=l.workHeight;place(n,l.workX,l.workZ,-side*Math.PI*.72);cook(n,0);
 }
 const paths=[
  [[2.15,-13.60],[2.28,-9.1],[1.65,-7.1],[1.58,-12.0]],
  [[-2.20,-12.85],[-2.20,-7.1],[-1.50,-6.1],[-1.40,-10.7]]
 ];
 for(let i=0;i<(software?1:2);i++){
  const n=makeNPC(scene,styles[3+i],i+3,'walk',compact);npcs.push(n);walkers.push(n.holder);counts.push(n.tris);
  n.path=new T.CatmullRomCurve3(paths[i].map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');n.path.arcLengthDivisions=140;n.path.updateArcLengths();n.length=n.path.getLength();n.progress=(i===0?.31:.47)*n.length;
  const p=n.path.getPointAt(n.progress/n.length),d=n.path.getTangentAt(n.progress/n.length);place(n,p.x,p.z,Math.atan2(d.x,d.z));
 }
 const pos=new T.Vector3(),dir=new T.Vector3();
 function update(t,dt,player,overview=false){
  const seconds=t/1000;
  for(const n of npcs){
   if(n.path){
    const close=Math.hypot(n.x-player.x,n.z-player.z)<.94;
    const pace=close?0:(n.index===3?.74:.65);const next=(n.progress+dt*pace)%n.length;
    n.path.getPointAt(next/n.length,pos);
    if(!collides(pos.x,pos.z,.36)&&Math.hypot(pos.x-player.x,pos.z-player.z)>.83)n.progress=next;
    const f=n.progress/n.length;n.path.getPointAt(f,pos);n.path.getTangentAt(f,dir);
    place(n,pos.x,pos.z,Math.atan2(dir.x,dir.z));n.action.paused=close;
   }
   const dist=Math.hypot(n.x-player.x,n.z-player.z);
   n.holder.visible=n.shadow.visible=!overview&&dist<19;
   if(!n.holder.visible){n.acc=0;continue}
   // Near actors animate at 20 Hz on phones, distant actors at 8 Hz.
   n.acc+=dt;const period=software?.095:compact?(dist<7?.046:.125):(dist<9?.025:.075);
   if(n.acc<period)continue;const elapsed=Math.min(.2,n.acc);n.acc=0;n.mixer.update(elapsed);
   if(n.role!=='walk')cook(n,seconds);
   const blinkPhase=(seconds+n.phase)%(3.35+n.index*.28);
   n.blink=1-smooth(Math.abs(blinkPhase-.145),.025,.115);
   if(n.blink>.65&&n.lastBlink<=.65)n.blinkPeaks++;n.lastBlink=n.blink;
   for(const m of n.morphs)m.morphTargetInfluences[0]=n.blink;
  }
 }
 function stats(){return npcs.map(n=>({role:n.role,x:n.x,z:n.z,triangles:n.tris,blink:n.blink,blinkPeaks:n.blinkPeaks,blinkMeshes:n.morphs.length,arm:n.bones.UpperArm_L?.rotation.x??0,breath:n.bones.Spine?.scale.y??1,walkPhase:n.action.time,handHeight:(n.elevation||0)+n.holder.worldToLocal(n.bones.Hand_L.getWorldPosition(new T.Vector3())).y*n.holder.scale.y,visible:n.holder.visible}));}
 function dispose(){for(const n of npcs){n.mixer.stopAllAction();n.mixer.uncacheRoot(n.source);n.rig.skeleton.dispose()}}
 const blocks=(x,z,px,pz)=>npcs.some(n=>{const next=Math.hypot(x-n.x,z-n.z),prev=Math.hypot(px-n.x,pz-n.z);return next<.78&&next<prev-1e-5});
 return {vendors,walkers,counts,update,stats,dispose,blocks};
}
