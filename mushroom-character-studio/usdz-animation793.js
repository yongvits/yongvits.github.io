import * as T from 'three';
import {unzipSync,zipSync,strToU8,strFromU8} from './vendor/fflate.module.js';
import {prepareFace794,bindFace794} from './usdz-face794.js?v=80.1';

// UsdSkel stores matrices in row-vector convention, so Three's column-major
// elements serialize directly as four USD rows.
const num=v=>{if(!Number.isFinite(v))throw Error('Non-finite joint value');return String(Math.round(v*1e6)/1e6)};
const tuple=a=>'('+Array.from(a,num).join(', ')+')';
const matrix=m=>'('+[0,4,8,12].map(i=>tuple(m.elements.slice(i,i+4))).join(', ')+')';
const arr=a=>'['+a.join(', ')+']';
export function captureSkin793(obj,g,skeleton){
 const bones=skeleton.bones;
 const count=g.attributes.position.count,indices=new Uint16Array(count*4),weights=new Float32Array(count*4);
 if(obj.isSkinnedMesh){
  const si=obj.geometry.attributes.skinIndex,sw=obj.geometry.attributes.skinWeight;
  if(!si||!sw)throw Error('Character skin has no joint weights');
  const lookup=obj.skeleton.bones.map(b=>bones.indexOf(b));
  for(let i=0;i<count;i++){
   let total=0;
   for(let k=0;k<4;k++){
    const w=sw.getComponent(i,k),j=lookup[si.getComponent(i,k)];
    if(w>0&&j<0)throw Error('Unknown skin joint');
    indices[i*4+k]=Math.max(0,j);weights[i*4+k]=Math.max(0,w);total+=Math.max(0,w);
   }
   if(total<1e-7)weights[i*4]=1;
   else for(let k=0;k<4;k++)weights[i*4+k]/=total;
  }
 }else{
  let parent=obj;
  while(parent&&!bones.includes(parent))parent=parent.parent;
  const j=parent?bones.indexOf(parent):0;
  for(let i=0;i<count;i++){indices[i*4]=j;weights[i*4]=1}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
}
export function restoreBind793(model,skeleton){
 skeleton.pose();model.updateMatrixWorld(true);skeleton.update();
}
export function animation793(model,skeleton,clip){
 const bones=skeleton.bones,index=new Map(bones.map((b,i)=>[b,i]));
 const names=bones.map(b=>{let path=b.name.replace(/[^a-zA-Z0-9_]/g,'_');for(let p=b.parent;index.has(p);p=p.parent)path=p.name.replace(/[^a-zA-Z0-9_]/g,'_')+'/'+path;return path});
 if(new Set(names).size!==names.length)throw Error('Duplicate USD joint paths');
 const bind=skeleton.boneInverses.map(m=>m.clone().invert());
 const rest=bind.map((m,i)=>{const p=index.get(bones[i].parent);return p===undefined?m:m.clone().premultiply(bind[p].clone().invert())});
 const duration=clip.duration, fps=30;
 if(!(duration>0))throw Error('No animated motion selected');
 const frames=Math.ceil(duration*fps),step=Math.max(1,Math.min(4,Math.ceil(frames/480)));
 const keys=[];for(let f=0;f<frames;f+=step)keys.push(f);keys.push(frames);

 const mixer=new T.AnimationMixer(model),action=mixer.clipAction(clip);
 action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
 const translations=[],rotations=[],scales=[],jointSamples=[],prevQ=[];
 for(const f of keys){
  mixer.setTime(Math.min(f/fps,duration));model.updateMatrixWorld(true);
  jointSamples.push(bones.map(b=>b.matrixWorld.clone()));
  const t=[],q=[],s=[];
  for(const [i,bone] of bones.entries()){
   const next=bone.quaternion.clone(),previous=prevQ[i];if(previous&&next.dot(previous)<0)next.set(-next.x,-next.y,-next.z,-next.w);
   prevQ[i]=next;t.push(tuple(bone.position.toArray()));q.push(tuple([next.w,next.x,next.y,next.z]));s.push(tuple(bone.scale.toArray()));
  }
  translations.push(f+': '+arr(t));rotations.push(f+': '+arr(q));scales.push(f+': '+arr(s));
 }
 mixer.stopAllAction();mixer.uncacheRoot(model);restoreBind793(model,skeleton);
 const path='/Root/Scenes/Scene/Mushroom_Character';
 const joints=arr(names.map(JSON.stringify));
 const schema=`
        def Skeleton "Skeleton" (
            prepend apiSchemas = ["SkelBindingAPI"]
        )
        {
            uniform token[] joints = ${joints}
            uniform matrix4d[] bindTransforms = ${arr(bind.map(matrix))}
            uniform matrix4d[] restTransforms = ${arr(rest.map(matrix))}
            rel skel:animationSource = <${path}/Motion>
        }
        def SkelAnimation "Motion"
        {
            uniform token[] joints = ${joints}
            float3[] translations.timeSamples = {
                ${translations.join(',\n                ')}
            }
            quatf[] rotations.timeSamples = {
                ${rotations.join(',\n                ')}
            }
            half3[] scales.timeSamples = {
                ${scales.join(',\n                ')}
            }
        }
 `;
 return {fps,frames,duration,schema,path,jointSamples,inverseBind:skeleton.boneInverses};
}
export function packageAnimation793(bytes,root,animation,face){
 const facial=face?prepareFace794(root,animation,face):null;
 if(facial?.properties)animation.schema=animation.schema.replace(/(def SkelAnimation "Motion"\s*\{)/, '$1\n '+facial.properties);
 const files=unzipSync(bytes);
 // Conservative animated extent: every vertex belongs to the AABB of each
 // influencing bone in that bone's bind-local space. A convex blend stays in
 // the union of those transformed boxes, even between sampled keyframes.
 const jointBoxes=animation.inverseBind.map(()=>new T.Box3()),p=new T.Vector3(),local=new T.Vector3(),extent=new T.Box3();
 for(const mesh of root.children){
  const g=mesh.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,pa=g.attributes.position;
  for(let i=0;i<pa.count;i++){
   p.fromBufferAttribute(pa,i);extent.expandByPoint(p);
   for(let k=0;k<4;k++)if(sw.getComponent(i,k)>1e-6){
    const j=si.getComponent(i,k);local.copy(p).applyMatrix4(animation.inverseBind[j]);jointBoxes[j].expandByPoint(local);
   }
  }
 }
 const scratch=new T.Box3();
 for(const sample of animation.jointSamples)for(let j=0;j<sample.length;j++)if(!jointBoxes[j].isEmpty())extent.union(scratch.copy(jointBoxes[j]).applyMatrix4(sample[j]));
 const extentProp='float3[] extent = ['+tuple(extent.min.toArray())+', '+tuple(extent.max.toArray())+']';
 let main=strFromU8(files['model.usda']);
 main=main.replace('upAxis = "Y"',`upAxis = "Y"\n\tstartTimeCode = 0\n\tendTimeCode = ${animation.frames}\n\tframesPerSecond = ${animation.fps}\n\ttimeCodesPerSecond = ${animation.fps}`);
 const match=/def Xform "Mushroom_Character"\s*\{/;
 if(!match.test(main))throw Error('Missing character USD root');
 main=main.replace(match,`def SkelRoot "Mushroom_Character" (prepend apiSchemas = ["SkelBindingAPI"])\n\t\t\t{\n\t\t\t\trel skel:skeleton = <${animation.path}/Skeleton>\n\t\t\t\trel skel:animationSource = <${animation.path}/Motion>\n\t\t\t\t${extentProp}\n${animation.schema}`);
 files['model.usda']=strToU8(main);
 for(const mesh of root.children){
  const g=mesh.geometry,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  if(!si||!sw||si.count!==g.attributes.position.count)throw Error('Missing prepared USD skin attributes');
  const filename='geometries/Geometry_'+g.id+'.usda';
  let layer=strFromU8(files[filename]);
  const pattern=/def Mesh "Geometry"\s*\{/;
  if(!pattern.test(layer))throw Error('Missing USD mesh '+filename);
  g.computeBoundingBox();
  const meshExtent='float3[] extent = ['+tuple(g.boundingBox.min.toArray())+', '+tuple(g.boundingBox.max.toArray())+']';
  layer=layer.replace(pattern,`def Mesh "Geometry" (prepend apiSchemas = ["SkelBindingAPI"])\n\t{\n\t\t${meshExtent}\n\t\tmatrix4d primvars:skel:geomBindTransform = ((1,0,0,0),(0,1,0,0),(0,0,1,0),(0,0,0,1))\n\t\tint[] primvars:skel:jointIndices = [${Array.from(si.array).join(',')}] (\n\t\t\telementSize = 4\n\t\t\tinterpolation = "vertex"\n\t\t)\n\t\tfloat[] primvars:skel:jointWeights = [${Array.from(sw.array,num).join(',')}] (\n\t\t\telementSize = 4\n\t\t\tinterpolation = "vertex"\n\t\t)`);
  layer=bindFace794(layer,facial?.bindings.get(g.id));
  files[filename]=strToU8(layer);
 }
 // USDZ requires uncompressed ZIP members with first byte on a 64 byte boundary.
 const aligned={};let offset=0;
 for(const [name,data] of Object.entries(files)){
  const header=30+strToU8(name).length;
  const padding=(64-(offset+header+4)%64)%64;
  aligned[name]=[data,{extra:{12345:new Uint8Array(padding)}}];
  offset+=header+4+padding+data.length;
 }
 return zipSync(aligned,{level:0});
}
